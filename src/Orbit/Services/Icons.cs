using System.IO;
using System.Diagnostics;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using Orbit.Interop;

namespace Orbit.Services;

public static class Icons
{
    /// <summary>Extracts the best available icon of an exe and stores it as a PNG. Returns true on success.</summary>
    public static bool SaveExeIcon(string exePath, string destination)
    {
        var hicon = Native.ExtractIcon(exePath, 256);
        if (hicon == IntPtr.Zero) hicon = Native.ExtractIcon(exePath, 64);
        if (hicon == IntPtr.Zero) hicon = Native.ExtractIcon(exePath, 32);
        if (hicon == IntPtr.Zero) return false;

        try
        {
            var source = Imaging.CreateBitmapSourceFromHIcon(
                hicon, Int32Rect.Empty, BitmapSizeOptions.FromEmptyOptions());
            source.Freeze();

            var encoder = new PngBitmapEncoder();
            encoder.Frames.Add(BitmapFrame.Create(source));
            using var stream = File.Create(destination);
            encoder.Save(stream);
            return true;
        }
        catch
        {
            return false;
        }
        finally
        {
            Native.DestroyIcon(hicon);
        }
    }

    /// <summary>Name to show for a game: product name from version info when it looks useful.</summary>
    public static string DeriveName(string exePath)
    {
        try
        {
            var info = FileVersionInfo.GetVersionInfo(exePath);
            var product = (info.ProductName ?? "").Trim();
            var fileDesc = (info.FileDescription ?? "").Trim();
            var name = !string.IsNullOrWhiteSpace(product) && product.Length > 1 ? product
                     : !string.IsNullOrWhiteSpace(fileDesc) && fileDesc.Length > 1 ? fileDesc
                     : Path.GetFileNameWithoutExtension(exePath);

            // "RustClient" -> "RustClient"; strip noisy suffixes
            name = name.Replace("®", "").Replace("™", "").Trim();
            return name;
        }
        catch
        {
            return Path.GetFileNameWithoutExtension(exePath);
        }
    }
}
