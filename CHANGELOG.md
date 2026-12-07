# Changelog

## 1.5.0
- **Screenshots** — press the hotkey while a game is running and ORBIT grabs the screen,
  saves a full-size PNG plus a thumbnail and files it under the game.
- **Gallery on the game page** — thumbnail strip, lightbox with ← / →, delete, "use as cover",
  open the folder, or import existing images.
- **Hotkey that actually registers** — F12 is often taken (Steam uses it), so ORBIT tries
  F12 → Ctrl+F12 → Alt+F12 → Print Screen and reports which one it got. The key is selectable in Settings.
- `--shot-test` CLI helper to verify screen capture.

## 1.4.1
- **"Continue" banner** on the library — the last played (or running) game gets a wide hero card
  with cover art, playtime and a Play button.
- **Three more accents**: Mint, Sunset, Violet (seven presets + custom colour).
- Library screenshot/GIF refreshed.

## 1.4.0
- **Five themes**: Midnight, AMOLED, Graphite, Ocean, Terminal — with a live switch in Settings.
- **Custom accent colour** (any hex) on top of the four presets.
- **Custom wallpaper** — pick an image, it sits dimmed behind the interface.
- **Shape controls** — corner radius and grid density (compact / cozy / roomy).
- **Less motion** and **hide playtime badges** toggles.
- **Fixed:** an empty accent-coloured button in the sidebar — the update chip ignored `hidden`
  because `display:flex` overrode it. `[hidden]` now always wins.
- Modal, top bar, rail and toasts now follow the theme instead of hard-coded colours.

## 1.3.0
- **Stats page** — total playtime, last 7 days chart, most played games; sessions are stored per launch.
- **List view** — compact rows with cover, tags, playtime and a play button (toggle in the library header).
- **Run as administrator** per game, for titles that need elevation.
- **Clearer sidebar** — the GitHub button is labelled instead of a lone icon.
- Tray tooltip/menu labels are localized.

## 1.2.0
- **Tray mode** — closing the window hides ORBIT to the system tray, so playtime keeps counting;
  tray menu has *Open* / *Exit*. Can be turned off in Settings.
- **Portable build** — release now ships a self-contained build that runs without installing .NET.
- Own .ico for the tray, status line shows the running game.
- Settings: tray toggle, layout cleanup.

## 1.1.0
- Import from **Steam**, **Epic Games**, **GOG** and plain folders.
- **Automatic artwork** from Steam's CDN by game name (cover, hero, logo).
- English and Russian UI with system-language detection.
- First-run onboarding, update check against GitHub Releases.
- Portable data mode via `portable.txt`, MIT license, CI and release workflows.

## 1.0.0
- Initial local build: library grid, manual `.exe` adding, icons, playtime, favorites, tags, search, four accents.
