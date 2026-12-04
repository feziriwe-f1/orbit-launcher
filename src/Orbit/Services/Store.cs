using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Orbit.Services;

public sealed class Store
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        WriteIndented = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public string Root { get; }
    public string CoversDir { get; }
    public string IconsDir { get; }
    public string FilePath { get; }
    public Library Data { get; private set; } = new();

    private Store(string root)
    {
        Root = root;
        CoversDir = Path.Combine(root, "covers");
        IconsDir = Path.Combine(root, "icons");
        FilePath = Path.Combine(root, "library.json");
        Directory.CreateDirectory(Root);
        Directory.CreateDirectory(CoversDir);
        Directory.CreateDirectory(IconsDir);
    }

    public static Store Load(string? overrideRoot = null)
    {
        var root = overrideRoot;
        if (root == null)
        {
            var portable = Path.Combine(AppContext.BaseDirectory, "portable.txt");
            root = File.Exists(portable)
                ? Path.Combine(AppContext.BaseDirectory, "data")
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Orbit");
        }
        var store = new Store(root);
        store.Read();
        return store;
    }

    private void Read()
    {
        try
        {
            if (!File.Exists(FilePath)) return;
            var json = File.ReadAllText(FilePath);
            var lib = JsonSerializer.Deserialize<Library>(json, Options);
            if (lib != null)
            {
                lib.Games ??= new List<GameItem>();
                lib.Settings ??= new Settings();
                Data = lib;
            }
        }
        catch
        {
            // corrupted library: keep a backup so nothing is silently lost
            try { File.Copy(FilePath, FilePath + ".broken", true); } catch { }
        }
    }

    public void Save()
    {
        try
        {
            var json = JsonSerializer.Serialize(Data, Options);
            var tmp = FilePath + ".tmp";
            File.WriteAllText(tmp, json);
            File.Move(tmp, FilePath, true);
        }
        catch { }
    }

    public string NewId() => Guid.NewGuid().ToString("n")[..12];
}
