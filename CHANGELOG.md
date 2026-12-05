# Changelog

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
