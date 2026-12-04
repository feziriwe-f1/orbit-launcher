using System.IO;
using System.Text.RegularExpressions;
using Microsoft.Win32;

namespace Orbit.Services;

public static class SteamService
{
    public static string? SteamRoot { get; private set; }
    public static string? AppCacheRoot { get; private set; }

    private static readonly string[] ExeBlacklist =
    {
        "unins", "setup", "install", "redist", "vcredist", "vc_redist", "dxsetup", "dxwebsetup",
        "crashhandler", "crashreport", "crashpad", "reporter", "report", "updater", "update",
        "easyanticheat", "eac_", "battleye", "be_", "dotnet", "unitycrashhandler", "helper",
        "vulkaninfo", "dxdiag", "activation", "register", "patcher", "benchmark", "server"
    };

    private static readonly string[] DirBlacklist =
    {
        "engine", "thirdparty", "redist", "support", "tools", "dotnet", "installers", "installer",
        "crashpad", "easyanticheat", "battleye", "_commonredist", "directx", "vcredist", "prerequisites"
    };

    public static void Detect()
    {
        var root = FindSteamRoot();
        SteamRoot = root;
        if (root == null) return;
        var cache = Path.Combine(root, "appcache");
        if (Directory.Exists(cache)) AppCacheRoot = cache;
    }

    public static string? FindSteamRoot()
    {
        try
        {
            var value = Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam", "SteamPath", null) as string;
            if (!string.IsNullOrWhiteSpace(value) && Directory.Exists(value))
                return Path.GetFullPath(value.Replace('/', '\\'));
        }
        catch { }

        foreach (var candidate in new[]
                 {
                     @"C:\Program Files (x86)\Steam",
                     @"C:\Program Files\Steam",
                     @"D:\Steam",
                     @"D:\SteamLibrary"
                 })
        {
            if (Directory.Exists(Path.Combine(candidate, "steamapps"))) return candidate;
        }
        return null;
    }

    public static List<ScanItem> Scan()
    {
        Detect();
        var result = new List<ScanItem>();
        if (SteamRoot == null) return result;

        var libraries = new List<string> { SteamRoot };
        try
        {
            var vdf = Path.Combine(SteamRoot, "steamapps", "libraryfolders.vdf");
            if (File.Exists(vdf))
            {
                foreach (Match m in Regex.Matches(File.ReadAllText(vdf), "\"path\"\\s+\"([^\"]+)\""))
                {
                    var p = m.Groups[1].Value.Replace(@"\\", @"\");
                    if (Directory.Exists(p) && !libraries.Contains(p, StringComparer.OrdinalIgnoreCase))
                        libraries.Add(p);
                }
            }
        }
        catch { }

        foreach (var lib in libraries)
        {
            var steamApps = Path.Combine(lib, "steamapps");
            if (!Directory.Exists(steamApps)) continue;

            IEnumerable<string> manifests;
            try { manifests = Directory.EnumerateFiles(steamApps, "appmanifest_*.acf"); }
            catch { continue; }

            foreach (var manifest in manifests)
            {
                try
                {
                    var text = File.ReadAllText(manifest);
                    var name = Field(text, "name");
                    var installDir = Field(text, "installdir");
                    var appId = Field(text, "appid");
                    if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(installDir)) continue;
                    if (name.Contains("Redistributable", StringComparison.OrdinalIgnoreCase)) continue;
                    if (name.Contains("Steamworks", StringComparison.OrdinalIgnoreCase)) continue;
                    if (name.Contains("Proton", StringComparison.OrdinalIgnoreCase)) continue;

                    var full = Path.Combine(steamApps, "common", installDir);
                    if (!Directory.Exists(full)) continue;

                    var exe = FindMainExe(full, name, installDir);
                    if (exe == null) continue;

                    var item = new ScanItem
                    {
                        Key = appId + "|" + full,
                        AppId = appId,
                        Name = name,
                        ExePath = exe,
                        InstallDir = full,
                        SizeBytes = long.TryParse(Field(text, "SizeOnDisk"), out var sz) ? sz : 0,
                        Source = "steam"
                    };

                    FindArt(appId, item);
                    result.Add(item);
                }
                catch { }
            }
        }

        return result.OrderBy(r => r.Name, StringComparer.CurrentCultureIgnoreCase).ToList();
    }

    private static string Field(string text, string key)
    {
        var m = Regex.Match(text, "\"" + Regex.Escape(key) + "\"\\s+\"([^\"]*)\"");
        return m.Success ? m.Groups[1].Value : "";
    }

    private static void FindArt(string appId, ScanItem item)
    {
        var cache = Path.Combine(SteamRoot!, "appcache", "librarycache");
        if (!Directory.Exists(cache)) return;

        var files = new List<string>();
        try
        {
            var dir = Path.Combine(cache, appId);
            if (Directory.Exists(dir))
                files.AddRange(Directory.EnumerateFiles(dir, "*.*", SearchOption.AllDirectories));
            files.AddRange(Directory.EnumerateFiles(cache, appId + "_*.*", SearchOption.TopDirectoryOnly));
        }
        catch { }
        if (files.Count == 0) return;

        string? BySuffix(string suffix) =>
            files.FirstOrDefault(f => Path.GetFileName(f).EndsWith(suffix, StringComparison.OrdinalIgnoreCase));

        var cover = BySuffix("_library_600x900.jpg") ?? BySuffix("_library_600x900.webp")
                 ?? BySuffix("_library_capsule.jpg") ?? BySuffix("_library_header.jpg") ?? BySuffix("_header.jpg");
        var hero = BySuffix("_library_hero.jpg") ?? BySuffix("_library_hero_blur.jpg")
                ?? BySuffix("_library_header.jpg") ?? cover;
        var logo = BySuffix("_logo.png")
                ?? files.FirstOrDefault(f => Path.GetFileName(f).Equals("logo.png", StringComparison.OrdinalIgnoreCase));

        item.CoverPath = cover ?? "";
        item.HeroPath = hero ?? "";
        item.LogoPath = logo ?? "";
        item.CoverUrl = MediaUrl(cover);
        item.HeroUrl = MediaUrl(hero);
        item.LogoUrl = MediaUrl(logo);
    }

    private static string MediaUrl(string? path)
    {
        if (string.IsNullOrEmpty(path) || AppCacheRoot == null) return "";
        var rel = Path.GetRelativePath(AppCacheRoot, path).Replace('\\', '/');
        return "https://orbit.steam/" + string.Join("/", rel.Split('/').Select(Uri.EscapeDataString));
    }

    public static string? FindMainExe(string dir, string gameName, string installDir)
    {
        var candidates = new List<(string Path, long Size, int Depth)>();

        void AddRange(string folder, int depth)
        {
            try
            {
                foreach (var f in Directory.EnumerateFiles(folder, "*.exe"))
                {
                    var info = new FileInfo(f);
                    candidates.Add((f, info.Length, depth));
                }
            }
            catch { }
        }

        AddRange(dir, 0);
        try
        {
            foreach (var sub in Directory.EnumerateDirectories(dir))
            {
                var seg = Path.GetFileName(sub).ToLowerInvariant();
                if (DirBlacklist.Any(b => seg.Contains(b))) continue;
                AddRange(sub, 1);
                foreach (var sub2 in Directory.EnumerateDirectories(sub))
                {
                    var seg2 = Path.GetFileName(sub2).ToLowerInvariant();
                    if (DirBlacklist.Any(b => seg2.Contains(b))) continue;
                    AddRange(sub2, 2);
                }
            }
        }
        catch { }

        if (candidates.Count == 0) return null;

        var targets = new[] { Normalize(gameName), Normalize(installDir) }
            .Where(t => t.Length > 2).Distinct().ToArray();

        string? best = null;
        double bestScore = double.MinValue;

        foreach (var c in candidates)
        {
            var stem = Path.GetFileNameWithoutExtension(c.Path);
            var lower = stem.ToLowerInvariant();

            if (ExeBlacklist.Any(b => lower.Contains(b))) continue;
            if (c.Size < 12 * 1024) continue;

            var norm = Normalize(stem);
            double score = 0;

            foreach (var t in targets)
            {
                if (norm == t) score += 120;
                else if (norm.Contains(t) || t.Contains(norm)) score += 45;
            }

            score += c.Depth switch { 0 => 35, 1 => 12, _ => 0 };
            score += Math.Min(30, c.Size / (1024.0 * 1024.0 * 40)); // bigger exe up to +30
            if (lower.Contains("shipping")) score += 25;
            if (lower.Contains("launcher")) score -= 25;
            if (lower.Contains("win64") || lower.Contains("win32")) score += 5;

            if (score > bestScore)
            {
                bestScore = score;
                best = c.Path;
            }
        }

        return best;
    }

    private static string Normalize(string s)
    {
        var chars = s.ToLowerInvariant().Where(char.IsLetterOrDigit).ToArray();
        return new string(chars);
    }
}
