using System.Drawing;
using System.Windows.Forms;

namespace Orbit.Interop;

/// <summary>Minimal tray presence so playtime keeps counting while the window is hidden.</summary>
public sealed class Tray : IDisposable
{
    private readonly NotifyIcon _icon;
    private readonly ToolStripMenuItem _statusItem;
    private readonly ToolStripMenuItem _openItem;
    private readonly ToolStripMenuItem _exitItem;

    public event Action? OpenRequested;
    public event Action? ExitRequested;

    public Tray(string openLabel, string exitLabel)
    {
        Icon? icon = null;
        try
        {
            var exe = Environment.ProcessPath;
            if (exe != null) icon = Icon.ExtractAssociatedIcon(exe);
        }
        catch { }

        _statusItem = new ToolStripMenuItem("ORBIT") { Enabled = false };
        _openItem = new ToolStripMenuItem(openLabel, null, (_, _) => OpenRequested?.Invoke());
        _exitItem = new ToolStripMenuItem(exitLabel, null, (_, _) => ExitRequested?.Invoke());

        var menu = new ContextMenuStrip();
        menu.Items.Add(_statusItem);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(_openItem);
        menu.Items.Add(_exitItem);

        _icon = new NotifyIcon
        {
            Icon = icon ?? SystemIcons.Application,
            Visible = true,
            Text = "ORBIT",
            ContextMenuStrip = menu
        };
        _icon.DoubleClick += (_, _) => OpenRequested?.Invoke();
    }

    public void SetLabels(string openLabel, string exitLabel)
    {
        try
        {
            _openItem.Text = openLabel;
            _exitItem.Text = exitLabel;
        }
        catch { }
    }

    public void SetStatus(string text)
    {
        try
        {
            _statusItem.Text = string.IsNullOrWhiteSpace(text) ? "ORBIT" : text;
            var tooltip = _statusItem.Text.Length > 60 ? _statusItem.Text[..60] : _statusItem.Text;
            _icon.Text = tooltip;
        }
        catch { }
    }

    public void Notify(string title, string text)
    {
        try
        {
            _icon.BalloonTipTitle = title;
            _icon.BalloonTipText = text;
            _icon.ShowBalloonTip(2500);
        }
        catch { }
    }

    public void Dispose()
    {
        try
        {
            _icon.Visible = false;
            _icon.Dispose();
        }
        catch { }
    }
}
