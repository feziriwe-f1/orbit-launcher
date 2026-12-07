namespace Orbit;

public sealed class GameItem
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string ExePath { get; set; } = "";
    public string Args { get; set; } = "";
    public string WorkDir { get; set; } = "";
    public string? Cover { get; set; }
    public string? CoverAspect { get; set; }
    public string? Hero { get; set; }
    public string? Logo { get; set; }
    public string? Icon { get; set; }
    public List<string> Tags { get; set; } = new();
    public bool Favorite { get; set; }
    public long AddedAt { get; set; }
    public long LastPlayedAt { get; set; }
    public long PlaySeconds { get; set; }
    public int LaunchCount { get; set; }
    public string? SteamAppId { get; set; }
    public string? Source { get; set; }
    public bool RunAsAdmin { get; set; }
}

public sealed class Settings
{
    public string Accent { get; set; } = "lime";
    public string Sort { get; set; } = "recent";
    public bool MinimizeOnLaunch { get; set; }
    public string View { get; set; } = "grid";
    public string Language { get; set; } = "auto";
    public string Theme { get; set; } = "midnight";
    public string? AccentColor { get; set; }
    public string? Background { get; set; }
    public int Radius { get; set; } = 13;
    public string Density { get; set; } = "cozy";
    public bool Motion { get; set; } = true;
    public bool Badges { get; set; } = true;
    public bool Onboarded { get; set; }
    public bool CheckUpdates { get; set; } = true;
    public bool TrayOnClose { get; set; } = true;
    public bool ScreenshotHotkey { get; set; } = true;
    public string ScreenshotKey { get; set; } = "f12";
    public long LastUpdateCheck { get; set; }
    public string? LatestVersion { get; set; }
    public string? LatestUrl { get; set; }
    public double WindowW { get; set; }
    public double WindowH { get; set; }
    public double WindowX { get; set; }
    public double WindowY { get; set; }
    public bool Maximized { get; set; }
}

public sealed class Library
{
    public List<GameItem> Games { get; set; } = new();
    public Settings Settings { get; set; } = new();
    public List<PlaySession> Sessions { get; set; } = new();
}

public sealed class PlaySession
{
    public string GameId { get; set; } = "";
    public long StartedAt { get; set; }
    public long Seconds { get; set; }
}

public sealed class ScanItem
{
    public string Key { get; set; } = "";
    public string AppId { get; set; } = "";
    public string Name { get; set; } = "";
    public string ExePath { get; set; } = "";
    public string InstallDir { get; set; } = "";
    public long SizeBytes { get; set; }
    public string CoverPath { get; set; } = "";
    public string HeroPath { get; set; } = "";
    public string LogoPath { get; set; } = "";
    public string Source { get; set; } = "steam";
    public string CoverUrl { get; set; } = "";
    public string HeroUrl { get; set; } = "";
    public string LogoUrl { get; set; } = "";
}
