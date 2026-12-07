using System.Diagnostics;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;
using Orbit.Interop;
using Orbit.Services;

namespace Orbit;

public partial class MainWindow : Window
{
    private const string AppVersion = "1.5.0";
    private const string MediaBase = "https://orbit.media/";

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private readonly Store _store;
    private readonly Launcher _launcher = new();
    private readonly DispatcherTimer _autosave;
    private readonly List<ScanItem> _scan = new();
    private Tray? _tray;
    private bool _exitRequested;
    private HwndSource? _hwndSource;
    private bool _hotkeyRegistered;

    private const int HotkeyId = 0x4F52;
    private const int WmHotkey = 0x0312;
    private const uint ModAlt = 0x0001;
    private const uint ModControl = 0x0002;
    private const uint VkF12 = 0x7B;
    private const uint VkPrintScreen = 0x2C;

    private static readonly (string Key, uint Mods, uint Vk)[] HotkeyOptions =
    {
        ("f12", 0, VkF12),
        ("ctrl+f12", ModControl, VkF12),
        ("alt+f12", ModAlt, VkF12),
        ("printscreen", 0, VkPrintScreen)
    };

    private string _activeHotkey = "";

    public MainWindow()
    {
        InitializeComponent();
        _store = Store.Load();
        SteamService.Detect();

        _launcher.Exited += OnGameExited;

        _autosave = new DispatcherTimer { Interval = TimeSpan.FromSeconds(25) };
        _autosave.Tick += (_, _) =>
        {
            if (_launcher.AnyRunning) _store.Save();
        };
        _autosave.Start();

        SourceInitialized += (_, _) =>
        {
            var handle = new WindowInteropHelper(this).Handle;
            Native.StyleWindow(handle);
            RestoreWindowPlacement();

            _hwndSource = HwndSource.FromHwnd(handle);
            _hwndSource?.AddHook(WndProc);
            RegisterHotkeys();
        };
        Loaded += async (_, _) => await InitWebAsync();
        Closing += OnClosing;
        Closed += (_, _) =>
        {
            UnregisterHotkeys();
            _tray?.Dispose();
        };
    }

    private void OnClosing(object? sender, System.ComponentModel.CancelEventArgs e)
    {
        SaveWindowPlacement();
        _store.Save();

        if (_exitRequested || _tray == null || !_store.Data.Settings.TrayOnClose) return;

        e.Cancel = true;
        Hide();
    }

    private void EnsureTray(string openLabel, string exitLabel)
    {
        if (_tray != null)
        {
            _tray.SetLabels(openLabel, exitLabel);
            return;
        }

        _tray = new Tray(openLabel, exitLabel);
        _tray.OpenRequested += () => Dispatcher.Invoke(ShowFromTray);
        _tray.ExitRequested += () => Dispatcher.Invoke(() =>
        {
            _exitRequested = true;
            Close();
        });
    }

    private void ShowFromTray()
    {
        Show();
        if (WindowState == WindowState.Minimized) WindowState = WindowState.Normal;
        Activate();
        Topmost = true;
        Topmost = false;
        Focus();
    }

    private async Task InitWebAsync()
    {
        try
        {
            var userData = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Orbit", "WebView2");
            Directory.CreateDirectory(userData);
            var env = await CoreWebView2Environment.CreateAsync(null, userData);

            await Web.EnsureCoreWebView2Async(env);
            var core = Web.CoreWebView2;

            core.SetVirtualHostNameToFolderMapping("orbit.media", _store.Root,
                CoreWebView2HostResourceAccessKind.DenyCors);

            var wwwroot = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            core.SetVirtualHostNameToFolderMapping("orbit.app", wwwroot,
                CoreWebView2HostResourceAccessKind.DenyCors);

            if (SteamService.AppCacheRoot != null)
            {
                try
                {
                    core.SetVirtualHostNameToFolderMapping("orbit.steam", SteamService.AppCacheRoot,
                        CoreWebView2HostResourceAccessKind.DenyCors);
                }
                catch { }
            }

            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = true;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.IsPasswordAutosaveEnabled = false;
            core.Settings.IsGeneralAutofillEnabled = false;

            core.WebMessageReceived += OnWebMessage;

            core.NavigationCompleted += async (_, e) =>
            {
                Log($"navigate ok={e.IsSuccess} status={e.WebErrorStatus} url={Web.Source}");
                var capture = Environment.GetEnvironmentVariable("ORBIT_CAPTURE");
                if (!string.IsNullOrWhiteSpace(capture))
                {
                    await Task.Delay(1600);
                    await CaptureAsync(capture);
                }
            };

            Web.DefaultBackgroundColor = System.Drawing.Color.FromArgb(255, 8, 9, 12);
            var route = Environment.GetEnvironmentVariable("ORBIT_ROUTE");
            core.Navigate("https://orbit.app/index.html" + (string.IsNullOrWhiteSpace(route) ? "" : "#" + route));
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "Не удалось запустить WebView2.\n\n" + ex.Message +
                "\n\nУстановите Microsoft Edge WebView2 Runtime и попробуйте снова.",
                "ORBIT", MessageBoxButton.OK, MessageBoxImage.Error);
            Close();
        }
    }

    private static void Log(string message)
    {
        try
        {
            var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Orbit");
            Directory.CreateDirectory(dir);
            File.AppendAllText(Path.Combine(dir, "app.log"), $"[{DateTime.Now:HH:mm:ss}] {message}\n");
        }
        catch { }
    }

    private async Task CaptureAsync(string path)
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            using var stream = File.Create(path);
            await Web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, stream);
            Log("captured " + path);
        }
        catch (Exception ex)
        {
            Log("capture failed: " + ex.Message);
        }
    }

    private void RegisterHotkeys()
    {
        try
        {
            UnregisterHotkeys();
            _activeHotkey = "";

            if (!_store.Data.Settings.ScreenshotHotkey) return;

            var requested = _store.Data.Settings.ScreenshotKey ?? "f12";
            if (TryRegister(requested))
            {
                Log($"hotkey registered: {_activeHotkey}");
                return;
            }

            foreach (var option in HotkeyOptions.Where(o => o.Key != requested))
            {
                if (!TryRegister(option.Key)) continue;
                Log($"hotkey '{requested}' is busy, falling back to '{_activeHotkey}'");
                return;
            }

            Log("no screenshot hotkey could be registered");
        }
        catch { }
    }

    private bool TryRegister(string key)
    {
        var option = HotkeyOptions.FirstOrDefault(o => o.Key == key);
        if (option.Key == null) return false;

        var handle = new WindowInteropHelper(this).Handle;
        if (!Native.RegisterHotKey(handle, HotkeyId, option.Mods, option.Vk)) return false;

        _hotkeyRegistered = true;
        _activeHotkey = key;
        return true;
    }

    private void UnregisterHotkeys()
    {
        try
        {
            if (_hotkeyRegistered)
                Native.UnregisterHotKey(new WindowInteropHelper(this).Handle, HotkeyId);
        }
        catch { }
        _hotkeyRegistered = false;
    }

    private IntPtr WndProc(IntPtr hwnd, int msg, IntPtr wParam, IntPtr lParam, ref bool handled)
    {
        if (msg == WmHotkey && wParam.ToInt32() == HotkeyId)
        {
            handled = true;
            Dispatcher.BeginInvoke(() =>
            {
                var running = _store.Data.Games.FirstOrDefault(g => _launcher.IsRunning(g.Id));
                Log("F12 pressed, running game: " + (running?.Name ?? "none"));
                if (running == null)
                {
                    Send(new { type = "toast", code = "shotNoGame" });
                    return;
                }
                CaptureShot(running.Id);
            });
        }
        return IntPtr.Zero;
    }

    // ---------- bridge ----------

    private void Send(object payload)
    {
        try
        {
            Web.CoreWebView2?.PostWebMessageAsJson(JsonSerializer.Serialize(payload, JsonOpts));
        }
        catch { }
    }

    private void Fail(string message) => Send(new { type = "error", message });

    private void PushState()
    {
        var games = _store.Data.Games.Select(g => new
        {
            g.Id, g.Name, g.ExePath, g.Args, g.WorkDir,
            cover = Url(g.Cover), hero = Url(g.Hero), logo = Url(g.Logo), icon = Url(g.Icon),
            g.CoverAspect, g.Tags, g.Favorite, g.AddedAt, g.LastPlayedAt, g.PlaySeconds,
            g.LaunchCount, g.SteamAppId, g.Source, g.RunAsAdmin,
            shots = Screenshots.Count(_store, g.Id),
            running = _launcher.IsRunning(g.Id),
            startedAt = _launcher.StartedAt(g.Id)
        });

        var running = _store.Data.Games.FirstOrDefault(g => _launcher.IsRunning(g.Id));
        if (_tray != null)
            _tray.SetStatus(running == null ? "ORBIT" : "ORBIT · " + running.Name);

        var st = _store.Data.Settings;
        Send(new
        {
            type = "state",
            data = new
            {
                games,
                settings = st,
                version = AppVersion,
                dataDir = _store.Root,
                steam = SteamService.SteamRoot != null,
                repo = UpdateService.RepoUrl,
                hotkey = new { requested = st.ScreenshotKey ?? "f12", active = _activeHotkey },
                sessions = _store.Data.Sessions.TakeLast(200).Reverse().Select(x => new
                {
                    x.GameId, x.StartedAt, x.Seconds
                }),
                update = st.LatestVersion != null && UpdateService.IsNewer(st.LatestVersion, AppVersion)
                    ? new { version = st.LatestVersion, url = st.LatestUrl ?? UpdateService.RepoUrl }
                    : null
            }
        });
    }

    private async void OnWebMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        JsonDocument doc;
        try { doc = JsonDocument.Parse(e.WebMessageAsJson); }
        catch { return; }

        var root = doc.RootElement;
        var cmd = Str(root, "cmd");
        try
        {
            await HandleAsync(cmd, root);
        }
        catch (Exception ex)
        {
            Fail(ex.Message);
        }
        finally
        {
            doc.Dispose();
        }
    }

    private async Task HandleAsync(string cmd, JsonElement root)
    {
        switch (cmd)
        {
            case "ready":
                PushState();
                _ = CheckUpdatesAsync(false);
                break;

            case "minimize":
                WindowState = WindowState.Minimized;
                break;

            case "maximize":
                WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;
                break;

            case "close":
                _store.Save();
                Close();
                break;

            case "drag":
                try { DragMove(); } catch { }
                break;

            case "addGames":
                AddGamesDialog();
                break;

            case "scan":
                await ScanAsync(Str(root, "source", "steam"));
                break;

            case "addScanned":
                AddScanned(root);
                break;

            case "launch":
                LaunchGame(Str(root, "id"));
                break;

            case "focus":
                {
                    var handle = _launcher.MainWindowHandle(Str(root, "id"));
                    if (handle == IntPtr.Zero) Send(new { type = "toast", code = "loading" });
                    Native.BringToFront(handle);
                    break;
                }

            case "setCover":
                SetCover(Str(root, "id"));
                break;

            case "setBackground":
                SetBackground();
                break;

            case "clearBackground":
                {
                    var st = _store.Data.Settings;
                    if (!string.IsNullOrEmpty(st.Background))
                        LibraryOps.DeleteAsset(_store, st.Background);
                    st.Background = null;
                    Save();
                    break;
                }

            case "fetchArt":
                await FetchArtAsync(Str(root, "id"));
                break;

            case "clearCover":
                {
                    var g = Find(Str(root, "id"));
                    if (g != null)
                    {
                        LibraryOps.DeleteAsset(_store, g.Cover);
                        g.Cover = null;
                        g.CoverAspect = null;
                        Save();
                    }
                    break;
                }

            case "update":
                UpdateGame(root);
                break;

            case "remove":
                RemoveGame(Str(root, "id"));
                break;

            case "openFolder":
                {
                    var g = Find(Str(root, "id"));
                    if (g != null && File.Exists(g.ExePath))
                        Process.Start(new ProcessStartInfo("explorer.exe", $"/select,\"{g.ExePath}\"") { UseShellExecute = true });
                    break;
                }

            case "openDataDir":
                Directory.CreateDirectory(_store.Root);
                Process.Start(new ProcessStartInfo("explorer.exe", $"\"{_store.Root}\"") { UseShellExecute = true });
                break;

            case "openUrl":
                OpenUrl(Str(root, "url"));
                break;

            case "saveSettings":
                SaveSettings(root);
                break;

            case "captureShot":
                CaptureShot(Str(root, "id"));
                break;

            case "loadShots":
                SendShots(Str(root, "id"));
                break;

            case "deleteShot":
                {
                    var id = Str(root, "id");
                    var file = Str(root, "file");
                    if (Screenshots.Delete(_store, id, file))
                    {
                        PushState();
                        SendShots(id);
                    }
                    break;
                }

            case "importShot":
                ImportShot(Str(root, "id"));
                break;

            case "openShots":
                {
                    var id = Str(root, "id");
                    var dir = Screenshots.Dir(_store, id);
                    Directory.CreateDirectory(dir);
                    Process.Start(new ProcessStartInfo("explorer.exe", $"\"{dir}\"") { UseShellExecute = true });
                    break;
                }

            case "shotAsCover":
                ShotAsCover(Str(root, "id"), Str(root, "file"));
                break;

            case "tray":
                EnsureTray(Str(root, "open", "Open ORBIT"), Str(root, "exit", "Exit"));
                break;

            case "checkUpdate":
                await CheckUpdatesAsync(true);
                break;
        }
    }

    private static string Str(JsonElement e, string name, string fallback = "")
        => e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() ?? fallback : fallback;

    private static bool Bool(JsonElement e, string name, bool fallback = false)
        => e.TryGetProperty(name, out var v) && (v.ValueKind == JsonValueKind.True || v.ValueKind == JsonValueKind.False)
            ? v.GetBoolean()
            : fallback;

    private GameItem? Find(string id) => _store.Data.Games.FirstOrDefault(g => g.Id == id);

    private static long Now() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    private static string? Url(string? rel)
        => string.IsNullOrEmpty(rel) ? null : MediaBase + string.Join("/", rel.Split('/').Select(Uri.EscapeDataString));

    private void Save()
    {
        _store.Save();
        PushState();
    }

    private static void OpenUrl(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri)) return;
        if (uri.Scheme != Uri.UriSchemeHttps) return;
        try { Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true }); } catch { }
    }

    // ---------- library ----------

    private void AddGamesDialog()
    {
        var dlg = new OpenFileDialog
        {
            Title = "ORBIT",
            Filter = "*.exe|*.exe|*.*|*.*",
            Multiselect = true,
            CheckFileExists = true
        };
        if (dlg.ShowDialog() != true) return;

        var added = new List<GameItem>();
        var skipped = 0;
        foreach (var file in dlg.FileNames)
        {
            if (_store.Data.Games.Any(g => string.Equals(g.ExePath, file, StringComparison.OrdinalIgnoreCase)))
            {
                skipped++;
                continue;
            }
            added.Add(LibraryOps.AddGame(_store, file, null, null, null, null, null, "manual", null));
        }

        if (added.Count == 0)
        {
            Send(new { type = "toast", code = skipped > 0 ? "exists" : "empty" });
            return;
        }

        Save();
        Send(new { type = "added", count = added.Count });
        _ = EnrichArtAsync(added);
    }

    private async Task ScanAsync(string source)
    {
        string? folder = null;
        if (source == "folder")
        {
            var picker = new OpenFolderDialog { Title = "ORBIT", Multiselect = false };
            if (picker.ShowDialog() != true)
            {
                Send(new { type = "scan", source, items = Array.Empty<object>(), cancelled = true });
                return;
            }
            folder = picker.FolderName;
        }

        var items = await Task.Run(() => Importers.Scan(source, folder));
        _scan.Clear();
        _scan.AddRange(items);

        var existing = _store.Data.Games;
        Send(new
        {
            type = "scan",
            source,
            steam = SteamService.SteamRoot != null,
            items = _scan.Select(s => new
            {
                s.Key, s.AppId, s.Name, s.ExePath, s.Source, size = s.SizeBytes,
                cover = s.CoverUrl, hero = s.HeroUrl, logo = s.LogoUrl,
                existing = existing.Any(g =>
                    string.Equals(g.ExePath, s.ExePath, StringComparison.OrdinalIgnoreCase) ||
                    (!string.IsNullOrEmpty(s.AppId) && s.Source == "steam" && g.SteamAppId == s.AppId))
            })
        });
    }

    private void AddScanned(JsonElement root)
    {
        if (!root.TryGetProperty("keys", out var keys) || keys.ValueKind != JsonValueKind.Array) return;

        var added = new List<GameItem>();
        foreach (var keyEl in keys.EnumerateArray())
        {
            var key = keyEl.GetString();
            if (string.IsNullOrEmpty(key)) continue;
            var item = _scan.FirstOrDefault(s => s.Key == key);
            if (item == null) continue;
            if (_store.Data.Games.Any(g => string.Equals(g.ExePath, item.ExePath, StringComparison.OrdinalIgnoreCase))) continue;

            added.Add(LibraryOps.AddGame(_store, item.ExePath, item.Name, item.CoverPath, item.HeroPath,
                item.LogoPath, item.Source == "steam" ? item.AppId : null, item.Source, null));
        }

        if (added.Count == 0)
        {
            Send(new { type = "toast", code = "empty" });
            return;
        }

        Save();
        Send(new { type = "added", count = added.Count });
        _ = EnrichArtAsync(added);
    }

    /// <summary>After an import, fill in missing artwork from Steam's CDN in the background.</summary>
    private async Task EnrichArtAsync(List<GameItem> games)
    {
        var missing = games.Where(g => g.Cover == null).ToList();
        if (missing.Count == 0) return;

        foreach (var game in missing)
        {
            var art = await SteamArt.FetchAsync(game.Name, _store, game.Id);
            if (art.Cover == null && art.Hero == null) continue;

            game.Cover = art.Cover ?? game.Cover;
            game.Hero = art.Hero ?? game.Hero;
            game.Logo = art.Logo ?? game.Logo;
            if (art.Cover != null) game.CoverAspect = art.CoverWide ? "wide" : "tall";

            await Dispatcher.InvokeAsync(() =>
            {
                _store.Save();
                PushState();
            });
        }
    }

    private void SetBackground()
    {
        var dlg = new OpenFileDialog
        {
            Title = "ORBIT",
            Filter = "*.png;*.jpg;*.jpeg;*.webp|*.png;*.jpg;*.jpeg;*.webp|*.*|*.*"
        };
        if (dlg.ShowDialog() != true) return;

        var st = _store.Data.Settings;
        if (!string.IsNullOrEmpty(st.Background)) LibraryOps.DeleteAsset(_store, st.Background);
        st.Background = LibraryOps.CopyAsset(_store, dlg.FileName, "bg", "image");
        Save();
        Send(new { type = "toast", code = "cover" });
    }

    private async Task FetchArtAsync(string id)
    {
        var game = Find(id);
        if (game == null) return;

        Send(new { type = "toast", code = "searching" });
        var art = await SteamArt.FetchAsync(game.Name, _store, game.Id);

        if (art.Cover == null)
        {
            Send(new { type = "toast", code = "noArt" });
            return;
        }

        LibraryOps.DeleteAsset(_store, game.Cover);
        game.Cover = art.Cover;
        game.Hero = art.Hero ?? game.Hero;
        game.Logo = art.Logo ?? game.Logo;
        game.CoverAspect = art.CoverWide ? "wide" : "tall";
        Save();
        Send(new { type = "toast", code = "artFound" });
        Send(new { type = "refresh" });
    }

    private object[] ShotPayload(string gameId) => Screenshots.List(_store, gameId)
        .Select(s => (object)new
        {
            file = Url(s.File),
            thumb = Url(string.IsNullOrEmpty(s.Thumb) ? s.File : s.Thumb),
            s.TakenAt, s.W, s.H, s.Size
        }).ToArray();

    private void SendShots(string gameId)
        => Send(new { type = "shots", gameId, items = ShotPayload(gameId) });

    private void CaptureShot(string gameId)
    {
        var game = Find(gameId);
        if (game == null) return;

        var hwnd = _launcher.MainWindowHandle(gameId);
        var shot = Screenshots.Capture(_store, gameId, hwnd);
        if (shot == null)
        {
            Send(new { type = "toast", code = "shotFailed" });
            return;
        }

        PushState();
        SendShots(gameId);
        Send(new { type = "toast", code = "shotSaved" });
    }

    private void ImportShot(string gameId)
    {
        var dlg = new OpenFileDialog
        {
            Title = "ORBIT",
            Filter = "*.png;*.jpg;*.jpeg;*.webp;*.bmp|*.png;*.jpg;*.jpeg;*.webp;*.bmp|*.*|*.*",
            Multiselect = true
        };
        if (dlg.ShowDialog() != true) return;

        var added = 0;
        foreach (var file in dlg.FileNames)
            if (Screenshots.Import(_store, gameId, file) != null) added++;

        if (added == 0)
        {
            Send(new { type = "toast", code = "shotFailed" });
            return;
        }

        PushState();
        SendShots(gameId);
        Send(new { type = "toast", code = "shotSaved" });
    }

    private void ShotAsCover(string gameId, string file)
    {
        var game = Find(gameId);
        if (game == null) return;

        try
        {
            var src = Path.Combine(_store.Root, "shots", gameId, Path.GetFileName(file));
            if (!File.Exists(src)) return;

            var ext = Path.GetExtension(src).ToLowerInvariant();
            var dest = Path.Combine(_store.CoversDir, game.Id + "_cover" + ext);
            LibraryOps.DeleteAsset(_store, game.Cover);
            File.Copy(src, dest, true);

            game.Cover = "covers/" + Path.GetFileName(dest);
            game.CoverAspect = LibraryOps.DetectAspect(dest);
            Save();
            Send(new { type = "toast", code = "shotCover" });
        }
        catch
        {
            Send(new { type = "toast", code = "shotFailed" });
        }
    }

    private void LaunchGame(string id)
    {
        var game = Find(id);
        if (game == null) return;

        if (_launcher.IsRunning(id))
        {
            Native.BringToFront(_launcher.MainWindowHandle(id));
            return;
        }

        var (ok, error) = _launcher.Start(game);
        if (!ok)
        {
            Fail(error ?? "launch failed");
            return;
        }

        game.LastPlayedAt = Now();
        game.LaunchCount++;
        Save();

        if (_store.Data.Settings.MinimizeOnLaunch)
            WindowState = WindowState.Minimized;
    }

    private void OnGameExited(string id, long seconds)
    {
        Dispatcher.Invoke(() =>
        {
            var game = Find(id);
            if (game != null)
            {
                game.PlaySeconds += seconds;
                if (seconds > 0)
                {
                    game.LastPlayedAt = Now();
                    _store.Data.Sessions.Add(new PlaySession
                    {
                        GameId = id,
                        StartedAt = Now() - seconds * 1000,
                        Seconds = seconds
                    });
                    if (_store.Data.Sessions.Count > 300)
                        _store.Data.Sessions.RemoveRange(0, _store.Data.Sessions.Count - 300);
                }
                Save();
                if (seconds >= 30)
                    Send(new { type = "session", id, seconds });
            }
            else
            {
                PushState();
            }
        });
    }

    private void SetCover(string id)
    {
        var game = Find(id);
        if (game == null) return;

        var dlg = new OpenFileDialog
        {
            Title = "ORBIT",
            Filter = "*.png;*.jpg;*.jpeg;*.webp;*.bmp|*.png;*.jpg;*.jpeg;*.webp;*.bmp|*.*|*.*"
        };
        if (dlg.ShowDialog() != true) return;

        LibraryOps.DeleteAsset(_store, game.Cover);
        game.Cover = LibraryOps.CopyAsset(_store, dlg.FileName, game.Id, "cover");
        game.CoverAspect = game.Cover == null
            ? null
            : LibraryOps.DetectAspect(Path.Combine(_store.CoversDir, Path.GetFileName(game.Cover)));
        Save();
        Send(new { type = "toast", code = "cover" });
    }

    private void UpdateGame(JsonElement root)
    {
        var game = Find(Str(root, "id"));
        if (game == null) return;

        if (root.TryGetProperty("name", out var nameEl) && nameEl.ValueKind == JsonValueKind.String)
        {
            var name = nameEl.GetString()?.Trim();
            if (!string.IsNullOrEmpty(name)) game.Name = name;
        }

        if (root.TryGetProperty("args", out var argsEl) && argsEl.ValueKind == JsonValueKind.String)
            game.Args = argsEl.GetString() ?? "";

        if (root.TryGetProperty("workDir", out var wdEl) && wdEl.ValueKind == JsonValueKind.String)
            game.WorkDir = wdEl.GetString() ?? "";

        if (root.TryGetProperty("runAsAdmin", out var adminEl) &&
            (adminEl.ValueKind == JsonValueKind.True || adminEl.ValueKind == JsonValueKind.False))
            game.RunAsAdmin = adminEl.GetBoolean();

        if (root.TryGetProperty("favorite", out var favEl) &&
            (favEl.ValueKind == JsonValueKind.True || favEl.ValueKind == JsonValueKind.False))
            game.Favorite = favEl.GetBoolean();

        if (root.TryGetProperty("tags", out var tagsEl) && tagsEl.ValueKind == JsonValueKind.Array)
        {
            game.Tags = tagsEl.EnumerateArray()
                .Where(t => t.ValueKind == JsonValueKind.String)
                .Select(t => (t.GetString() ?? "").Trim())
                .Where(t => t.Length > 0)
                .Distinct(StringComparer.CurrentCultureIgnoreCase)
                .Take(8)
                .ToList();
        }

        if (root.TryGetProperty("exePath", out var exeEl) && exeEl.ValueKind == JsonValueKind.String)
        {
            var exe = exeEl.GetString() ?? "";
            if (File.Exists(exe)) game.ExePath = exe;
        }

        Save();
    }

    private void RemoveGame(string id)
    {
        var game = Find(id);
        if (game == null) return;

        LibraryOps.DeleteAsset(_store, game.Cover);
        LibraryOps.DeleteAsset(_store, game.Hero);
        LibraryOps.DeleteAsset(_store, game.Logo);
        LibraryOps.DeleteAsset(_store, game.Icon);

        _store.Data.Games.Remove(game);
        Save();
        Send(new { type = "toast", code = "removed" });
    }

    private void SaveSettings(JsonElement root)
    {
        var s = _store.Data.Settings;
        if (root.TryGetProperty("accent", out var accentEl) && accentEl.ValueKind == JsonValueKind.String)
            s.Accent = accentEl.GetString() ?? s.Accent;
        if (root.TryGetProperty("sort", out var sortEl) && sortEl.ValueKind == JsonValueKind.String)
            s.Sort = sortEl.GetString() ?? s.Sort;
        if (root.TryGetProperty("view", out var viewEl) && viewEl.ValueKind == JsonValueKind.String)
            s.View = viewEl.GetString() ?? s.View;
        if (root.TryGetProperty("language", out var langEl) && langEl.ValueKind == JsonValueKind.String)
            s.Language = langEl.GetString() ?? s.Language;
        if (root.TryGetProperty("theme", out var themeEl) && themeEl.ValueKind == JsonValueKind.String)
            s.Theme = themeEl.GetString() ?? s.Theme;
        if (root.TryGetProperty("density", out var densityEl) && densityEl.ValueKind == JsonValueKind.String)
            s.Density = densityEl.GetString() ?? s.Density;
        if (root.TryGetProperty("accentColor", out var accentColorEl) &&
            (accentColorEl.ValueKind == JsonValueKind.String || accentColorEl.ValueKind == JsonValueKind.Null))
            s.AccentColor = accentColorEl.ValueKind == JsonValueKind.Null ? null : accentColorEl.GetString();
        if (root.TryGetProperty("radius", out var radiusEl) && radiusEl.ValueKind == JsonValueKind.Number)
            s.Radius = Math.Clamp(radiusEl.GetInt32(), 0, 20);
        if (root.TryGetProperty("motion", out _))
            s.Motion = Bool(root, "motion", s.Motion);
        if (root.TryGetProperty("badges", out _))
            s.Badges = Bool(root, "badges", s.Badges);
        if (root.TryGetProperty("minimizeOnLaunch", out _))
            s.MinimizeOnLaunch = Bool(root, "minimizeOnLaunch", s.MinimizeOnLaunch);
        if (root.TryGetProperty("screenshotHotkey", out _))
            s.ScreenshotHotkey = Bool(root, "screenshotHotkey", s.ScreenshotHotkey);
        if (root.TryGetProperty("screenshotKey", out var keyEl) && keyEl.ValueKind == JsonValueKind.String)
            s.ScreenshotKey = keyEl.GetString() ?? s.ScreenshotKey;
        if (root.TryGetProperty("trayOnClose", out _))
            s.TrayOnClose = Bool(root, "trayOnClose", s.TrayOnClose);
        if (root.TryGetProperty("checkUpdates", out _))
            s.CheckUpdates = Bool(root, "checkUpdates", s.CheckUpdates);
        if (root.TryGetProperty("onboarded", out _))
            s.Onboarded = Bool(root, "onboarded", s.Onboarded);

        _store.Save();
        RegisterHotkeys();
        PushState();
    }

    private async Task CheckUpdatesAsync(bool manual)
    {
        var st = _store.Data.Settings;
        if (!manual)
        {
            if (!st.CheckUpdates) return;
            var age = Now() - st.LastUpdateCheck;
            if (age < TimeSpan.FromHours(12).TotalMilliseconds) return;
        }

        st.LastUpdateCheck = Now();
        var result = await UpdateService.CheckAsync(AppVersion);
        if (result == null)
        {
            if (manual) Send(new { type = "toast", code = "updateNone" });
            _store.Save();
            return;
        }

        st.LatestVersion = result.Version;
        st.LatestUrl = result.Url;
        _store.Save();
        PushState();

        if (manual)
            Send(new { type = "toast", code = result.HasUpdate ? "updateFound" : "updateLatest" });
    }

    // ---------- window placement ----------

    private void RestoreWindowPlacement()
    {
        var st = _store.Data.Settings;
        if (st.WindowW < 900 || st.WindowH < 600) return;

        var area = SystemParameters.WorkArea;
        var left = Math.Clamp(st.WindowX, area.Left - 40, area.Right - 200);
        var top = Math.Clamp(st.WindowY, area.Top - 10, area.Bottom - 200);

        Width = Math.Min(st.WindowW, area.Width);
        Height = Math.Min(st.WindowH, area.Height);
        Left = left;
        Top = top;
        if (st.Maximized) WindowState = WindowState.Maximized;
    }

    private void SaveWindowPlacement()
    {
        var st = _store.Data.Settings;
        st.Maximized = WindowState == WindowState.Maximized;
        if (WindowState == WindowState.Normal)
        {
            st.WindowW = Width;
            st.WindowH = Height;
            st.WindowX = Left;
            st.WindowY = Top;
        }
    }
}
