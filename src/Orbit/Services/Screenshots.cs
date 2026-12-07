using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Windows.Forms;

namespace Orbit.Services;

public sealed class ShotInfo
{
    public string File { get; set; } = "";
    public string Thumb { get; set; } = "";
    public long TakenAt { get; set; }
    public int W { get; set; }
    public int H { get; set; }
    public long Size { get; set; }
}

/// <summary>Captures the screen while a game is running and keeps a per-game gallery.</summary>
public static class Screenshots
{
    private const int ThumbWidth = 420;

    public static string Dir(Store store, string gameId)
        => Path.Combine(store.Root, "shots", gameId);

    public static int Count(Store store, string gameId)
    {
        try
        {
            var dir = Dir(store, gameId);
            return Directory.Exists(dir)
                ? Directory.GetFiles(dir, "*.png").Length
                : 0;
        }
        catch
        {
            return 0;
        }
    }

    public static List<ShotInfo> List(Store store, string gameId)
    {
        var result = new List<ShotInfo>();
        try
        {
            var dir = Dir(store, gameId);
            if (!Directory.Exists(dir)) return result;

            foreach (var file in Directory.GetFiles(dir, "*.png"))
            {
                var name = Path.GetFileName(file);
                var thumb = Path.Combine(dir, Path.GetFileNameWithoutExtension(name) + ".thumb.jpg");
                var info = new FileInfo(file);
                result.Add(new ShotInfo
                {
                    File = $"shots/{gameId}/{name}",
                    Thumb = File.Exists(thumb) ? $"shots/{gameId}/{Path.GetFileName(thumb)}" : "",
                    TakenAt = new DateTimeOffset(info.LastWriteTimeUtc).ToUnixTimeMilliseconds(),
                    Size = info.Length,
                    W = 0,
                    H = 0
                });
            }
        }
        catch { }

        return result.OrderByDescending(x => x.TakenAt).ToList();
    }

    /// <summary>Grabs the screen (or the game's monitor) and writes a PNG + a small thumbnail.</summary>
    public static ShotInfo? Capture(Store store, string gameId, IntPtr gameWindow)
    {
        try
        {
            Rectangle bounds;
            if (gameWindow != IntPtr.Zero)
            {
                var screen = Screen.FromHandle(gameWindow);
                bounds = screen?.Bounds ?? Screen.PrimaryScreen!.Bounds;
            }
            else
            {
                bounds = Screen.PrimaryScreen!.Bounds;
            }

            if (bounds.Width <= 0 || bounds.Height <= 0) return null;

            using var bitmap = new Bitmap(bounds.Width, bounds.Height, PixelFormat.Format24bppRgb);
            using (var g = Graphics.FromImage(bitmap))
            {
                g.CopyFromScreen(bounds.Location, Point.Empty, bounds.Size, CopyPixelOperation.SourceCopy);
            }

            var dir = Dir(store, gameId);
            Directory.CreateDirectory(dir);
            var stamp = DateTime.Now.ToString("yyyyMMdd-HHmmss");
            var name = stamp + ".png";
            var path = Path.Combine(dir, name);
            var index = 1;
            while (File.Exists(path))
                path = Path.Combine(dir, stamp + "-" + index++ + ".png");

            bitmap.Save(path, ImageFormat.Png);
            WriteThumb(bitmap, Path.Combine(dir, Path.GetFileNameWithoutExtension(path) + ".thumb.jpg"));

            var info = new FileInfo(path);
            return new ShotInfo
            {
                File = $"shots/{gameId}/{Path.GetFileName(path)}",
                Thumb = $"shots/{gameId}/{Path.GetFileNameWithoutExtension(path)}.thumb.jpg",
                TakenAt = new DateTimeOffset(info.LastWriteTimeUtc).ToUnixTimeMilliseconds(),
                W = bounds.Width,
                H = bounds.Height,
                Size = info.Length
            };
        }
        catch
        {
            return null;
        }
    }

    public static bool Delete(Store store, string gameId, string fileName)
    {
        try
        {
            var safe = Path.GetFileName(fileName);
            var dir = Dir(store, gameId);
            var path = Path.Combine(dir, safe);
            if (!File.Exists(path)) return false;

            File.Delete(path);
            var thumb = Path.Combine(dir, Path.GetFileNameWithoutExtension(safe) + ".thumb.jpg");
            if (File.Exists(thumb)) File.Delete(thumb);
            return true;
        }
        catch
        {
            return false;
        }
    }

    public static string? Import(Store store, string gameId, string source)
    {
        try
        {
            if (!File.Exists(source)) return null;
            var dir = Dir(store, gameId);
            Directory.CreateDirectory(dir);

            var name = DateTime.Now.ToString("yyyyMMdd-HHmmss") + Path.GetExtension(source).ToLowerInvariant();
            var dest = Path.Combine(dir, name);
            var i = 1;
            while (File.Exists(dest))
                dest = Path.Combine(dir, DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-" + i++ + Path.GetExtension(source));

            File.Copy(source, dest, false);
            try
            {
                using var img = Image.FromFile(dest);
                WriteThumb(img, Path.Combine(dir, Path.GetFileNameWithoutExtension(dest) + ".thumb.jpg"));
            }
            catch { }

            return $"shots/{gameId}/{Path.GetFileName(dest)}";
        }
        catch
        {
            return null;
        }
    }

    private static void WriteThumb(Image source, string path)
    {
        try
        {
            var ratio = Math.Min(1.0, ThumbWidth / (double)source.Width);
            var w = Math.Max(1, (int)(source.Width * ratio));
            var h = Math.Max(1, (int)(source.Height * ratio));

            using var thumb = new Bitmap(w, h);
            using (var g = Graphics.FromImage(thumb))
            {
                g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                g.DrawImage(source, 0, 0, w, h);
            }

            var codec = ImageCodecInfo.GetImageEncoders().First(c => c.FormatID == ImageFormat.Jpeg.Guid);
            var parameters = new EncoderParameters(1);
            parameters.Param[0] = new EncoderParameter(Encoder.Quality, 78L);
            thumb.Save(path, codec, parameters);
        }
        catch { }
    }
}
