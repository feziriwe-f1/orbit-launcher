<div align="center">

<img src="docs/screenshots/demo.gif" alt="ORBIT — library, game page, import dialog, settings" width="900">

# ORBIT

**A fast, good-looking game launcher for Windows.**
All your games — from Steam, Epic, GOG or a random folder — in one library. No accounts, no telemetry, no store.

[![Release](https://img.shields.io/github/v/release/feziriwe-f1/orbit-launcher?style=flat-square&color=C9F94F&label=release)](https://github.com/feziriwe-f1/orbit-launcher/releases)
[![License](https://img.shields.io/badge/license-MIT-white?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?style=flat-square)](#requirements)
[![Built with](https://img.shields.io/badge/built%20with-.NET%20%2B%20WebView2-512BD4?style=flat-square)](#build-from-source)

</div>

## Why

Most launchers want an account and a storefront. ORBIT just wants a list of `.exe` files.

Point it at a game, and it pulls the name, the icon, and — if Steam has ever heard of that game — the cover art,
the hero banner and the logo. It then tracks how long you actually play and keeps everything in a plain JSON file
you can read, back up or move to another PC.

## Features

- **One library for everything.** Steam, Epic Games, GOG and plain folders — imported in a couple of clicks.
- **Automatic artwork.** Cover, wide header, hero and logo are pulled from Steam's public CDN by name. No API key required.
- **Playtime tracking.** A session starts when the process starts and stops when it exits. Per-game totals, last played, launch count.
- **Poster grid that doesn't look broken.** Portrait art, landscape Steam capsules and games with no art at all each get a designed frame.
- **Favorites, tags, search, sorting.** `Ctrl K` to search, `Enter` to play, `Esc` to go back.
- **Grid or list.** Poster grid for browsing, compact rows when you just want to hit Play.
- **Stats page.** Total playtime, last-7-days activity chart and your most played games.
- **Run as administrator** per game (checkbox in the edit dialog) for titles that need elevation.
- **Themes and full customization.** Five themes (Midnight, AMOLED, Graphite, Ocean, Terminal), seven accents
  plus any custom colour, your own wallpaper, corner radius and grid density.
- **"Continue" banner.** The library opens with the game you played last — cover art, playtime, one click to play.
- **Game screenshots.** A hotkey grabs the screen while you play; each game gets a gallery with a lightbox,
  delete, and "use as cover". F12 is often taken by Steam, so ORBIT falls back to Ctrl+F12 / Alt+F12 / Print Screen.
- **English and Russian**, follows the system language by default.
- **Portable mode.** Drop a `portable.txt` next to `Orbit.exe` and the whole library lives in `./data`.
- **Update check** against GitHub Releases, no auto-download.
- **Own window chrome**, remembers size and position, minimizes when your game starts.

<div align="center">
<img src="docs/screenshots/game.png" width="440" alt="Game page">
<img src="docs/screenshots/import.png" width="440" alt="Import dialog">
<img src="docs/screenshots/stats.png" width="440" alt="Stats">
<img src="docs/screenshots/list.png" width="440" alt="List view">
</div>

## Themes and customization

Settings → everything is live, no restart:

| | |
|---|---|
| **Themes** | Midnight · AMOLED (true black) · Graphite · Ocean · Terminal |
| **Accent** | Lime, Magma, Cyber, Bloom, Mint, Sunset, Violet, or any colour you pick |
| **Background** | any image from your drive, dimmed behind the UI |
| **Shape** | corner radius 0–20, three grid densities |
| **Extras** | disable animations, hide playtime badges, UI language, tray behaviour |

<div align="center">
<img src="docs/screenshots/theme-ocean.png" width="440" alt="Ocean theme">
<img src="docs/screenshots/theme-amoled.png" width="440" alt="AMOLED theme">
</div>

## Install

Grab one of the two builds from [Releases](https://github.com/feziriwe-f1/orbit-launcher/releases), unpack anywhere — no installer, no admin rights — and run `Orbit.exe`.

| Build | Size | Needs |
|---|---|---|
| `orbit-launcher-vX.Y.Z-win-x64.zip` | ~1 MB | [.NET 11 Desktop Runtime](https://dotnet.microsoft.com/download) |
| `orbit-launcher-vX.Y.Z-win-x64-portable.zip` | ~70 MB | nothing, runtime included |

**Requirements:** Windows 10 or 11 x64, and the WebView2 Runtime — present on Windows 11 and most Windows 10 machines.
If the window stays black, install the [Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).

## Importing games

**Import games** in the sidebar opens a source picker:

| Source | What it reads |
|---|---|
| Steam | `libraryfolders.vdf` + `appmanifest_*.acf`, plus artwork from `appcache/librarycache` |
| Epic Games | launcher manifests in `%ProgramData%\Epic\EpicGamesLauncher\Data\Manifests` |
| GOG | `HKLM\SOFTWARE\WOW6432Node\GOG.com\Games` registry entries |
| Folder | scans a folder you pick (up to 3 levels deep) for game executables |

Anything imported without artwork gets it fetched from Steam by name in the background. You can also
override the cover by hand in **Edit → Choose image**.

Manual adding: **Add game** → select one or more `.exe` files. Name and icon come from the file itself.

## Where the data lives

```
%APPDATA%\Orbit\
  library.json      # games, settings, playtime
  covers\           # cover / hero / logo images
  icons\            # extracted .exe icons
  app.log           # navigation and error log
```

Portable: create an empty `portable.txt` next to `Orbit.exe` and the same structure appears in `.\data\`.

## Build from source

```bash
git clone https://github.com/feziriwe-f1/orbit-launcher
cd orbit-launcher
dotnet build src/Orbit/Orbit.csproj
dotnet publish src/Orbit/Orbit.csproj -c Release -r win-x64 --self-contained false -o dist
```

You need the **.NET 11 SDK**. The UI is plain HTML/CSS/JS in `src/Orbit/wwwroot` and runs in WebView2;
the native shell (`MainWindow.xaml.cs`) is a thin bridge: launch processes, file dialogs, icons, library storage.

### Handy flags

```bash
Orbit.exe --scan          # scan Steam, write a report to %APPDATA%\Orbit\scan-report.txt
Orbit.exe --sources       # what every importer finds on this machine
Orbit.exe --import-all    # import every Steam game found
Orbit.exe --selftest      # verify process launch + playtime tracking
ORBIT_CAPTURE=shot.png Orbit.exe            # screenshot the UI after load
ORBIT_ROUTE=game=<id> Orbit.exe             # open a specific screen (game=<id>|import|settings|welcome)
```

The interface also runs in a normal browser for design work:

```bash
python tools/dev-server.py            # serves the UI + your real library on :8124
```

Open `http://127.0.0.1:8124/index.html?demo=1&data=/data` (your library), `?demo=1` (demo data)
or `?demo=empty`. Screenshots for this README are made with `python tools/capture-shots.py`.

## Keyboard

| Key | Action |
|---|---|
| `Ctrl K` or `/` | focus search |
| `Enter` | play the selected game |
| `Esc` | close dialog / go back |
| screenshot key | capture the screen into the running game's gallery (Settings → hotkey) |
| double click a card | play |

## Contributing

Issues and pull requests are welcome. The project is small on purpose:

- `Services/` — storage, importers, Steam art, process tracking, update check
- `wwwroot/` — everything visual, no framework, no build step
- `MainWindow.xaml.cs` — the JS ↔ C# bridge (message per command, full state snapshot back)

If ORBIT is useful to you, a ⭐ on the repo helps other people find it.

## License

MIT — see [LICENSE](LICENSE).

---

<details>
<summary>Русский</summary>

**ORBIT** — лаунчер для своих игр под Windows. Собирает игры из Steam, Epic Games, GOG и обычных папок,
сам подтягивает обложки и логотипы, считает время в игре. Без аккаунтов и телеметрии.

Установка: скачай zip из [Releases](https://github.com/feziriwe-f1/orbit-launcher/releases), распакуй, запусти `Orbit.exe`.
Нужен .NET 11 Desktop Runtime и WebView2 (на Windows 11 уже есть).

Данные лежат в `%APPDATA%\Orbit` — обычный `library.json` и папка с картинками.
Портативный режим: пустой файл `portable.txt` рядом с `Orbit.exe`.

</details>
