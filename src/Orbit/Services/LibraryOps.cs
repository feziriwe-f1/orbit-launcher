using System.IO;
using System.Windows.Media.Imaging;

namespace Orbit.Services;

/// <summary>Shared library mutations used by both the UI and the CLI helpers.</summary>
public static class LibraryOps
{
    public static GameItem AddGame(Store store, string exePath, string? name,
        string? coverSrc, string? heroSrc, string? logoSrc, string? steamAppId,
        string? source = null, string? aspect = null)
    {
        var game = new GameItem
        {
            Id = store.NewId(),
            Name = string.IsNullOrWhiteSpace(name) ? Icons.DeriveName(exePath) : name.Trim(),
            ExePath = exePath,
            AddedAt = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            SteamAppId = steamAppId,
            Source = source ?? "manual"
        };

        var iconPath = Path.Combine(store.IconsDir, game.Id + ".png");
        if (Icons.SaveExeIcon(exePath, iconPath)) game.Icon = "icons/" + game.Id + ".png";

        game.Cover = CopyAsset(store, coverSrc, game.Id, "cover");
        game.CoverAspect = game.Cover == null
            ? null
            : aspect ?? DetectAspect(Path.Combine(store.CoversDir, Path.GetFileName(game.Cover)));
        game.Hero = CopyAsset(store, heroSrc, game.Id, "hero");
        game.Logo = CopyAsset(store, logoSrc, game.Id, "logo");

        store.Data.Games.Add(game);
        return game;
    }

    public static string? CopyAsset(Store store, string? src, string id, string suffix)
    {
        try
        {
            if (string.IsNullOrEmpty(src) || !File.Exists(src)) return null;
            var ext = Path.GetExtension(src).ToLowerInvariant();
            if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp" or ".bmp" or ".gif")) ext = ".jpg";
            var fileName = $"{id}_{suffix}{ext}";
            File.Copy(src, Path.Combine(store.CoversDir, fileName), true);
            return "covers/" + fileName;
        }
        catch
        {
            return null;
        }
    }

    /// <summary>"wide" when the artwork is landscape, so the UI can frame it instead of cropping.</summary>
    public static string? DetectAspect(string path)
    {
        try
        {
            var probe = new BitmapImage();
            probe.BeginInit();
            probe.CacheOption = BitmapCacheOption.OnLoad;
            probe.UriSource = new Uri(path);
            probe.EndInit();
            return probe.PixelWidth >= probe.PixelHeight * 1.15 ? "wide" : "tall";
        }
        catch
        {
            return "tall";
        }
    }

    public static void DeleteAsset(Store store, string? rel)
    {
        if (string.IsNullOrEmpty(rel)) return;
        try
        {
            var path = Path.Combine(store.Root, rel.Replace('/', Path.DirectorySeparatorChar));
            if (File.Exists(path)) File.Delete(path);
        }
        catch { }
    }
}
