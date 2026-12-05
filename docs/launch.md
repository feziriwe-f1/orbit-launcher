# Launch kit

Ready-to-post texts for ORBIT. Adjust the personal bits, don't spam the same message everywhere
in the same hour, and answer comments — that's what actually moves stars.

**Repo:** https://github.com/feziriwe-f1/orbit-launcher
**Release:** https://github.com/feziriwe-f1/orbit-launcher/releases/latest

Before posting:

- [ ] Release is public and both zips download
- [ ] README opens with the GIF, not a wall of text
- [ ] `docs/screenshots/*` are up to date
- [ ] The app runs from a clean unzip on a machine without .NET (portable build)
- [ ] You have 30 free minutes to reply to comments

---

## Reddit — r/software

**Title:** ORBIT — a small open-source launcher that just collects your games (Steam, Epic, GOG, any folder)

I got tired of launching games from five different places, so I built a launcher that doesn't
want an account, a store or your data.

You point it at `Pudge.exe`, it pulls the name, icon and — if Steam has ever heard of that game —
the cover art, hero banner and logo from Steam's public CDN. Playtime is tracked automatically.
Everything lives in a readable `library.json` you can back up or move between PCs.

- Imports from Steam, Epic Games, GOG or any folder
- Finds artwork by name, no API key, works for non-Steam games
- Playtime, favorites, tags, search, RU/EN
- Tray mode so playtime keeps counting after you close the window
- ~2.6 MB framework build, or a portable one with the runtime included
- MIT, C# + WebView2, no telemetry

https://github.com/feziriwe-f1/orbit-launcher

Feedback is welcome, especially on the importer heuristics for Epic/GOG.

---

## Reddit — r/opensource

**Title:** ORBIT — MIT-licensed game launcher for Windows (C# + WebView2), looking for contributors

Small, readable codebase: the UI is plain HTML/CSS/JS in `wwwroot`, the native shell is one
bridge file. Importers are ~200 lines each, so adding Battle.net or itch.io is a nice first PR.

What's inside: Steam/Epic/GOG/folder importers, Steam CDN artwork lookup, playtime tracking,
tray mode, RU/EN, four accent themes, CI with a real smoke test of process tracking.

https://github.com/feziriwe-f1/orbit-launcher

---

## Show HN

**Title:** Show HN: ORBIT – an open-source game launcher that collects your existing games

I built a Windows launcher that doesn't sell anything. It scans Steam, Epic and GOG libraries
(or any folder), pulls cover art from Steam's CDN by game name, and tracks playtime.

The interesting bits:
- Steam import reads `libraryfolders.vdf` + `appmanifest_*.acf`, and artwork comes from
  `appcache/librarycache`, so no network is needed for Steam games.
- For everything else there's a name search against `steamcommunity.com/actions/SearchApps`
  and a few CDN paths — no API key, fails silently when offline.
- The UI is HTML in WebView2; the native shell only launches processes, handles dialogs and icons.
- Playtime is tracked by process handle + `Exited`, with a polling fallback for elevated games.

MIT, C#/.NET 11, ~2.6 MB framework build. Happy to answer questions about the WebView2 bridge
or the importers.

https://github.com/feziriwe-f1/orbit-launcher

---

## Product Hunt

**Tagline:** All your games in one library — no account, no store.

**Description:**

ORBIT is a small open-source launcher for Windows. It gathers games you already own — Steam,
Epic, GOG or a random folder on your drive — into one poster grid, finds cover art for them,
and tracks how long you play. No account, no telemetry, no storefront. Your library is a JSON
file you can move anywhere. Free and MIT-licensed.

**First comment:** Happy to answer anything — the fun part was making landscape Steam capsules
look good in a 2:3 poster grid without cropping them to death.

---

## X / Telegram

ORBIT — лаунчер, который просто собирает твои игры.

Steam, Epic, GOG и любая папка → одна библиотека. Обложки подтягиваются сами, время в игре
считается, аккаунт не нужен. Открытый код, MIT.

https://github.com/feziriwe-f1/orbit-launcher

---

## Что реально влияет на звёзды

1. **Первый экран репозитория.** GIF + одна фраза «что это» + кнопка Download. Уже сделано.
2. **Скорость ответа.** Первые 2–3 часа после поста решают: отвечай на каждый вопрос.
3. **Один канал за раз.** r/software → через день r/opensource → Show HN. Не постить везде
   в одну минуту: выглядит как спам и модераторы это видят.
4. **Issue-трекер как витрина.** Закрытые issues с понятными фиксами показывают, что проект живой.
5. **Релизы по расписанию.** Даже мелкий 1.2.1 через две недели возвращает людей на страницу.
