using System.IO;
using System.Net;
using System.Net.Http;
using System.Text.Json;

namespace Orbit.Services;

/// <summary>
/// Pulls cover art for a game by name from Steam's public store endpoints.
/// Works for games from any launcher — Steam just happens to have the art.
/// </summary>
public static class SteamArt
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(8) };

    private const string Cdn = "https://cdn.cloudflare.steamstatic.com/steam/apps";

    public sealed class Art
    {
        public string? Cover;
        public bool CoverWide;
        public string? Hero;
        public string? Logo;
        public string? AppId;
    }

    /// <summary>Search Steam by name, download the best artwork into the store's cover folder.</summary>
    public static async Task<Art> FetchAsync(string name, Store store, string gameId, CancellationToken ct = default)
    {
        var art = new Art();
        try
        {
            var appId = await SearchAppIdAsync(name, ct);
            if (appId == null) return art;
            art.AppId = appId;

            var portrait = await DownloadAsync($"{Cdn}/{appId}/library_600x900.jpg", store, gameId, "cover", ".jpg", ct);
            var wide = portrait == null
                ? await DownloadAsync($"{Cdn}/{appId}/header.jpg", store, gameId, "cover", ".jpg", ct)
                : null;

            art.Cover = portrait ?? wide;
            art.CoverWide = portrait == null && wide != null;
            art.Hero = await DownloadAsync($"{Cdn}/{appId}/library_hero.jpg", store, gameId, "hero", ".jpg", ct);
            art.Logo = await DownloadAsync($"{Cdn}/{appId}/logo.png", store, gameId, "logo", ".png", ct);
        }
        catch { }
        return art;
    }

    private static async Task<string?> SearchAppIdAsync(string name, CancellationToken ct)
    {
        try
        {
            var url = "https://steamcommunity.com/actions/SearchApps/" + Uri.EscapeDataString(name);
            var json = await Http.GetStringAsync(url, ct);
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.ValueKind != JsonValueKind.Array) return null;

            string? best = null;
            var target = Normalize(name);
            foreach (var item in doc.RootElement.EnumerateArray())
            {
                var appId = item.TryGetProperty("appid", out var idEl) ? idEl.GetString() : null;
                var title = item.TryGetProperty("name", out var nameEl) ? nameEl.GetString() : null;
                if (string.IsNullOrEmpty(appId) || string.IsNullOrEmpty(title)) continue;

                if (Normalize(title) == target) return appId;
                best ??= appId;
            }
            return best;
        }
        catch
        {
            return null;
        }
    }

    private static async Task<string?> DownloadAsync(string url, Store store, string gameId, string suffix,
        string ext, CancellationToken ct)
    {
        try
        {
            using var response = await Http.GetAsync(url, ct);
            if (response.StatusCode != HttpStatusCode.OK) return null;

            var bytes = await response.Content.ReadAsByteArrayAsync(ct);
            if (bytes.Length < 3000) return null;

            var fileName = $"{gameId}_{suffix}{ext}";
            var path = Path.Combine(store.CoversDir, fileName);
            await File.WriteAllBytesAsync(path, bytes, ct);
            return "covers/" + fileName;
        }
        catch
        {
            return null;
        }
    }

    private static string Normalize(string s)
        => new(s.ToLowerInvariant().Where(char.IsLetterOrDigit).ToArray());
}
