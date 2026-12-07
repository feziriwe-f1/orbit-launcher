/* ============================================================
   ORBIT launcher — UI
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- icons ---------- */
const ICON = {
  grid: '<svg class="i" viewBox="0 0 24 24"><rect x="3.4" y="3.4" width="7.2" height="7.2" rx="1.8"/><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="1.8"/><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="1.8"/><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="1.8"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24"><path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></svg>',
  clock: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l2.8 1.8"/></svg>',
  play: '<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M8 5.4v13.2L19 12z"/></svg>',
  folder: '<svg class="i" viewBox="0 0 24 24"><path d="M3.5 7.5A1.6 1.6 0 0 1 5.1 6h4l1.8 2h8A1.6 1.6 0 0 1 20.5 9.6v7.3a1.6 1.6 0 0 1-1.6 1.6H5.1a1.6 1.6 0 0 1-1.6-1.6z"/></svg>',
  pencil: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/></svg>',
  trash: '<svg class="i" viewBox="0 0 24 24"><path d="M4.8 6.5h14.4M9.4 6.5V4.8h5.2v1.7M6.6 6.5 7.4 20h9.2l.8-13.5"/></svg>',
  chevronLeft: '<svg class="i" viewBox="0 0 24 24"><path d="m14.5 5.5-7 6.5 7 6.5"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  download: '<svg class="i" viewBox="0 0 24 24"><path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M4.5 17.5v1.6c0 .7.5 1.4 1.3 1.4h12.4c.8 0 1.3-.7 1.3-1.4v-1.6"/></svg>',
  logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="13.2" ry="7.4" transform="rotate(-28 16 16)" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="16" cy="16" r="4.6" fill="currentColor"/><circle cx="26.4" cy="10.6" r="1.9" fill="currentColor"/></svg>',
  camera: '<svg class="i" viewBox="0 0 24 24"><path d="M4.2 8.6h2.5l1.3-2.1h8l1.3 2.1h2.5c.8 0 1.4.6 1.4 1.4v7.2c0 .8-.6 1.4-1.4 1.4H4.2c-.8 0-1.4-.6-1.4-1.4V10c0-.8.6-1.4 1.4-1.4z"/><circle cx="12" cy="13.6" r="3.1"/></svg>',
  chart: '<svg class="i" viewBox="0 0 24 24"><path d="M4 19.5h16"/><rect x="5.5" y="11" width="3.2" height="8.5" rx="1"/><rect x="10.4" y="6.5" width="3.2" height="13" rx="1"/><rect x="15.3" y="9" width="3.2" height="10.5" rx="1"/></svg>',
  list: '<svg class="i" viewBox="0 0 24 24"><path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.6" cy="6.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
  github: '<svg viewBox="0 0 24 24" class="i" style="fill:currentColor;stroke:none"><path d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.3-3.3-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7 1 .7 2v3c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2z"/></svg>'
};

/* ============================================================
   i18n
   ============================================================ */
const I18N = {
  ru: {
    'brand.sub': 'game launcher',
    'nav.library': 'Библиотека',
    'nav.all': 'Все игры',
    'nav.favorites': 'Избранное',
    'nav.recent': 'Недавние',
    'nav.playing': 'В игре',
    'nav.stats': 'Статистика',
    'sort.recent': 'Недавние',
    'sort.alpha': 'По алфавиту',
    'sort.playtime': 'По времени в игре',
    'sort.added': 'По дате добавления',
    'search.placeholder': 'Поиск по библиотеке',
    'act.add': 'Добавить игру',
    'act.import': 'Импорт игр',
    'act.settings': 'Настройки',
    'lib.all': 'Все игры',
    'lib.favorites': 'Избранное',
    'lib.recent': 'Недавние',
    'lib.playing': 'В игре',
    'empty.title': 'Библиотека пуста',
    'empty.text': 'Добавь свою первую игру — выбери .exe файл на диске. ORBIT вытащит иконку, подтянет обложку и посчитает время в игре.',
    'empty.add': 'Добавить игру',
    'empty.find': 'Найти мои игры',
    'empty.filtered.title': 'Ничего не найдено',
    'empty.filtered.text': 'Попробуй изменить фильтр или запрос.',
    'card.never': 'не запускалась',
    'card.last': 'запуск {when}',
    'card.running': 'идёт сессия',
    'feat.continue': 'Продолжить',
    'shot.title': 'Скриншоты',
    'shot.take': 'Скриншот',
    'shot.import': 'Добавить',
    'shot.folder': 'Папка',
    'shot.empty': 'Скриншотов пока нет — нажми F12 в игре или добавь файлы.',
    'shot.hint': 'F12 во время игры',
    'shot.cover': 'Обложкой',
    'shot.delete': 'Удалить',
    'shot.noGame': 'Сначала запусти игру',
    'shot.saved': 'Скриншот сохранён',
    'shot.failed': 'Не получилось сохранить скриншот',
    'shot.deleted': 'Скриншот удалён',
    'shot.coverSet': 'Обложка обновлена',
    'settings.shotHotkey': 'Скриншоты по горячей клавише',
    'settings.shotKey': 'Клавиша скриншота',
    'hotkey.active': 'Работает',
    'hotkey.busy': 'Занята другой программой — сейчас {key}',
    'hotkey.none': 'Не удалось зарегистрировать',
    'hotkey.off': 'Выключено',
    'settings.shotHotkeySub': 'Глобальная клавиша, работает поверх игры',
    'feat.never': 'новая игра в библиотеке',
    'tile.add': 'Добавить игру',
    'tile.addHint': 'exe-файл на диске',
    'detail.back': 'Назад',
    'detail.play': 'Играть',
    'detail.open': 'Открыть',
    'detail.favorite': 'В избранное',
    'detail.folder': 'Открыть папку',
    'detail.edit': 'Изменить',
    'detail.remove': 'Удалить из библиотеки',
    'detail.about': 'Об игре',
    'detail.aboutDefault': 'Своя игра в твоей библиотеке. ORBIT считает время сессий, пока игра запущена.',
    'detail.location': 'Расположение',
    'detail.args': 'Аргументы запуска',
    'detail.stats': 'Статистика',
    'detail.more': 'Ещё в библиотеке',
    'stat.total': 'Всего в игре',
    'stat.last': 'Последний запуск',
    'stat.launches': 'Запусков',
    'stat.added': 'Добавлена',
    'stat.source': 'Источник',
    'play.none': 'нет сессий',
    'play.inGame': '{time} в игре',
    'play.lessMinute': 'меньше минуты',
    'units.h': 'ч',
    'units.m': 'мин',
    'when.never': 'ещё не запускалась',
    'when.now': 'только что',
    'when.minAgo': '{n} мин назад',
    'when.today': 'сегодня, {time}',
    'when.yesterday': 'вчера, {time}',
    'when.daysAgo': '{n} дн. назад',
    'toast.added': 'Игра добавлена',
    'toast.addedMany': 'Добавлено игр: {n}',
    'toast.exists': 'Эти игры уже в библиотеке',
    'toast.empty': 'Нечего добавлять',
    'toast.removed': 'Игра удалена из библиотеки',
    'toast.saved': 'Сохранено',
    'toast.cover': 'Обложка обновлена',
    'toast.artFound': 'Обложки подтянулись',
    'toast.noArt': 'Обложка не нашлась — попробуй другое название',
    'toast.searching': 'Ищу обложку в Steam…',
    'toast.loading': 'Игра ещё загружается',
    'toast.session': '{name}: сессия {min} мин',
    'toast.updateNone': 'Не удалось проверить обновления',
    'toast.updateFound': 'Доступно обновление v{n}',
    'toast.updateLatest': 'У тебя последняя версия',
    'toast.error': 'Ошибка: {msg}',
    'import.title': 'Импорт игр',
    'import.sub': 'Найди игры, которые уже установлены на этом ПК',
    'import.steam': 'Steam',
    'import.epic': 'Epic Games',
    'import.gog': 'GOG',
    'import.folder': 'Папка…',
    'import.scanning': 'Сканирую…',
    'import.found': 'Найдено игр: {n}',
    'import.none': 'Здесь ничего не нашлось. Попробуй другой источник.',
    'import.selectAll': 'Выбрать все',
    'import.clear': 'Снять все',
    'import.already': 'уже добавлена',
    'import.cancel': 'Отмена',
    'import.add': 'Добавить',
    'import.hint': 'Обложки подтянутся автоматически',
    'import.cancelled': 'Сканирование отменено',
    'edit.title': 'Настроить игру',
    'edit.name': 'Название',
    'edit.args': 'Аргументы запуска',
    'edit.tags': 'Теги (через запятую)',
    'edit.file': 'Файл игры',
    'edit.cover': 'Обложка',
    'edit.pick': 'Выбрать картинку',
    'edit.find': 'Найти в Steam',
    'edit.reset': 'Сбросить',
    'edit.coverHint': 'PNG или JPG, лучше вертикальная 2:3',
    'edit.delete': 'Удалить',
    'edit.cancel': 'Отмена',
    'edit.save': 'Сохранить',
    'edit.confirmTitle': 'Удалить игру?',
    'edit.confirmText': 'Игра исчезнет из библиотеки ORBIT. Файлы на диске останутся на месте.',
    'edit.confirmSub': 'Статистика запусков и время в игре тоже удалятся.',
    'edit.confirm': 'Удалить',
    'stats.title': 'Статистика',
    'stats.totalTime': 'Всего в играх',
    'stats.games': 'Игр в библиотеке',
    'stats.launches': 'Запусков',
    'stats.week': 'За 7 дней',
    'stats.top': 'Топ по времени',
    'stats.activity': 'Активность за неделю',
    'stats.empty': 'Пока нет данных — запусти любую игру, и здесь появится статистика.',
    'stats.none': 'нет',
    'view.grid': 'Сетка',
    'view.list': 'Список',
    'edit.admin': 'Запускать от администратора',
    'edit.adminSub': 'UAC будет спрашивать при каждом запуске',
    'rail.star': 'Звезда на GitHub',
    'settings.title': 'Настройки',
    'settings.accent': 'Акцент',
    'settings.theme': 'Тема',
    'settings.background': 'Фон окна',
    'settings.bgPick': 'Выбрать картинку',
    'settings.bgClear': 'Убрать',
    'settings.shape': 'Форма и плотность',
    'settings.radius': 'Скругление',
    'settings.density': 'Плотность',
    'density.compact': 'Плотно',
    'density.cozy': 'Обычно',
    'density.roomy': 'Просторно',
    'settings.motion': 'Анимации интерфейса',
    'settings.motionSub': 'Выключи, если хочется тише и быстрее',
    'settings.badges': 'Время в игре на постерах',
    'settings.badgesSub': 'Маленький значок в углу карточки',
    'settings.custom': 'Свой цвет',
    'theme.midnight': 'Midnight',
    'theme.amoled': 'AMOLED',
    'theme.graphite': 'Graphite',
    'theme.ocean': 'Ocean',
    'theme.terminal': 'Terminal',
    'settings.behavior': 'Поведение',
    'settings.minimize': 'Сворачивать при запуске игры',
    'settings.minimizeSub': 'ORBIT уйдёт в панель задач, как только игра стартует',
    'settings.language': 'Язык',
    'settings.tray': 'Сворачивать в трей при закрытии',
    'settings.traySub': 'ORBIT продолжит считать время в игре, пока висит в трее',
    'tray.open': 'Открыть ORBIT',
    'tray.exit': 'Выход',
    'lang.auto': 'Системный',
    'lang.ru': 'Русский',
    'lang.en': 'English',
    'settings.updates': 'Обновления',
    'settings.check': 'Проверять обновления',
    'settings.checkNow': 'Проверить сейчас',
    'settings.data': 'Данные',
    'settings.dataHint': 'Библиотека, обложки и иконки:',
    'settings.openData': 'Открыть папку данных',
    'settings.hotkeys': 'Горячие клавиши',
    'settings.hkSearch': 'поиск',
    'settings.hkPlay': 'запустить игру',
    'settings.hkBack': 'назад / закрыть',
    'settings.about': 'О проекте',
    'settings.version': 'Версия',
    'settings.github': 'GitHub',
    'settings.done': 'Готово',
    'update.available': 'Доступно v{n}',
    'update.download': 'Скачать',
    'welcome.title': 'Все твои игры — в одном месте',
    'welcome.text': 'ORBIT собирает игры с диска и из других лаунчеров, сам подтягивает обложки и считает время в игре.',
    'welcome.find': 'Найти мои игры',
    'welcome.manual': 'Добавить .exe вручную',
    'welcome.skip': 'Позже',
    'github.star': 'Поставить звезду на GitHub',
    'source.steam': 'Steam',
    'source.epic': 'Epic',
    'source.gog': 'GOG',
    'source.folder': 'папка',
    'source.manual': 'вручную'
  },
  en: {
    'brand.sub': 'game launcher',
    'nav.library': 'Library',
    'nav.all': 'All games',
    'nav.favorites': 'Favorites',
    'nav.recent': 'Recent',
    'nav.playing': 'Running',
    'nav.stats': 'Stats',
    'sort.recent': 'Recent',
    'sort.alpha': 'A–Z',
    'sort.playtime': 'Most played',
    'sort.added': 'Recently added',
    'search.placeholder': 'Search your library',
    'act.add': 'Add game',
    'act.import': 'Import games',
    'act.settings': 'Settings',
    'lib.all': 'All games',
    'lib.favorites': 'Favorites',
    'lib.recent': 'Recent',
    'lib.playing': 'Running',
    'empty.title': 'Your library is empty',
    'empty.text': 'Add your first game — pick an .exe on your drive. ORBIT pulls the icon, finds cover art and tracks your playtime.',
    'empty.add': 'Add a game',
    'empty.find': 'Find my games',
    'empty.filtered.title': 'Nothing found',
    'empty.filtered.text': 'Try another filter or search query.',
    'card.never': 'never played',
    'card.last': 'played {when}',
    'card.running': 'session running',
    'feat.continue': 'Continue playing',
    'shot.title': 'Screenshots',
    'shot.take': 'Capture',
    'shot.import': 'Add',
    'shot.folder': 'Folder',
    'shot.empty': 'No screenshots yet — press F12 in game or add files.',
    'shot.hint': 'F12 while playing',
    'shot.cover': 'Use as cover',
    'shot.delete': 'Delete',
    'shot.noGame': 'Start a game first',
    'shot.saved': 'Screenshot saved',
    'shot.failed': 'Could not save the screenshot',
    'shot.deleted': 'Screenshot deleted',
    'shot.coverSet': 'Cover updated',
    'settings.shotHotkey': 'Screenshot hotkey',
    'settings.shotKey': 'Screenshot key',
    'hotkey.active': 'Active',
    'hotkey.busy': 'Taken by another app — using {key}',
    'hotkey.none': 'Could not register',
    'hotkey.off': 'Off',
    'settings.shotHotkeySub': 'Global hotkey, works over the game',
    'feat.never': 'new in your library',
    'tile.add': 'Add game',
    'tile.addHint': 'an .exe on your drive',
    'detail.back': 'Back',
    'detail.play': 'Play',
    'detail.open': 'Open',
    'detail.favorite': 'Favorite',
    'detail.folder': 'Open folder',
    'detail.edit': 'Edit',
    'detail.remove': 'Remove from library',
    'detail.about': 'About',
    'detail.aboutDefault': 'A game in your ORBIT library. Playtime is tracked automatically while it runs.',
    'detail.location': 'Location',
    'detail.args': 'Launch arguments',
    'detail.stats': 'Stats',
    'detail.more': 'More in your library',
    'stat.total': 'Total playtime',
    'stat.last': 'Last played',
    'stat.launches': 'Launches',
    'stat.added': 'Added',
    'stat.source': 'Source',
    'play.none': 'no sessions',
    'play.inGame': '{time} played',
    'play.lessMinute': 'under a minute',
    'units.h': 'h',
    'units.m': 'min',
    'when.never': 'never played',
    'when.now': 'just now',
    'when.minAgo': '{n} min ago',
    'when.today': 'today, {time}',
    'when.yesterday': 'yesterday, {time}',
    'when.daysAgo': '{n} days ago',
    'toast.added': 'Game added',
    'toast.addedMany': 'Added {n} games',
    'toast.exists': 'Already in your library',
    'toast.empty': 'Nothing to add',
    'toast.removed': 'Removed from your library',
    'toast.saved': 'Saved',
    'toast.cover': 'Cover updated',
    'toast.artFound': 'Artwork added',
    'toast.noArt': 'No artwork found — try another name',
    'toast.searching': 'Looking for artwork on Steam…',
    'toast.loading': 'The game is still starting',
    'toast.session': '{name}: {min} min session',
    'toast.updateNone': 'Update check failed',
    'toast.updateFound': 'Update v{n} is available',
    'toast.updateLatest': 'You are up to date',
    'toast.error': 'Error: {msg}',
    'import.title': 'Import games',
    'import.sub': 'Find games that are already installed on this PC',
    'import.steam': 'Steam',
    'import.epic': 'Epic Games',
    'import.gog': 'GOG',
    'import.folder': 'Folder…',
    'import.scanning': 'Scanning…',
    'import.found': 'Games found: {n}',
    'import.none': 'Nothing here. Try another source.',
    'import.selectAll': 'Select all',
    'import.clear': 'Clear',
    'import.already': 'already added',
    'import.cancel': 'Cancel',
    'import.add': 'Add',
    'import.hint': 'Cover art is fetched automatically',
    'import.cancelled': 'Scan cancelled',
    'edit.title': 'Game settings',
    'edit.name': 'Name',
    'edit.args': 'Launch arguments',
    'edit.tags': 'Tags (comma separated)',
    'edit.file': 'Game file',
    'edit.cover': 'Cover',
    'edit.pick': 'Choose image',
    'edit.find': 'Find on Steam',
    'edit.reset': 'Reset',
    'edit.coverHint': 'PNG or JPG, portrait 2:3 works best',
    'edit.delete': 'Remove',
    'edit.cancel': 'Cancel',
    'edit.save': 'Save',
    'edit.confirmTitle': 'Remove game?',
    'edit.confirmText': 'The game disappears from your ORBIT library. Files on disk stay untouched.',
    'edit.confirmSub': 'Playtime and launch stats will be removed as well.',
    'edit.confirm': 'Remove',
    'stats.title': 'Stats',
    'stats.totalTime': 'Total playtime',
    'stats.games': 'Games in library',
    'stats.launches': 'Launches',
    'stats.week': 'Last 7 days',
    'stats.top': 'Most played',
    'stats.activity': 'Last 7 days',
    'stats.empty': 'No data yet — play something and stats will show up here.',
    'stats.none': 'none',
    'view.grid': 'Grid',
    'view.list': 'List',
    'edit.admin': 'Run as administrator',
    'edit.adminSub': 'Windows will ask for permission on every launch',
    'rail.star': 'Star on GitHub',
    'settings.title': 'Settings',
    'settings.accent': 'Accent',
    'settings.theme': 'Theme',
    'settings.background': 'Window background',
    'settings.bgPick': 'Choose image',
    'settings.bgClear': 'Remove',
    'settings.shape': 'Shape and density',
    'settings.radius': 'Corner radius',
    'settings.density': 'Density',
    'density.compact': 'Compact',
    'density.cozy': 'Cozy',
    'density.roomy': 'Roomy',
    'settings.motion': 'Interface animations',
    'settings.motionSub': 'Turn off for a quieter, snappier feel',
    'settings.badges': 'Playtime on posters',
    'settings.badgesSub': 'Small badge in the card corner',
    'settings.custom': 'Custom',
    'theme.midnight': 'Midnight',
    'theme.amoled': 'AMOLED',
    'theme.graphite': 'Graphite',
    'theme.ocean': 'Ocean',
    'theme.terminal': 'Terminal',
    'settings.behavior': 'Behavior',
    'settings.minimize': 'Minimize when a game starts',
    'settings.minimizeSub': 'ORBIT drops to the taskbar as soon as the game launches',
    'settings.language': 'Language',
    'settings.tray': 'Keep running in the tray when closed',
    'settings.traySub': 'ORBIT keeps tracking playtime while it sits in the tray',
    'tray.open': 'Open ORBIT',
    'tray.exit': 'Exit',
    'lang.auto': 'System',
    'lang.ru': 'Русский',
    'lang.en': 'English',
    'settings.updates': 'Updates',
    'settings.check': 'Check for updates',
    'settings.checkNow': 'Check now',
    'settings.data': 'Data',
    'settings.dataHint': 'Library, covers and icons live here:',
    'settings.openData': 'Open data folder',
    'settings.hotkeys': 'Shortcuts',
    'settings.hkSearch': 'search',
    'settings.hkPlay': 'play',
    'settings.hkBack': 'back / close',
    'settings.about': 'About',
    'settings.version': 'Version',
    'settings.github': 'GitHub',
    'settings.done': 'Done',
    'update.available': 'v{n} available',
    'update.download': 'Download',
    'welcome.title': 'All your games in one place',
    'welcome.text': 'ORBIT gathers games from your drive and other launchers, finds cover art and tracks playtime.',
    'welcome.find': 'Find my games',
    'welcome.manual': 'Add an .exe manually',
    'welcome.skip': 'Later',
    'github.star': 'Star on GitHub',
    'source.steam': 'Steam',
    'source.epic': 'Epic',
    'source.gog': 'GOG',
    'source.folder': 'folder',
    'source.manual': 'manual'
  }
};

let LANG = 'ru';
const t = (key, vars) => {
  let str = (I18N[LANG] && I18N[LANG][key]) || I18N.ru[key] || key;
  if (vars) for (const k in vars) str = str.replaceAll('{' + k + '}', vars[k]);
  return str;
};

function plural(key, n) {
  const forms = key.split('|');
  if (forms.length < 3) return forms[0];
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
  return forms[2];
}

/* ---------- state ---------- */
const S = {
  games: [],
  settings: { accent: 'lime', sort: 'recent', minimizeOnLaunch: false, language: 'auto', checkUpdates: true, onboarded: true },
  version: '', dataDir: '', steam: false, repo: '', update: null,
  filter: 'all', query: '', sort: 'recent', tag: '',
  screen: 'library', sessions: [], shots: {}, lightbox: null, hotkey: null,
  detailId: null, pendingGame: null, pendingEditId: null,
  modal: null,
  imp: { source: 'steam', items: null, loading: false, sel: new Set(), cancelled: false }
};

/* ---------- bridge ---------- */
const hasHost = () => !!(window.chrome && window.chrome.webview);
const bridge = {
  send(cmd, extra = {}) {
    if (hasHost()) { window.chrome.webview.postMessage({ cmd, ...extra }); return; }
    demo.handle(cmd, extra);
  }
};
if (hasHost()) window.chrome.webview.addEventListener('message', e => onMessage(e.data));

/* ---------- appearance ---------- */
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return [201, 249, 79];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, percent) {
  const [r, g, b] = hexToRgb(hex);
  const f = 1 + percent / 100;
  const c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [c(r), c(g), c(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function mediaUrl(rel) {
  if (!rel) return null;
  return 'https://orbit.media/' + String(rel).split('/').map(encodeURIComponent).join('/');
}

function applyAppearance() {
  const st = S.settings || {};
  const root = document.documentElement;
  const style = root.style;
  root.dataset.theme = st.theme || 'midnight';
  root.dataset.accent = st.accent || 'lime';

  if (st.accentColor) {
    style.setProperty('--accent', st.accentColor);
    style.setProperty('--accent-2', shade(st.accentColor, -16));
    style.setProperty('--accent-ink', '#0A0C05');
  } else {
    style.removeProperty('--accent');
    style.removeProperty('--accent-2');
    style.removeProperty('--accent-ink');
  }

  const radius = Number.isFinite(st.radius) ? st.radius : 13;
  style.setProperty('--card-radius', radius + 'px');
  style.setProperty('--radius', (radius + 5) + 'px');

  const density = st.density || 'cozy';
  style.setProperty('--card-min', density === 'compact' ? '132px' : density === 'roomy' ? '204px' : '166px');
  style.setProperty('--grid-gap', density === 'compact' ? '16px 12px' : density === 'roomy' ? '30px 24px' : '24px 18px');

  const bg = st.background ? (hasHost() ? mediaUrl(st.background) : null) : null;
  if (bg) {
    style.setProperty('--bg-image', `url('${bg}')`);
    document.body.classList.remove('no-bg');
  } else {
    style.removeProperty('--bg-image');
    document.body.classList.add('no-bg');
  }

  root.classList.toggle('motion-off', st.motion === false);
}

/* ---------- format ---------- */
function initials(name) {
  const clean = (name || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function hueOf(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  return h;
}

const genPoster = (name) => `<div class="gen" style="--hue:${hueOf(name || 'x')}"><span>${esc(initials(name))}</span></div>`;

function widePoster(url) {
  return `<div class="pw" style="--pw-src:url('${esc(url)}')">
    <div class="pw-bg"></div><div class="pw-veil"></div><div class="pw-art"></div>
    <div class="pw-mark"><svg viewBox="0 0 24 24"><path d="M8 5.4v13.2L19 12z"/></svg></div>
  </div>`;
}

/* tiny thumbnails: just crop the image, the framed composition is unreadable at 38px */
function thumbArt(g) {
  return g.cover
    ? `<img src="${esc(g.cover)}" alt="" loading="lazy" draggable="false">`
    : genPoster(g.name);
}

function coverArt(g) {
  if (!g.cover) return genPoster(g.name);
  return g.coverAspect === 'wide' ? widePoster(g.cover) : `<img src="${esc(g.cover)}" alt="" loading="lazy" draggable="false">`;
}

function fmtPlay(sec) {
  if (!sec || sec < 60) return sec > 0 ? t('play.lessMinute') : t('play.none');
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  if (h === 0) return `${m} ${t('units.m')}`;
  return m ? `${h} ${t('units.h')} ${m} ${t('units.m')}` : `${h} ${t('units.h')}`;
}

function fmtWhen(ms) {
  if (!ms) return t('when.never');
  const d = new Date(ms);
  const diff = (Date.now() - ms) / 1000;
  if (diff < 90) return t('when.now');
  if (diff < 3600) return t('when.minAgo', { n: Math.floor(diff / 60) });
  const today = new Date();
  const time = d.toLocaleTimeString(LANG === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === today.toDateString()) return t('when.today', { time });
  const yest = new Date(today.getTime() - 864e5);
  if (d.toDateString() === yest.toDateString()) return t('when.yesterday', { time });
  if (diff < 86400 * 7) return t('when.daysAgo', { n: Math.floor(diff / 86400) });
  return d.toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short' });
}

function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${p(h)}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

function fmtSize(bytes) {
  if (!bytes) return '';
  const gb = bytes / 1073741824;
  return gb >= 1 ? gb.toFixed(gb >= 10 ? 0 : 1) + ' GB' : Math.round(bytes / 1048576) + ' MB';
}

function sortGames(list) {
  const arr = [...list];
  switch (S.sort) {
    case 'alpha': return arr.sort((a, b) => a.name.localeCompare(b.name, LANG === 'ru' ? 'ru' : 'en'));
    case 'playtime': return arr.sort((a, b) => b.playSeconds - a.playSeconds);
    case 'added': return arr.sort((a, b) => b.addedAt - a.addedAt);
    default: return arr.sort((a, b) => (b.lastPlayedAt || b.addedAt) - (a.lastPlayedAt || a.addedAt));
  }
}

function visibleGames() {
  let list = S.games;
  if (S.filter === 'favorites') list = list.filter(g => g.favorite);
  if (S.filter === 'recent') list = list.filter(g => g.lastPlayedAt > 0);
  if (S.filter === 'running') list = list.filter(g => g.running);
  if (S.tag) list = list.filter(g => (g.tags || []).includes(S.tag));
  const q = S.query.trim().toLowerCase();
  if (q) {
    list = list.filter(g =>
      g.name.toLowerCase().includes(q) ||
      (g.tags || []).some(x => x.toLowerCase().includes(q)) ||
      (g.exePath || '').toLowerCase().includes(q));
  }
  return sortGames(list);
}

/* ---------- messages ---------- */
function onMessage(msg) {
  if (!msg || !msg.type) return;
  switch (msg.type) {
    case 'state': applyState(msg.data); break;
    case 'scan': onScan(msg); break;
    case 'toast': toast(t('toast.' + msg.code), 'ok'); break;
    case 'added':
      toast(msg.count === 1 ? t('toast.added') : t('toast.addedMany', { n: msg.count }));
      break;
    case 'removed': toast(t('toast.removed'), 'info'); break;
    case 'session': {
      const g = S.games.find(x => x.id === msg.id);
      toast(t('toast.session', { name: g ? g.name : '', min: Math.max(1, Math.round(msg.seconds / 60)) }), 'info');
      break;
    }
    case 'error': toast(t('toast.error', { msg: msg.message }), 'error'); break;
    case 'refresh': break;
    case 'shots':
      S.shots[msg.gameId] = msg.items || [];
      if (S.detailId === msg.gameId) renderShotsRow(msg.gameId);
      break;
  }
}

function applyState(data) {
  S.games = data.games || [];
  S.settings = { ...S.settings, ...(data.settings || {}) };
  S.version = data.version || '';
  S.dataDir = data.dataDir || '';
  S.steam = !!data.steam;
  S.repo = data.repo || '';
  S.update = data.update || null;
  S.sessions = data.sessions || [];
  S.hotkey = data.hotkey || null;
  if (data.settings?.sort) S.sort = data.settings.sort;

  const wanted = S.settings.language && S.settings.language !== 'auto'
    ? S.settings.language
    : ((navigator.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en');
  if (wanted !== LANG) { LANG = wanted; document.documentElement.lang = LANG; }
  if (S.settings.accent) document.documentElement.dataset.accent = S.settings.accent;
  applyAppearance();

  if (S.pendingSettings) {
    S.pendingSettings = false;
    render();
    if (S.modal?.type === 'settings') openSettings();
    return;
  }

  if (S.pendingEditId) {
    const pid = S.pendingEditId;
    S.pendingEditId = null;
    render();
    if (S.modal?.type === 'edit') openEditModal(pid);
    return;
  }

  if (S.pendingGame) {
    if (S.games.some(g => g.id === S.pendingGame)) S.detailId = S.pendingGame;
    S.pendingGame = null;
  }
  if (!S.detailId || !S.games.some(g => g.id === S.detailId)) S.detailId = null;

  $('#ver').textContent = S.version || '';
  bridge.send('tray', { open: t('tray.open'), exit: t('tray.exit') });
  applyStaticText();
  render();
  renderRailExtras();
  maybeWelcome();
}

function maybeWelcome() {
  if (S.settings.onboarded || S.games.length) return;
  if (S.modal?.type === 'welcome') return;
  openWelcome();
}

/* ---------- render ---------- */
function applyStaticText() {
  $('#search').placeholder = t('search.placeholder');
  $('.brand-sub').textContent = t('brand.sub');
  $$('.rail-action[data-act="add"] span').forEach(el => el.textContent = t('act.add'));
  $$('.rail-action[data-act="import"] span').forEach(el => el.textContent = t('act.import'));
  $$('.rail-mini[data-act="settings"] span').forEach(el => el.textContent = t('act.settings'));
}

function render() {
  renderNav();
  if (S.detailId) renderDetail();
  else if (S.screen === 'stats') renderStats();
  else renderLibrary();
  renderNowPlaying();
}

function renderNav() {
  const counts = {
    all: S.games.length,
    favorites: S.games.filter(g => g.favorite).length,
    recent: S.games.filter(g => g.lastPlayedAt > 0).length,
    running: S.games.filter(g => g.running).length
  };
  const item = (key, label, icon) => `
    <button class="nav-item ${S.filter === key && !S.detailId && S.screen === 'library' ? 'active' : ''}" data-filter="${key}" title="${label}">
      ${icon}<span>${label}</span><span class="nav-count">${counts[key] ?? ''}</span>
    </button>`;

  $('#nav').innerHTML = `
    <span class="nav-label">${t('nav.library')}</span>
    ${item('all', t('nav.all'), ICON.grid)}
    ${item('favorites', t('nav.favorites'), ICON.star)}
    ${item('recent', t('nav.recent'), ICON.clock)}
    ${counts.running ? item('running', t('nav.playing'), ICON.play) : ''}
    <span class="nav-label">${t('nav.stats')}</span>
    <button class="nav-item ${S.screen === 'stats' ? 'active' : ''}" data-nav="stats" title="${t('nav.stats')}">
      ${ICON.chart}<span>${t('nav.stats')}</span>
    </button>`;
}

function cardHtml(g, index) {
  const badge = g.running
    ? `<div class="card-badge live"><span class="pulse"></span>${t('nav.playing').toLowerCase()}</div>`
    : (g.playSeconds && S.settings.badges !== false ? `<div class="card-badge">${fmtPlay(g.playSeconds)}</div>` : '');

  const meta = g.running
    ? `<span style="color:var(--accent)">${t('card.running')}</span>`
    : `<span>${g.lastPlayedAt ? t('card.last', { when: fmtWhen(g.lastPlayedAt) }) : t('card.never')}</span>`;

  return `
  <article class="card" data-open="${g.id}" tabindex="0" role="button" aria-label="${esc(g.name)}"
           style="animation-delay:${Math.min(index * 26, 320)}ms">
    <div class="card-poster">
      ${coverArt(g)}
      <button class="card-fav ${g.favorite ? 'on' : ''}" data-fav="${g.id}" title="${t('detail.favorite')}">
        <svg viewBox="0 0 24 24"><path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></svg>
      </button>
      ${badge}
      <button class="card-quick" data-play="${g.id}" title="${g.running ? t('detail.open') : t('detail.play')}">
        ${g.running ? ICON.play : ICON.play}
      </button>
    </div>
    <div class="card-name">${esc(g.name)}</div>
    <div class="card-meta">${meta}</div>
  </article>`;
}

function renderLibrary() {
  const content = $('#content');
  content.classList.remove('no-pad');
  const list = visibleGames();
  const isList = S.settings.view === 'list';

  if (!S.games.length) {
    content.innerHTML = `
      <div class="empty">
        <div class="empty-ghosts"><div class="ghost"></div><div class="ghost"></div><div class="ghost"></div></div>
        <h2>${t('empty.title')}</h2>
        <p>${t('empty.text')}</p>
        <div class="empty-actions">
          <button class="btn solid" data-act="add">${ICON.plus}${t('empty.add')}</button>
          <button class="btn" data-act="import">${ICON.download}${t('empty.find')}</button>
        </div>
      </div>`;
    return;
  }

  const tags = [...new Set(S.games.flatMap(g => g.tags || []))].slice(0, 12);

  const rowHtml = (g, i) => `
    <div class="row" data-open="${g.id}" style="animation-delay:${Math.min(i * 18, 220)}ms">
      <div class="row-thumb">${thumbArt(g)}</div>
      <div class="row-info">
        <div class="row-name">${esc(g.name)}</div>
        <div class="row-sub">${(g.tags || []).length ? g.tags.map(x => '#' + esc(x)).join('  ') : t('source.' + (g.source || (g.steamAppId ? 'steam' : 'manual')))}</div>
      </div>
      <div class="row-time ${g.running ? 'live' : ''}">${g.running ? t('card.running') : (g.playSeconds ? fmtPlay(g.playSeconds) : '—')}</div>
      <button class="row-play ${g.running ? 'live' : ''}" data-play="${g.id}" title="${g.running ? t('detail.open') : t('detail.play')}">${ICON.play}</button>
    </div>`;

  const feat = S.games.find(g => g.running)
    || [...S.games].sort((a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0))[0];
  const featArt = feat && (feat.hero || feat.cover);
  const showFeat = S.filter === 'all' && !S.query && !S.tag && feat;

  content.innerHTML = `
    ${showFeat ? `<div class="featured ${featArt ? '' : 'no-art'}" data-open="${feat.id}"
        ${featArt ? `style="--art:url('${esc(featArt)}')"` : ''}>
      <div class="feat-bg"></div>
      <div class="feat-inner">
        <span class="feat-kicker">${feat.running ? t('card.running') : t('feat.continue')}</span>
        ${feat.logo
          ? `<img class="feat-logo" src="${esc(feat.logo)}" alt="${esc(feat.name)}">`
          : `<h2 class="feat-title">${esc(feat.name)}</h2>`}
        <div class="feat-meta">
          <span>${feat.playSeconds ? fmtPlay(feat.playSeconds) : t('feat.never')}</span>
          ${feat.lastPlayedAt ? `<span>·</span><span>${fmtWhen(feat.lastPlayedAt)}</span>` : ''}
        </div>
        <div class="feat-actions">
          <button class="play-btn" data-play="${feat.id}">${ICON.play}${feat.running ? t('detail.open') : t('detail.play')}</button>
        </div>
      </div>
    </div>` : ''}
    <div class="lib-head">
      <h1 class="lib-title">${t('lib.' + S.filter)}</h1>
      <span class="lib-count">${list.length}</span>
      <div class="lib-tools">
        <div class="view-toggle">
          <button class="vt ${!isList ? 'on' : ''}" data-view="grid" title="${t('view.grid')}">${ICON.grid}</button>
          <button class="vt ${isList ? 'on' : ''}" data-view="list" title="${t('view.list')}">${ICON.list}</button>
        </div>
        <select class="select" id="sortSelect" aria-label="${t('sort.recent')}">
          <option value="recent"${S.sort === 'recent' ? ' selected' : ''}>${t('sort.recent')}</option>
          <option value="alpha"${S.sort === 'alpha' ? ' selected' : ''}>${t('sort.alpha')}</option>
          <option value="playtime"${S.sort === 'playtime' ? ' selected' : ''}>${t('sort.playtime')}</option>
          <option value="added"${S.sort === 'added' ? ' selected' : ''}>${t('sort.added')}</option>
        </select>
      </div>
    </div>
    ${tags.length ? `<div class="tag-row">
      <button class="chip ${!S.tag ? 'on' : ''}" data-tag="">${t('lib.all')}</button>
      ${tags.map(x => `<button class="chip ${S.tag === x ? 'on' : ''}" data-tag="${esc(x)}">${esc(x)}</button>`).join('')}
    </div>` : ''}
    <div class="${isList ? 'rows' : 'grid'}">
      ${list.map((g, i) => isList ? rowHtml(g, i) : cardHtml(g, i)).join('')}
      ${['all', 'recent'].includes(S.filter) && !S.query ? (isList
        ? `<button class="row add-row" data-act="add"><span class="row-plus">${ICON.plus}</span><span class="row-name">${t('tile.add')}</span></button>`
        : `<button class="card add-tile" data-act="add" style="animation-delay:${Math.min(list.length * 26, 320)}ms">
            <div class="add-poster"><span class="plus"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></div>
            <div class="card-name">${t('tile.add')}</div>
            <div class="card-meta">${t('tile.addHint')}</div>
          </button>`) : ''}
    </div>
    ${list.length === 0 ? `<div class="empty" style="padding-top:24px">
        <h2 style="font-size:22px">${t('empty.filtered.title')}</h2>
        <p>${t('empty.filtered.text')}</p>
      </div>` : ''}`;
}

function renderStats() {
  const content = $('#content');
  content.classList.remove('no-pad');

  const games = S.games;
  const total = games.reduce((a, g) => a + (g.playSeconds || 0), 0);
  const launches = games.reduce((a, g) => a + (g.launchCount || 0), 0);
  const weekAgo = Date.now() - 7 * 864e5;
  const sessions = S.sessions || [];
  const weekSeconds = sessions.filter(x => x.startedAt >= weekAgo).reduce((a, x) => a + x.seconds, 0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const perDay = days.map(d => {
    const from = d.getTime(), to = from + 864e5;
    return sessions.filter(x => x.startedAt >= from && x.startedAt < to).reduce((a, x) => a + x.seconds, 0);
  });
  const maxDay = Math.max(1, ...perDay);

  const top = games.filter(g => g.playSeconds > 0)
    .sort((a, b) => b.playSeconds - a.playSeconds)
    .slice(0, 5);
  const maxTop = Math.max(1, ...top.map(g => g.playSeconds));

  const loc = LANG === 'ru' ? 'ru-RU' : 'en-GB';
  const weekday = d => d.toLocaleDateString(loc, { weekday: 'short' }).replace('.', '');
  const minutes = (sec) => Math.round(sec / 60);

  if (!games.length) {
    content.innerHTML = `<div class="empty"><h2>${t('stats.title')}</h2><p>${t('stats.empty')}</p></div>`;
    return;
  }

  content.innerHTML = `
    <div class="lib-head">
      <h1 class="lib-title">${t('stats.title')}</h1>
      <span class="lib-count">${t('stats.week')}</span>
    </div>

    <div class="stat-cards">
      <div class="stat-card">
        <div class="sc-label">${t('stats.totalTime')}</div>
        <div class="sc-value">${total ? fmtPlay(total) : '0'}</div>
      </div>
      <div class="stat-card">
        <div class="sc-label">${t('stats.week')}</div>
        <div class="sc-value">${weekSeconds ? fmtPlay(weekSeconds) : '0'}</div>
      </div>
      <div class="stat-card">
        <div class="sc-label">${t('stats.games')}</div>
        <div class="sc-value">${games.length}</div>
      </div>
      <div class="stat-card">
        <div class="sc-label">${t('stats.launches')}</div>
        <div class="sc-value">${launches}</div>
      </div>
    </div>

    <div class="stat-split">
      <div class="panel">
        <div class="section-label">${t('stats.top')}</div>
        ${top.length ? top.map((g, i) => `
          <div class="top-row" data-open="${g.id}">
            <div class="top-thumb">${g.cover ? `<img src="${esc(g.cover)}" alt="">` : genPoster(g.name)}</div>
            <div class="top-info">
              <div class="top-name">${esc(g.name)}</div>
              <div class="top-bar"><span style="width:${Math.max(3, Math.round(g.playSeconds / maxTop * 100))}%"></span></div>
            </div>
            <div class="top-time">${fmtPlay(g.playSeconds)}</div>
          </div>`).join('') : `<p class="desc">${t('stats.empty')}</p>`}
      </div>

      <div class="panel">
        <div class="section-label">${t('stats.activity')}</div>
        <div class="bars">
          ${days.map((d, i) => `
            <div class="bar-col" title="${weekday(d)} · ${minutes(perDay[i])} ${t('units.m')}">
              <div class="bar-track"><span class="bar-fill ${perDay[i] ? '' : 'zero'}" style="height:${Math.max(perDay[i] ? 6 : 2, Math.round(perDay[i] / maxDay * 100))}%"></span></div>
              <div class="bar-day">${weekday(d)}</div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

function renderDetail() {
  const g = S.games.find(x => x.id === S.detailId);
  if (!g) { S.detailId = null; renderLibrary(); return; }

  const content = $('#content');
  content.classList.add('no-pad');
  content.scrollTop = 0;

  const art = g.hero || g.cover;
  const heroArt = art ? `<img class="art" src="${esc(art)}" alt="" draggable="false">` : genPoster(g.name);
  const title = g.logo
    ? `<img class="hero-logo" src="${esc(g.logo)}" alt="${esc(g.name)}">`
    : `<h1 class="hero-title">${esc(g.name)}</h1>`;

  const live = g.running
    ? `<span class="live"><span class="pulse" style="width:6px;height:6px;border-radius:50%;background:var(--accent);display:inline-block"></span>${t('nav.playing').toLowerCase()} <span class="js-timer" data-started="${g.startedAt}">00:00</span></span><span class="sep"></span>`
    : '';

  const related = S.games.filter(x => x.id !== g.id).slice(0, 7);
  const launches = `${g.launchCount || 0} ${plural('запуск|запуска|запусков', g.launchCount || 0)}`;
  const launchLabel = LANG === 'ru' ? launches : `${g.launchCount || 0}`;

  content.innerHTML = `
    <div class="detail">
      <div class="detail-hero">
        ${heroArt}
        <button class="back-btn" data-act="back">${ICON.chevronLeft}${t('detail.back')}</button>
        <div class="hero-inner">
          ${title}
          <div class="hero-meta">
            ${live}
            <span>${g.playSeconds ? t('play.inGame', { time: fmtPlay(g.playSeconds) }) : t('play.none')}</span>
            <span class="sep"></span>
            <span>${fmtWhen(g.lastPlayedAt)}</span>
            <span class="sep"></span>
            <span>${launchLabel}</span>
          </div>
          <div class="hero-actions">
            <button class="play-btn" data-play="${g.id}">
              ${ICON.play}${g.running ? t('detail.open') : t('detail.play')}
            </button>
            <button class="icon-btn ${g.favorite ? 'on' : ''}" data-fav="${g.id}" title="${t('detail.favorite')}">${ICON.star}</button>
            <button class="icon-btn" data-act="folder" data-id="${g.id}" title="${t('detail.folder')}">${ICON.folder}</button>
            <button class="icon-btn" data-act="edit" data-id="${g.id}" title="${t('detail.edit')}">${ICON.pencil}</button>
            <button class="icon-btn" data-act="remove" data-id="${g.id}" title="${t('detail.remove')}">${ICON.trash}</button>
          </div>
        </div>
      </div>

      <div class="detail-body">
        <div>
          <div class="section-label">${t('detail.about')}</div>
          <p class="desc">${t('detail.aboutDefault')}</p>
          ${g.tags?.length ? `<div class="tag-list">${g.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
          <div class="section-label" style="margin-top:26px">${t('detail.location')}</div>
          <p class="desc mono">${esc(g.exePath || '—')}</p>
          ${g.args ? `<div class="section-label">${t('detail.args')}</div><p class="desc mono">${esc(g.args)}</p>` : ''}
        </div>
        <div>
          <div class="section-label">${t('detail.stats')}</div>
          <div class="stats">
            <div class="stat"><span class="k">${t('stat.total')}</span><span class="v ${g.running ? 'accent' : ''}">${fmtPlay(g.playSeconds)}</span></div>
            <div class="stat"><span class="k">${t('stat.last')}</span><span class="v">${fmtWhen(g.lastPlayedAt)}</span></div>
            <div class="stat"><span class="k">${t('stat.launches')}</span><span class="v">${launchLabel}</span></div>
            <div class="stat"><span class="k">${t('stat.added')}</span><span class="v">${new Date(g.addedAt).toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
            <div class="stat"><span class="k">${t('stat.source')}</span><span class="v">${t('source.' + (g.source || (g.steamAppId ? 'steam' : 'manual')))}</span></div>
          </div>
        </div>
      </div>

      <div class="shots-sec">
        <div class="shots-head">
          <div class="section-label" style="margin:0">${t('shot.title')}<span class="shots-count" id="shotsCount">${g.shots || 0}</span></div>
          <div class="shots-actions">
            <button class="btn" data-act="capture" data-id="${g.id}">${ICON.camera}${t('shot.take')}</button>
            <button class="btn" data-act="importShot" data-id="${g.id}">${ICON.plus}${t('shot.import')}</button>
            <button class="btn" data-act="openShots" data-id="${g.id}">${ICON.folder}${t('shot.folder')}</button>
          </div>
        </div>
        <div class="shots-row" id="shotsRow"></div>
        <div class="shots-hint">${t('shot.hint')} · F12</div>
      </div>

      ${related.length ? `<div class="related">
        <div class="section-label">${t('detail.more')}</div>
        <div class="related-grid">
          ${related.map(r => `<button class="mini" data-open="${r.id}">
            <div class="mini-poster">${coverArt(r)}</div>
            <div class="mini-name">${esc(r.name)}</div>
          </button>`).join('')}
        </div>
      </div>` : ''}
    </div>`;

  if (!S.shots[g.id]) bridge.send('loadShots', { id: g.id });
  else renderShotsRow(g.id);
}

function shotTime(ms) {
  const d = new Date(ms);
  return d.toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short' }) + ' · ' +
    d.toLocaleTimeString(LANG === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
}

function renderShotsRow(gameId) {
  const row = $('#shotsRow');
  if (!row) return;
  const items = S.shots[gameId] || [];
  const count = $('#shotsCount');
  if (count) count.textContent = items.length;

  if (!items.length) {
    row.innerHTML = `<div class="shots-empty">${t('shot.empty')}</div>`;
    return;
  }

  row.innerHTML = items.map((sh, i) => `
    <button class="shot" data-shot="${i}" title="${shotTime(sh.takenAt)}">
      <img src="${esc(sh.thumb)}" alt="" loading="lazy">
      <span class="shot-time">${shotTime(sh.takenAt)}</span>
    </button>`).join('');
}

/* ---------- lightbox ---------- */
function openLightbox(gameId, index) {
  const items = S.shots[gameId] || [];
  if (!items.length) return;
  const g = S.games.find(x => x.id === gameId);
  const sh = items[(index + items.length) % items.length];
  S.lightbox = { gameId, index };

  openModal(`
    <div class="lightbox">
      <button class="lb-close" data-close aria-label="close">${ICON.close}</button>
      <button class="lb-nav prev" data-lb="-1" ${items.length < 2 ? 'disabled' : ''}>${ICON.chevronLeft}</button>
      <img class="lb-img" src="${esc(sh.file)}" alt="">
      <button class="lb-nav next" data-lb="1" ${items.length < 2 ? 'disabled' : ''}>${ICON.chevronLeft}</button>
      <div class="lb-bar">
        <div class="lb-meta">
          <b>${esc(g ? g.name : '')}</b>
          <span>${shotTime(sh.takenAt)} · ${Math.round((sh.size || 0) / 1024)} KB</span>
        </div>
        <div class="lb-actions">
          <button class="btn" data-shot-cover="${index}">${ICON.star}${t('shot.cover')}</button>
          <button class="btn danger" data-shot-del="${index}">${ICON.trash}${t('shot.delete')}</button>
        </div>
      </div>
    </div>`, 'lightbox-modal', 'lightbox');
}

function moveLightbox(delta) {
  if (!S.lightbox) return;
  const { gameId, index } = S.lightbox;
  const items = S.shots[gameId] || [];
  const next = (index + delta + items.length) % items.length;
  S.lightbox.index = next;
  const img = $('.lb-img');
  if (img) img.src = items[next].file;
  const meta = $('.lb-meta span');
  if (meta) meta.textContent = `${shotTime(items[next].takenAt)} · ${Math.round((items[next].size || 0) / 1024)} KB`;
  const cover = $('[data-shot-cover]'); if (cover) cover.dataset.shotCover = next;
  const del = $('[data-shot-del]'); if (del) del.dataset.shotDel = next;
}

function renderNowPlaying() {
  const el = $('#nowplay');
  const running = S.games.filter(g => g.running);
  if (!running.length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const g = running[0];
  el.innerHTML = `<span class="pulse"></span><span class="np-name">${esc(g.name)}</span>
    <span class="np-time js-timer" data-started="${g.startedAt}">00:00</span>`;
}

function renderRailExtras() {
  const chip = $('#updateChip');
  if (S.update) {
    chip.hidden = false;
    chip.innerHTML = `${ICON.download}<span>${t('update.available', { n: S.update.version })}</span>`;
  } else {
    chip.hidden = true;
  }
  const gh = $('#githubBtn');
  if (gh) gh.title = t('github.star');
}

setInterval(() => {
  $$('.js-timer').forEach(el => {
    const started = Number(el.dataset.started) || 0;
    el.textContent = fmtClock((Date.now() - started) / 1000);
  });
}, 1000);

/* ---------- toasts ---------- */
function toast(text, kind = 'ok') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 220); }, 3200);
}

/* ---------- modal shell ---------- */
function openModal(html, cls = '', type = null) {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-backdrop" data-close></div><div class="modal ${cls}">${html}</div>`;
  root.classList.add('open');
  S.modal = type ? { type } : null;
}
function closeModal() {
  const root = $('#modalRoot');
  root.classList.remove('open');
  root.innerHTML = '';
  S.modal = null;
}
const modalHead = (title, sub) => `<div class="modal-head"><div><h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
    <button class="modal-close" data-close aria-label="close">${ICON.close}</button></div>`;

/* ---------- welcome ---------- */
function openWelcome() {
  openModal(`
    <div class="welcome">
      <div class="welcome-mark">${ICON.logo}</div>
      <h2>${t('welcome.title')}</h2>
      <p>${t('welcome.text')}</p>
      <div class="welcome-actions">
        <button class="btn solid" data-act="import">${ICON.download}${t('welcome.find')}</button>
        <button class="btn" data-act="add">${ICON.plus}${t('welcome.manual')}</button>
      </div>
      <button class="welcome-skip" data-act="onboard">${t('welcome.skip')}</button>
    </div>`, 'welcome-modal', 'welcome');
}

/* ---------- import ---------- */
function openImportModal(source = 'steam') {
  S.imp = { source, items: null, loading: true, sel: new Set(), cancelled: false };
  renderImportModal();
  bridge.send('scan', { source });
}

function renderImportModal() {
  const imp = S.imp;
  const sources = [
    ['steam', t('import.steam')],
    ['epic', t('import.epic')],
    ['gog', t('import.gog')],
    ['folder', t('import.folder')]
  ];

  let body;
  if (imp.loading) {
    body = `<p class="desc">${t('import.scanning')}</p>`;
  } else if (!imp.items || !imp.items.length) {
    body = `<p class="desc">${imp.cancelled ? t('import.cancelled') : t('import.none')}</p>`;
  } else {
    const fresh = imp.items.filter(i => !i.existing);
    const chosen = fresh.filter(i => imp.sel.has(i.key)).length;
    body = `
      <div class="scan-toolbar">
        <button class="btn" data-scan-all>${chosen === fresh.length && fresh.length ? t('import.clear') : t('import.selectAll')}</button>
        <span class="hint">${fresh.length ? fresh.length - chosen : 0}</span>
      </div>
      <div class="scan-list">${imp.items.map(i => `
        <div class="scan-row ${i.existing ? 'disabled' : ''} ${imp.sel.has(i.key) ? 'on' : ''}" data-scan="${esc(i.key)}">
          <div class="check">${ICON.check}</div>
          <div class="scan-thumb">${i.cover ? `<img src="${esc(i.cover)}" alt="" loading="lazy">` : genPoster(i.name)}</div>
          <div class="scan-info">
            <div class="scan-name">${esc(i.name)} ${i.existing ? `<span style="color:var(--dim);font-weight:500">· ${t('import.already')}</span>` : ''}</div>
            <div class="scan-path">${esc(i.exePath)}</div>
          </div>
          <div class="scan-size">${fmtSize(i.size)}</div>
        </div>`).join('')}</div>`;
  }

  const fresh = (imp.items || []).filter(i => !i.existing);
  const chosen = fresh.filter(i => imp.sel.has(i.key)).length;

  openModal(`
    ${modalHead(t('import.title'), t('import.sub'))}
    <div class="modal-body">
      <div class="source-row">
        ${sources.map(([key, label]) => `<button class="chip ${imp.source === key ? 'on' : ''}" data-source="${key}">${label}</button>`).join('')}
      </div>
      ${body}
    </div>
    <div class="modal-foot">
      <span class="hint muted">${t('import.hint')}</span>
      <div class="spacer"></div>
      <button class="btn" data-close>${t('import.cancel')}</button>
      <button class="btn solid" data-scan-add ${chosen ? '' : 'disabled'}>${t('import.add')}${chosen ? ' · ' + chosen : ''}</button>
    </div>`, '', 'import');
}

function onScan(msg) {
  if (S.modal?.type !== 'import') return;
  S.imp.loading = false;
  S.imp.cancelled = !!msg.cancelled;
  S.imp.items = msg.items || [];
  S.imp.sel = new Set(S.imp.items.filter(i => !i.existing).map(i => i.key));
  renderImportModal();
}

/* ---------- edit ---------- */
function openEditModal(id) {
  const g = S.games.find(x => x.id === id);
  if (!g) return;

  openModal(`
    ${modalHead(t('edit.title'), g.name)}
    <div class="modal-body">
      <div class="field"><label>${t('edit.name')}</label><input class="input" id="fName" value="${esc(g.name)}"></div>
      <div class="row2">
        <div class="field"><label>${t('edit.args')}</label><input class="input" id="fArgs" value="${esc(g.args || '')}" placeholder="-windowed -novid"></div>
        <div class="field"><label>${t('edit.tags')}</label><input class="input" id="fTags" value="${esc((g.tags || []).join(', '))}" placeholder="co-op, shooter"></div>
      </div>
      <div class="field"><label>${t('edit.file')}</label><input class="input" id="fPath" value="${esc(g.exePath)}" readonly></div>
      <div class="toggle-row" style="padding:2px 0 12px">
        <div><div class="t">${t('edit.admin')}</div><div class="sub">${t('edit.adminSub')}</div></div>
        <button class="toggle ${g.runAsAdmin ? 'on' : ''}" data-admin="${g.id}"></button>
      </div>
      <div class="field" style="margin-bottom:6px">
        <label>${t('edit.cover')}</label>
        <div class="cover-row">
          <button class="btn" data-act="cover" data-id="${g.id}">${ICON.pencil}${t('edit.pick')}</button>
          <button class="btn" data-act="findArt" data-id="${g.id}">${ICON.download}${t('edit.find')}</button>
          ${g.cover ? `<button class="btn" data-act="clearCover" data-id="${g.id}">${t('edit.reset')}</button>` : ''}
          <span class="hint muted">${t('edit.coverHint')}</span>
        </div>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn danger" data-act="askRemove" data-id="${g.id}">${t('edit.delete')}</button>
      <div class="spacer"></div>
      <button class="btn" data-close>${t('edit.cancel')}</button>
      <button class="btn solid" data-act="saveEdit" data-id="${g.id}">${t('edit.save')}</button>
    </div>`, '', 'edit');
}

function openRemoveConfirm(id) {
  const g = S.games.find(x => x.id === id);
  if (!g) return;
  openModal(`
    ${modalHead(t('edit.confirmTitle'), t('edit.confirmText'))}
    <div class="modal-body"><p class="desc">«${esc(g.name)}» — ${t('edit.confirmSub')}</p></div>
    <div class="modal-foot">
      <div class="spacer"></div>
      <button class="btn" data-act="edit" data-id="${g.id}">${t('edit.cancel')}</button>
      <button class="btn danger" data-do-remove="${g.id}">${t('edit.confirm')}</button>
    </div>`, 'sm', 'confirm');
}

/* ---------- settings ---------- */
function openSettings() {
  const accents = [
    ['lime', '#C9F94F'], ['magma', '#FF6433'], ['cyber', '#36D9FF'], ['bloom', '#FF6FB4'],
    ['mint', '#5BE7A9'], ['sunset', '#FF8A4C'], ['violet', '#B08CFF']
  ];
  const themes = [
    ['midnight', '#08090C'], ['amoled', '#000000'], ['graphite', '#0F1011'],
    ['ocean', '#060E16'], ['terminal', '#050806']
  ];
  const langs = [['auto', t('lang.auto')], ['ru', t('lang.ru')], ['en', t('lang.en')]];
  const s = S.settings;
  const custom = s.accentColor || '';

  openModal(`
    ${modalHead(t('settings.title'), 'ORBIT ' + (S.version ? 'v' + S.version : ''))}
    <div class="modal-body">
      <div class="set-group">
        <div class="section-label">${t('settings.theme')}</div>
        <div class="theme-row">
          ${themes.map(([key, color]) => `
            <button class="theme-tile ${(s.theme || 'midnight') === key ? 'on' : ''}" data-theme-pick="${key}" title="${t('theme.' + key)}">
              <span class="tt-swatch" style="background:${color}"></span>
              <span class="tt-name">${t('theme.' + key)}</span>
            </button>`).join('')}
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.accent')}</div>
        <div class="accent-row">
          ${accents.map(([key, color]) => `<button class="swatch ${!custom && (s.accent || 'lime') === key ? 'on' : ''}" data-accent="${key}" title="${key}"><span style="background:${color}"></span></button>`).join('')}
          <label class="accent-custom ${custom ? 'on' : ''}" title="${t('settings.custom')}">
            <input type="color" id="accentColor" value="${custom || '#C9F94F'}">
            <span>${t('settings.custom')}</span>
          </label>
          ${custom ? `<button class="btn tiny" data-act="resetAccent">×</button>` : ''}
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.background')}</div>
        <div class="cover-row">
          <button class="btn" data-act="bgPick">${ICON.pencil}${t('settings.bgPick')}</button>
          ${s.background ? `<button class="btn" data-act="bgClear">${t('settings.bgClear')}</button>` : ''}
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.shape')}</div>
        <div class="form-row">
          <span class="form-label">${t('settings.radius')}</span>
          <div class="segmented">
            ${[0, 8, 13, 20].map(r => `<button class="seg ${(s.radius ?? 13) === r ? 'on' : ''}" data-radius="${r}">${r}</button>`).join('')}
          </div>
        </div>
        <div class="form-row">
          <span class="form-label">${t('settings.density')}</span>
          <div class="segmented">
            ${['compact', 'cozy', 'roomy'].map(d => `<button class="seg ${(s.density || 'cozy') === d ? 'on' : ''}" data-density="${d}">${t('density.' + d)}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.behavior')}</div>
        <div class="toggle-row">
          <div><div class="t">${t('settings.minimize')}</div><div class="sub">${t('settings.minimizeSub')}</div></div>
          <button class="toggle ${s.minimizeOnLaunch ? 'on' : ''}" data-toggle="minimizeOnLaunch"></button>
        </div>
        <div class="toggle-row">
          <div><div class="t">${t('settings.tray')}</div><div class="sub">${t('settings.traySub')}</div></div>
          <button class="toggle ${s.trayOnClose ? 'on' : ''}" data-toggle="trayOnClose"></button>
        </div>
        <div class="toggle-row">
          <div><div class="t">${t('settings.motion')}</div><div class="sub">${t('settings.motionSub')}</div></div>
          <button class="toggle ${s.motion !== false ? 'on' : ''}" data-toggle="motion"></button>
        </div>
        <div class="toggle-row">
          <div><div class="t">${t('settings.badges')}</div><div class="sub">${t('settings.badgesSub')}</div></div>
          <button class="toggle ${s.badges !== false ? 'on' : ''}" data-toggle="badges"></button>
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.language')}</div>
        <div class="segmented">
          ${langs.map(([key, label]) => `<button class="seg ${(s.language || 'auto') === key ? 'on' : ''}" data-lang="${key}">${esc(label)}</button>`).join('')}
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.updates')}</div>
        <div class="toggle-row">
          <div><div class="t">${t('settings.check')}</div><div class="sub">GitHub · ${esc((S.repo || '').replace('https://github.com/', ''))}</div></div>
          <button class="toggle ${s.checkUpdates ? 'on' : ''}" data-toggle="checkUpdates"></button>
        </div>
        <div style="margin-top:6px"><button class="btn" data-act="checkUpdate">${ICON.download}${t('settings.checkNow')}</button></div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.data')}</div>
        <div class="kv">${t('settings.dataHint')}</div>
        <div class="kv"><b style="word-break:break-all">${esc(S.dataDir || '%APPDATA%/Orbit')}</b></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" data-act="openData">${ICON.folder}${t('settings.openData')}</button>
          <button class="btn" data-act="github">${ICON.github}${t('settings.github')}</button>
        </div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.hotkeys')}</div>
        <div class="kv"><b>Ctrl K</b> — ${t('settings.hkSearch')}</div>
        <div class="kv"><b>Enter</b> — ${t('settings.hkPlay')}</div>
        <div class="kv"><b>Esc</b> — ${t('settings.hkBack')}</div>
      </div>

      <div class="set-group">
        <div class="section-label">${t('settings.about')}</div>
        <div class="kv">${t('settings.version')}: <b>${esc(S.version)}</b></div>
        <div class="kv">WebView2 · .NET · HTML/CSS/JS · MIT</div>
      </div>
    </div>
    <div class="modal-foot"><div class="spacer"></div><button class="btn solid" data-close>${t('settings.done')}</button></div>`, 'sm', 'settings');
}

/* ---------- actions ---------- */
function playGame(id) {
  const g = S.games.find(x => x.id === id);
  if (!g) return;
  bridge.send(g.running ? 'focus' : 'launch', { id });
}

function toggleFav(id) {
  const g = S.games.find(x => x.id === id);
  if (!g) return;
  g.favorite = !g.favorite;
  bridge.send('update', { id, favorite: g.favorite });
  render();
}

function saveSettings(patch) {
  Object.assign(S.settings, patch);
  bridge.send('saveSettings', patch);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const tgt = e.target;

  const win = tgt.closest('[data-win]');
  if (win) { bridge.send(win.dataset.win); return; }

  if (tgt.closest('[data-close]')) { closeModal(); return; }

  const filter = tgt.closest('[data-filter]');
  if (filter) { S.filter = filter.dataset.filter; S.screen = 'library'; S.detailId = null; render(); return; }

  if (tgt.closest('[data-nav="stats"]')) { S.screen = 'stats'; S.detailId = null; render(); return; }

  const viewBtn = tgt.closest('[data-view]');
  if (viewBtn) {
    const view = viewBtn.dataset.view;
    saveSettings({ view });
    render();
    return;
  }

  const tag = tgt.closest('[data-tag]');
  if (tag) { S.tag = tag.dataset.tag; render(); return; }

  const play = tgt.closest('[data-play]');
  if (play) { e.stopPropagation(); playGame(play.dataset.play); return; }

  const fav = tgt.closest('[data-fav]');
  if (fav) { e.stopPropagation(); toggleFav(fav.dataset.fav); return; }

  const shot = tgt.closest('[data-shot]');
  if (shot && S.detailId) { openLightbox(S.detailId, Number(shot.dataset.shot)); return; }

  const lbNav = tgt.closest('[data-lb]');
  if (lbNav) { moveLightbox(Number(lbNav.dataset.lb)); return; }

  const shotCover = tgt.closest('[data-shot-cover]');
  if (shotCover && S.lightbox) {
    const items = S.shots[S.lightbox.gameId] || [];
    const sh = items[Number(shotCover.dataset.shotCover)];
    if (sh) { bridge.send('shotAsCover', { id: S.lightbox.gameId, file: sh.file }); closeModal(); }
    return;
  }

  const shotDel = tgt.closest('[data-shot-del]');
  if (shotDel && S.lightbox) {
    const items = S.shots[S.lightbox.gameId] || [];
    const sh = items[Number(shotDel.dataset.shotDel)];
    if (sh) {
      bridge.send('deleteShot', { id: S.lightbox.gameId, file: sh.file });
      toast(t('shot.deleted'), 'info');
      closeModal();
    }
    return;
  }

  const open = tgt.closest('[data-open]');
  if (open) { S.screen = 'library'; S.detailId = open.dataset.open; render(); return; }

  const src = tgt.closest('[data-source]');
  if (src) {
    const source = src.dataset.source;
    S.imp = { source, items: null, loading: true, sel: new Set(), cancelled: false };
    renderImportModal();
    bridge.send('scan', { source });
    return;
  }

  const act = tgt.closest('[data-act]');
  if (act) {
    const id = act.dataset.id;
    const a = act.dataset.act;
    if (a === 'add') bridge.send('addGames');
    else if (a === 'import') openImportModal('steam');
    else if (a === 'settings') openSettings();
    else if (a === 'back') { S.detailId = null; render(); }
    else if (a === 'folder') bridge.send('openFolder', { id });
    else if (a === 'edit') openEditModal(id);
    else if (a === 'remove') openRemoveConfirm(id);
    else if (a === 'askRemove') openRemoveConfirm(id);
    else if (a === 'cover') { S.pendingEditId = id; bridge.send('setCover', { id }); }
    else if (a === 'findArt') { S.pendingEditId = id; bridge.send('fetchArt', { id }); }
    else if (a === 'clearCover') { S.pendingEditId = id; bridge.send('clearCover', { id }); }
    else if (a === 'capture') bridge.send('captureShot', { id });
    else if (a === 'importShot') bridge.send('importShot', { id });
    else if (a === 'openShots') bridge.send('openShots', { id });
    else if (a === 'openData') bridge.send('openDataDir');
    else if (a === 'bgPick') { S.pendingSettings = true; bridge.send('setBackground'); }
    else if (a === 'bgClear') { S.pendingSettings = true; bridge.send('clearBackground'); }
    else if (a === 'resetAccent') { saveSettings({ accentColor: null }); applyAppearance(); openSettings(); }
    else if (a === 'github') bridge.send('openUrl', { url: S.repo });
    else if (a === 'onboard') { saveSettings({ onboarded: true }); closeModal(); }
    else if (a === 'checkUpdate') bridge.send('checkUpdate');
    else if (a === 'saveEdit') {
      const name = $('#fName').value.trim();
      const args = $('#fArgs').value;
      const tags = $('#fTags').value.split(',').map(x => x.trim()).filter(Boolean);
      bridge.send('update', { id, name, args, tags });
      closeModal();
      toast(t('toast.saved'));
    }
    return;
  }

  const rm = tgt.closest('[data-do-remove]');
  if (rm) { bridge.send('remove', { id: rm.dataset.doRemove }); S.detailId = null; closeModal(); return; }

  const accent = tgt.closest('.swatch[data-accent]');
  if (accent) {
    const key = accent.dataset.accent;
    document.documentElement.dataset.accent = key;
    saveSettings({ accent: key, accentColor: null });
    applyAppearance();
    openSettings();
    return;
  }

  const themePick = tgt.closest('[data-theme-pick]');
  if (themePick) {
    saveSettings({ theme: themePick.dataset.themePick });
    applyAppearance();
    openSettings();
    return;
  }

  const radiusBtn = tgt.closest('[data-radius]');
  if (radiusBtn) {
    saveSettings({ radius: Number(radiusBtn.dataset.radius) });
    applyAppearance();
    openSettings();
    return;
  }

  const densityBtn = tgt.closest('[data-density]');
  if (densityBtn) {
    saveSettings({ density: densityBtn.dataset.density });
    applyAppearance();
    openSettings();
    return;
  }

  const langBtn = tgt.closest('[data-lang]');
  if (langBtn) {
    const lang = langBtn.dataset.lang;
    saveSettings({ language: lang });
    LANG = lang === 'auto' ? ((navigator.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en') : lang;
    document.documentElement.lang = LANG;
    applyStaticText();
    render();
    openSettings();
    return;
  }

  const admin = tgt.closest('[data-admin]');
  if (admin) {
    const id = admin.dataset.admin;
    const game = S.games.find(x => x.id === id);
    if (game) {
      game.runAsAdmin = !game.runAsAdmin;
      admin.classList.toggle('on', game.runAsAdmin);
      bridge.send('update', { id, runAsAdmin: game.runAsAdmin });
    }
    return;
  }

  const toggle = tgt.closest('[data-toggle]');
  if (toggle) {
    const key = toggle.dataset.toggle;
    S.settings[key] = !S.settings[key];
    saveSettings({ [key]: S.settings[key] });
    toggle.classList.toggle('on', S.settings[key]);
    return;
  }

  const scanRow = tgt.closest('[data-scan]');
  if (scanRow && !scanRow.classList.contains('disabled')) {
    const key = scanRow.dataset.scan;
    S.imp.sel.has(key) ? S.imp.sel.delete(key) : S.imp.sel.add(key);
    renderImportModal();
    return;
  }

  const scanAll = tgt.closest('[data-scan-all]');
  if (scanAll) {
    const fresh = (S.imp.items || []).filter(i => !i.existing);
    const allOn = fresh.length && fresh.every(i => S.imp.sel.has(i.key));
    S.imp.sel = allOn ? new Set() : new Set(fresh.map(i => i.key));
    renderImportModal();
    return;
  }

  const scanAdd = tgt.closest('[data-scan-add]');
  if (scanAdd) {
    bridge.send('addScanned', { keys: [...S.imp.sel] });
    closeModal();
    return;
  }

  const upd = tgt.closest('[data-update]');
  if (upd && S.update) { bridge.send('openUrl', { url: S.update.url }); return; }

  const gh = tgt.closest('[data-github]');
  if (gh) { bridge.send('openUrl', { url: S.repo }); return; }
});

document.addEventListener('input', e => {
  if (e.target.id !== 'accentColor') return;
  const value = e.target.value;
  saveSettings({ accentColor: value });
  applyAppearance();
});

document.addEventListener('change', e => {
  if (e.target.id === 'hotkeySelect') {
    saveSettings({ screenshotKey: e.target.value });
    return;
  }
  if (e.target.id === 'sortSelect') {
    S.sort = e.target.value;
    saveSettings({ sort: S.sort });
    render();
  }
});

/* search */
const searchInput = $('#search');
searchInput.addEventListener('input', () => {
  S.query = searchInput.value;
  if (S.detailId) S.detailId = null;
  renderLibrary();
});
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Escape') { searchInput.value = ''; S.query = ''; searchInput.blur(); render(); }
});

/* keyboard */
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInput.focus(); searchInput.select(); return; }

  const onField = e.target instanceof Element && e.target.matches('input,textarea,select');
  if (e.key === '/' && document.activeElement !== searchInput && !onField) {
    e.preventDefault(); searchInput.focus(); return;
  }
  if (S.lightbox && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    moveLightbox(e.key === 'ArrowRight' ? 1 : -1);
    e.preventDefault();
    return;
  }
  if (e.key === 'Escape') {
    if ($('#modalRoot').classList.contains('open')) { closeModal(); return; }
    if (S.detailId) { S.detailId = null; render(); return; }
    if (S.query) { S.query = ''; searchInput.value = ''; render(); }
    return;
  }
  if (e.key === 'Enter') {
    if (onField) return;
    if (document.activeElement && document.activeElement.closest('.card')) return;
    const target = S.detailId ? S.games.find(g => g.id === S.detailId) : visibleGames()[0];
    if (target) playGame(target.id);
  }
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest && e.target.closest('.card');
  if (card) {
    e.preventDefault();
    S.detailId = card.dataset.open;
    render();
  }
});

/* window dragging */
document.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  const drag = e.target.closest('[data-drag]');
  if (!drag) return;
  if (e.target.closest('button,input,select,a')) return;
  bridge.send('drag');
});
document.addEventListener('dblclick', e => {
  const drag = e.target.closest('[data-drag]');
  if (drag && !e.target.closest('button,input')) { bridge.send('maximize'); return; }
  const card = e.target.closest('.card[data-open]');
  if (card) playGame(card.dataset.open);
});

/* ============================================================
   demo mode (browser preview)
   ============================================================ */
const demo = (() => {
  const params = new URLSearchParams(location.search);
  const dataBase = params.get('data');
  const names = [
    ['ARC Raiders', 3, 18400, 12, true],
    ['Red Dead Redemption 2', 0, 312000, 41],
    ['The Witcher 3: Wild Hunt', 0, 176000, 22],
    ['Atomic Heart', 0, 42000, 9],
    ['RUST', 0, 98000, 33],
    ['Phasmophobia', 0, 7600, 6],
    ['STALCRAFT', 0, 0, 0],
    ['HITMAN World of Assassination', 0, 21000, 5]
  ];
  let games = names.map(([name, fav, play, count, running], i) => ({
    id: 'demo' + i, name,
    exePath: 'D:\\SteamLibrary\\steamapps\\common\\' + name + '\\game.exe',
    args: '', cover: null, hero: null, logo: null, icon: null, coverAspect: null,
    tags: i % 3 === 0 ? ['co-op', 'shooter'] : (i % 3 === 1 ? ['story'] : []),
    favorite: !!fav,
    addedAt: Date.now() - (i + 2) * 864e5,
    lastPlayedAt: play ? Date.now() - i * 36e5 - 6e5 : 0,
    playSeconds: play, launchCount: count, steamAppId: '1' + i, source: 'steam',
    running: !!running, startedAt: running ? Date.now() - 64000 : 0
  }));
  const forcedLang = params.get('lang');
  let sessions = [];
  for (let d = 0; d < 7; d++) {
    const base = Date.now() - d * 864e5;
    if (d % 2 === 0) sessions.push({ gameId: 'demo0', startedAt: base - 36e5, seconds: 1800 + d * 600 });
    if (d % 3 === 0) sessions.push({ gameId: 'demo1', startedAt: base - 72e5, seconds: 3600 });
  }
  const empty = params.get('demo') === 'empty';
  const media = (rel) => rel ? dataBase + '/' + rel : null;

  const boot = async () => {
    if (!dataBase) return;
    try {
      const lib = await (await fetch(dataBase + '/library.json')).json();
      games = (lib.games || []).map(g => ({
        ...g, cover: media(g.cover), hero: media(g.hero), logo: media(g.logo), icon: media(g.icon)
      }));
      if (lib.sessions) sessions = lib.sessions;
    } catch (e) { console.warn('demo data failed', e); }
  };

  const scanItems = (source) => [
    { key: source + '1', name: 'Black Myth: Wukong', exePath: 'D:\\Games\\BlackMythWukong\\b1-Win64-Shipping.exe', size: 128849018880, cover: null, existing: false, source },
    { key: source + '2', name: 'ELDEN RING', exePath: 'D:\\Games\\ELDEN RING\\eldenring.exe', size: 64424509440, cover: null, existing: false, source },
    { key: source + '3', name: 'Cyberpunk 2077', exePath: 'D:\\Games\\Cyberpunk 2077\\Cyberpunk2077.exe', size: 96636764160, cover: null, existing: false, source },
    { key: source + '4', name: 'ARC Raiders', exePath: 'D:\\Games\\ARC Raiders\\PioneerGame.exe', size: 88516272984, cover: null, existing: true, source }
  ];

  const state = () => ({
    type: 'state',
    data: {
      games: empty ? [] : games,
      settings: { accent: 'lime', sort: 'recent', minimizeOnLaunch: false, language: forcedLang || 'auto', checkUpdates: true, onboarded: !!dataBase || !empty },
      version: '1.5.0',
      dataDir: 'C:\\Users\\fezir\\AppData\\Roaming\\Orbit',
      steam: true,
      repo: 'https://github.com/feziriwe-f1/orbit-launcher',
      update: null,
      sessions
    }
  });

  return {
    handle(cmd, extra) {
      if (cmd === 'ready') { boot().then(() => onMessage(state())); return; }
      if (cmd === 'scan') {
        const source = (extra && extra.source) || 'steam';
        if (source === 'folder') { onMessage({ type: 'scan', source, items: [], cancelled: true }); return; }
        setTimeout(() => onMessage({ type: 'scan', source, items: scanItems(source) }), 450);
        return;
      }
      if (cmd === 'loadShots') {
        const g = games.find(x => x.id === (extra && extra.id));
        const art = g && (g.cover || g.hero);
        const items = art ? [0, 1, 2, 3].map(i => ({
          file: art, thumb: art, takenAt: Date.now() - i * 5400000, size: 1400000, w: 2560, h: 1440
        })) : [];
        setTimeout(() => onMessage({ type: 'shots', gameId: extra.id, items }), 120);
        return;
      }
      if (cmd === 'launch' || cmd === 'addGames') { toast('Works only inside the ORBIT app', 'info'); return; }
      if (['addScanned', 'saveSettings', 'update', 'drag', 'focus', 'minimize', 'maximize',
        'openFolder', 'openDataDir', 'clearCover', 'setCover', 'fetchArt', 'openUrl', 'checkUpdate', 'tray'].includes(cmd)) return;
    }
  };
})();

/* deep links: index.html#game=<id> | #import | #settings */
function applyRoute() {
  const h = location.hash.replace(/^#/, '');
  if (!h) return;
  const [key, value] = h.split('=');
  if (key === 'game' && value) {
    const id = decodeURIComponent(value);
    if (S.games.some(g => g.id === id)) { S.detailId = id; render(); }
    else S.pendingGame = id;
  } else if (key === 'stats') { S.screen = 'stats'; S.detailId = null; render(); }
  else if (key === 'import') setTimeout(() => openImportModal('steam'), 60);
  else if (key === 'settings') setTimeout(openSettings, 60);
  else if (key === 'welcome') setTimeout(openWelcome, 60);
}
window.addEventListener('hashchange', () => { S.detailId = null; applyRoute(); render(); });

bridge.send('ready');
setTimeout(applyRoute, 120);
