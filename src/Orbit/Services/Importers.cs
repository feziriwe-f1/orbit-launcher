using System.IO;
using System.Text.Json;
using Microsoft.Win32;

namespace Orbit.Services;

/// <summary>Finds installed games across the common launchers, plus plain folders.</summary>
public static class Importers
{
    private static readonly string[] ExeBlacklist =
    {
        "unins", "setup", "install", "redist", "vcredist", "dxsetup", "dxwebsetup", "crashhandler",
        "crashreport", "crashpad", "reporter", "updater", "easyanticheat", "eac_", "battleye",
        "dotnet", "unitycrashhandler", "helper", "vulkaninfo", "dxdiag", "activation", "register",
        "benchmark", "server", "editor", "tool"
    };

    public static List<ScanItem> Scan(string source, string? folder = null) => source switch
    {
        "epic" => Epic(),
        "gog" => Gog(),
        "folder" when !string.IsNullOrWhiteSpace(folder) => FromFolder(folder!),
        _ => SteamService.Scan()
    };

    // ---------- Epic Games ----------

    private static List<ScanItem> Epic()
    {
        var result = new List<ScanItem>();
        var manifests = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
            "Epic", "EpicGamesLauncher", "Data", "Manifests");

        if (!Directory.Exists(manifests)) return result;

        foreach (var file in Directory.EnumerateFiles(manifests, "*.item"))
        {
            try
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(file));
                var root = doc.RootElement;
                var name = Prop(root, "DisplayName");
                var location = Prop(root, "InstallLocation");
                var launch = Prop(root, "LaunchExecutable");
                if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(location)) continue;
                if (!Directory.Exists(location)) continue;

                var exe = !string.IsNullOrWhiteSpace(launch)
                    ? Path.Combine(location, launch.Replace('/', '\\'))
                    : null;
                if (exe == null || !File.Exists(exe))
                    exe = SteamService.FindMainExe(location, name, Path.GetFileName(location));
                if (exe == null) continue;

                result.Add(new ScanItem
                {
                    Key = "epic|" + exe,
                    AppId = Prop(root, "AppName"),
                    Name = name,
                    ExePath = exe,
                    InstallDir = location,
                    Source = "epic"
                });
            }
            catch { }
        }

        return result.OrderBy(r => r.Name, StringComparer.CurrentCultureIgnoreCase).ToList();
    }

    private static string Prop(JsonElement root, string name)
    {
        foreach (var p in root.EnumerateObject())
            if (string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase) &&
                p.Value.ValueKind == JsonValueKind.String)
                return p.Value.GetString() ?? "";
        return "";
    }

    // ---------- GOG ----------

    private static List<ScanItem> Gog()
    {
        var result = new List<ScanItem>();
        foreach (var path in new[]
                 {
                     @"SOFTWARE\WOW6432Node\GOG.com\Games",
                     @"SOFTWARE\GOG.com\Games"
                 })
        {
            try
            {
                using var games = Registry.LocalMachine.OpenSubKey(path);
                if (games == null) continue;

                foreach (var id in games.GetSubKeyNames())
                {
                    using var game = games.OpenSubKey(id);
                    if (game == null) continue;

                    var name = game.GetValue("gameName") as string ?? "";
                    var dir = game.GetValue("path") as string ?? "";
                    var rel = game.GetValue("exe") as string ?? "";
                    if (string.IsNullOrWhiteSpace(name) || !Directory.Exists(dir)) continue;

                    var exe = !string.IsNullOrWhiteSpace(rel) ? Path.Combine(dir, rel.Replace('/', '\\')) : null;
                    if (exe == null || !File.Exists(exe))
                        exe = SteamService.FindMainExe(dir, name, Path.GetFileName(dir));
                    if (exe == null) continue;

                    result.Add(new ScanItem
                    {
                        Key = "gog|" + exe,
                        AppId = id,
                        Name = name,
                        ExePath = exe,
                        InstallDir = dir,
                        Source = "gog"
                    });
                }
            }
            catch { }
        }

        return result.GroupBy(r => r.ExePath, StringComparer.OrdinalIgnoreCase)
                     .Select(g => g.First())
                     .OrderBy(r => r.Name, StringComparer.CurrentCultureIgnoreCase)
                     .ToList();
    }

    // ---------- plain folders ----------

    public static List<ScanItem> FromFolder(string root)
    {
        var result = new List<ScanItem>();
        if (!Directory.Exists(root)) return result;

        var candidates = new List<string>();
        void Walk(string dir, int depth)
        {
            if (depth > 3 || candidates.Count > 600) return;
            try
            {
                foreach (var exe in Directory.EnumerateFiles(dir, "*.exe"))
                    candidates.Add(exe);
                foreach (var sub in Directory.EnumerateDirectories(dir))
                {
                    var seg = Path.GetFileName(sub).ToLowerInvariant();
                    if (seg is "redist" or "redistributables" or "_commonredist" or "directx" or "vcredist"
                        or "engine" or "thirdparty" or "support" or "tools" or "installers" or "dotnet")
                        continue;
                    Walk(sub, depth + 1);
                }
            }
            catch { }
        }
        Walk(root, 0);

        foreach (var exe in candidates)
        {
            var lower = Path.GetFileNameWithoutExtension(exe).ToLowerInvariant();
            if (ExeBlacklist.Any(lower.Contains)) continue;
            try
            {
                if (new FileInfo(exe).Length < 40 * 1024) continue;
            }
            catch { continue; }

            result.Add(new ScanItem
            {
                Key = "folder|" + exe,
                Name = Icons.DeriveName(exe),
                ExePath = exe,
                InstallDir = Path.GetDirectoryName(exe) ?? root,
                Source = "folder"
            });
        }

        return result.GroupBy(r => Path.GetFileNameWithoutExtension(r.Name), StringComparer.OrdinalIgnoreCase)
                     .Select(g => g.OrderByDescending(r => new FileInfo(r.ExePath).Length).First())
                     .OrderBy(r => r.Name, StringComparer.CurrentCultureIgnoreCase)
                     .Take(120)
                     .ToList();
    }
}
