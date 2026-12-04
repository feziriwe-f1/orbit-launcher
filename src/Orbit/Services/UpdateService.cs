using System.Net.Http;
using System.Text.Json;

namespace Orbit.Services;

/// <summary>Checks the GitHub releases feed for a newer build.</summary>
public static class UpdateService
{
    public const string Repo = "feziriwe-f1/orbit-launcher";
    public const string RepoUrl = "https://github.com/" + Repo;

    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(8) };

    public sealed record Result(bool HasUpdate, string Version, string Url);

    public static async Task<Result?> CheckAsync(string currentVersion)
    {
        try
        {
            using var request = new HttpRequestMessage(
                HttpMethod.Get, $"https://api.github.com/repos/{Repo}/releases/latest");
            request.Headers.UserAgent.ParseAdd("OrbitLauncher/" + currentVersion);
            request.Headers.Accept.ParseAdd("application/vnd.github+json");

            using var response = await Http.SendAsync(request);
            if (!response.IsSuccessStatusCode) return null;

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var tag = doc.RootElement.TryGetProperty("tag_name", out var t) ? t.GetString() ?? "" : "";
            var url = doc.RootElement.TryGetProperty("html_url", out var u) ? u.GetString() ?? RepoUrl : RepoUrl;
            if (string.IsNullOrWhiteSpace(tag)) return null;

            var latest = tag.TrimStart('v', 'V');
            return new Result(Compare(latest, currentVersion) > 0, latest, url);
        }
        catch
        {
            return null;
        }
    }

    public static bool IsNewer(string latest, string current) => Compare(latest, current) > 0;

    private static int Compare(string a, string b)
    {
        var pa = a.Split('.', '-', '+');
        var pb = b.Split('.', '-', '+');
        for (var i = 0; i < Math.Max(pa.Length, pb.Length); i++)
        {
            var va = i < pa.Length && int.TryParse(pa[i], out var x) ? x : 0;
            var vb = i < pb.Length && int.TryParse(pb[i], out var y) ? y : 0;
            if (va != vb) return va.CompareTo(vb);
        }
        return 0;
    }
}
