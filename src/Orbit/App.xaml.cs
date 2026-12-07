using System.IO;
using System.Text;
using System.Windows;
using System.Windows.Threading;
using Orbit.Services;

namespace Orbit;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        DispatcherUnhandledException += OnCrash;

        var args = e.Args.Select(a => a.ToLowerInvariant()).ToArray();
        if (args.Contains("--shot-test"))
        {
            RunShotTest();
            Shutdown();
            return;
        }

        if (args.Contains("--sources"))
        {
            RunSources();
            Shutdown();
            return;
        }

        if (args.Contains("--scan") || args.Contains("--import-all"))
        {
            RunCli(args.Contains("--import-all"));
            Shutdown();
            return;
        }

        if (args.Contains("--selftest"))
        {
            RunSelfTest();
            Shutdown();
            return;
        }

        base.OnStartup(e);
        new MainWindow().Show();
    }

    /// <summary>Headless helper: capture the current screen and report the result.</summary>
    private static void RunShotTest()
    {
        var store = Store.Load();
        var shot = Screenshots.Capture(store, "_test", IntPtr.Zero);
        var report = shot == null
            ? "capture failed"
            : $"file={shot.File} size={shot.Size} w={shot.W} h={shot.H} thumb={shot.Thumb}";
        File.WriteAllText(Path.Combine(store.Root, "shot-test.txt"), report);
    }

    /// <summary>Headless helper: count what every importer finds on this machine.</summary>
    private static void RunSources()
    {
        var store = Store.Load();
        var log = new System.Text.StringBuilder();
        foreach (var source in new[] { "steam", "epic", "gog" })
        {
            try
            {
                var items = Importers.Scan(source);
                log.AppendLine($"{source}: {items.Count}");
                foreach (var item in items.Take(40))
                    log.AppendLine($"  {item.Name} | {item.ExePath}");
            }
            catch (Exception ex)
            {
                log.AppendLine($"{source}: ERROR {ex.Message}");
            }
        }
        File.WriteAllText(Path.Combine(store.Root, "sources-report.txt"), log.ToString());
    }

    /// <summary>Headless helper: scan Steam and optionally import everything found.</summary>
    private static void RunCli(bool importAll)
    {
        var store = Store.Load();
        var report = new StringBuilder();
        try
        {
            var items = SteamService.Scan();
            report.AppendLine($"steam={SteamService.SteamRoot ?? "not found"}");
            report.AppendLine($"found={items.Count}");

            foreach (var item in items)
                report.AppendLine($"  {item.Name} | {item.ExePath} | cover={!string.IsNullOrEmpty(item.CoverPath)} hero={!string.IsNullOrEmpty(item.HeroPath)} logo={!string.IsNullOrEmpty(item.LogoPath)}");

            if (importAll)
            {
                var added = 0;
                foreach (var item in items)
                {
                    if (store.Data.Games.Any(g =>
                            string.Equals(g.ExePath, item.ExePath, StringComparison.OrdinalIgnoreCase) ||
                            g.SteamAppId == item.AppId))
                        continue;
                    LibraryOps.AddGame(store, item.ExePath, item.Name, item.CoverPath, item.HeroPath, item.LogoPath, item.AppId);
                    added++;
                }
                store.Save();
                report.AppendLine($"imported={added} total={store.Data.Games.Count}");
            }

            File.WriteAllText(Path.Combine(store.Root, "scan-report.txt"), report.ToString());
        }
        catch (Exception ex)
        {
            File.WriteAllText(Path.Combine(store.Root, "scan-error.txt"), ex.ToString());
        }
    }

    /// <summary>Verifies process launch + playtime tracking without a real game.</summary>
    private static void RunSelfTest()
    {
        var store = Store.Load();
        var log = new StringBuilder();
        var launcher = new Launcher();
        long seconds = -1;
        using var done = new ManualResetEventSlim();

        launcher.Exited += (id, sec) => { seconds = sec; done.Set(); };

        var game = new GameItem
        {
            Id = "selftest",
            Name = "Selftest",
            ExePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System),
                @"WindowsPowerShell\v1.0\powershell.exe"),
            Args = "-NoProfile -Command \"Start-Sleep -Seconds 3\""
        };

        var started = DateTime.UtcNow;
        var (ok, error) = launcher.Start(game);
        log.AppendLine($"launched={ok} error={error ?? "-"}");
        log.AppendLine($"running={launcher.IsRunning("selftest")} startedAt={launcher.StartedAt("selftest")}");

        var exited = done.Wait(TimeSpan.FromSeconds(25));
        log.AppendLine($"exited={exited} seconds={seconds} wall={(DateTime.UtcNow - started).TotalSeconds:F1}");

        File.WriteAllText(Path.Combine(store.Root, "selftest.txt"), log.ToString());
    }

    private void OnCrash(object? sender, DispatcherUnhandledExceptionEventArgs e)
    {
        try
        {
            var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Orbit");
            Directory.CreateDirectory(dir);
            File.AppendAllText(Path.Combine(dir, "error.log"), $"[{DateTime.Now:u}] {e.Exception}\n\n");
        }
        catch { }

        MessageBox.Show("ORBIT столкнулся с ошибкой:\n\n" + e.Exception.Message,
            "ORBIT", MessageBoxButton.OK, MessageBoxImage.Error);
        e.Handled = true;
    }
}
