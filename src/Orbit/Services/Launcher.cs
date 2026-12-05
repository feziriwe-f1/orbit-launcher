using System.IO;
using System.ComponentModel;
using System.Diagnostics;

namespace Orbit.Services;

public sealed class Launcher
{
    private sealed class Running
    {
        public Process? Process;
        public DateTime StartedUtc;
    }

    private readonly Dictionary<string, Running> _running = new();
    private readonly object _gate = new();

    public event Action<string, long>? Exited;

    public bool AnyRunning
    {
        get
        {
            lock (_gate)
                return _running.Values.Any(r => r.Process != null && !r.Process.HasExited);
        }
    }

    public bool IsRunning(string id)
    {
        lock (_gate)
            return _running.TryGetValue(id, out var r) && r.Process != null && !r.Process.HasExited;
    }

    public long StartedAt(string id)
    {
        lock (_gate)
            return _running.TryGetValue(id, out var r)
                ? new DateTimeOffset(r.StartedUtc).ToUnixTimeMilliseconds()
                : 0;
    }

    public IntPtr MainWindowHandle(string id)
    {
        lock (_gate)
        {
            if (_running.TryGetValue(id, out var r) && r.Process != null && !r.Process.HasExited)
            {
                try
                {
                    r.Process.Refresh();
                    return r.Process.MainWindowHandle;
                }
                catch { }
            }
            return IntPtr.Zero;
        }
    }

    public (bool Ok, string? Error) Start(GameItem game)
    {
        if (string.IsNullOrWhiteSpace(game.ExePath) || !File.Exists(game.ExePath))
            return (false, "Файл игры не найден");

        if (IsRunning(game.Id))
            return (false, "Игра уже запущена");

        var dir = !string.IsNullOrWhiteSpace(game.WorkDir) && Directory.Exists(game.WorkDir)
            ? game.WorkDir
            : Path.GetDirectoryName(game.ExePath) ?? "";

        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = game.ExePath,
                Arguments = game.Args ?? "",
                WorkingDirectory = dir,
                UseShellExecute = game.RunAsAdmin
            };
            if (game.RunAsAdmin) psi.Verb = "runas";

            var process = Process.Start(psi);
            Register(game.Id, process);
            return (true, null);
        }
        catch (Win32Exception ex) when (ex.NativeErrorCode == 740)
        {
            // the game requires elevation, the shell can handle that for us
            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = game.ExePath,
                    Arguments = game.Args ?? "",
                    WorkingDirectory = dir,
                    UseShellExecute = true
                };
                var process = Process.Start(psi);
                Register(game.Id, process);
                return (true, null);
            }
            catch (Exception inner)
            {
                return (false, inner.Message);
            }
        }
        catch (Exception ex)
        {
            return (false, ex.Message);
        }
    }

    private void Register(string id, Process? process)
    {
        var running = new Running { Process = process, StartedUtc = DateTime.UtcNow };

        lock (_gate)
            _running[id] = running;

        if (process == null) return;

        try
        {
            process.EnableRaisingEvents = true;
            process.Exited += (_, _) => HandleExit(id, running);
        }
        catch
        {
            // process handle not usable for events (elevated launch) — fall back to polling
            _ = Task.Run(async () =>
            {
                while (true)
                {
                    await Task.Delay(5000);
                    try
                    {
                        if (process.HasExited) { HandleExit(id, running); return; }
                    }
                    catch { HandleExit(id, running); return; }
                }
            });
        }
    }

    private void HandleExit(string id, Running running)
    {
        lock (_gate)
        {
            if (!_running.TryGetValue(id, out var current) || !ReferenceEquals(current, running)) return;
            _running.Remove(id);
        }

        var seconds = (long)Math.Max(0, (DateTime.UtcNow - running.StartedUtc).TotalSeconds);
        Exited?.Invoke(id, seconds);
    }
}
