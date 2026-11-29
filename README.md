# macOS Portfolio — Rizqi

**Rizqi — Freelance Vibe Engineer.** *"Just Do It."*

A portfolio website that runs as a full macOS-style desktop in the browser: glass menu bar with a live clock, draggable/resizable windows, a magnifying Dock, Launchpad, Spotlight, Control Center, desktop widgets, and 24 working apps — Finder, Safari, Terminal, Music, Siri, and more.

> This is an **original implementation** written for Rizqi. It is *inspired by* [kuldeeprajput-dev/macos-portfolio](https://github.com/kuldeeprajput-dev/macos-portfolio) (MIT License) — the tech stack and app set follow that reference, but no code was copied and this is not a fork. The macOS interface design is inspired by Apple.

## Tech Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| Language | JavaScript (no TypeScript) |
| Styling | Tailwind CSS 4 |
| Animation | GSAP (window open animations; drag uses Pointer Events) |
| State | Zustand + Immer (window manager & desktop settings store) |
| App Icons | MacTahoe icon theme by vinceliuice (GPL-3.0), SVG files in `public/icons/` |
| UI Glyphs | Lucide React (menu bar, window controls, sliders — small functional glyphs only) |
| Dates | Day.js |
| Utilities | clsx |

Notes on equivalents: instead of the heavy `xterm.js` and `react-pdf` packages, the Terminal and Resume are lightweight custom components with the same user-facing behavior (working terminal commands; a print-friendly HTML résumé with a Print/PDF button). This keeps `npm install` and the production build fast and reliable.

## Apps (24)

Finder · Safari · Mail · Photos · Music · Terminal · Notes · Calendar · Calculator · Weather (static fallback data) · Maps (OpenStreetMap embed of Jakarta, degrades gracefully offline) · Resume · Settings · Siri (local rule-based assistant) · Clock (live clock + stopwatch) · App Store · Contacts · Reminders · Messages · TV · Podcasts · Stocks (demo data) · Tips · Trash (empty-able)

## Realistic apps, not panels

The apps behave like their real macOS counterparts, and the portfolio content lives
*inside* those experiences (as files, web pages and messages) instead of on static
"about" pages:

- **Finder** is a real file browser over a small virtual file system (seeded in `src/constants/fs.js`, held as live shared state in the store — see *Persistence* below):
  home folder `rizqi` (Desktop, Documents, Downloads, Projects with the 4 project folders —
  each with README, screenshots and a case study — Pictures, Music, Movies, Applications),
  Macintosh HD and iCloud Drive. Sidebar with Favorites (AirDrop, Recents, Applications,
  Desktop, Documents, Downloads, Projects), Locations and colored Tags; back/forward history;
  **Icon, List (sortable Name/Date/Size/Kind columns), Column and Gallery views**; a working
  Search that filters the current folder's subtree; single-click select, double-click open;
  **Quick Look** previews for text/images, PDFs open the Resume, audio opens Music;
  right-click menu (Open, Quick Look, Get Info, **Rename**, Set as Wallpaper, **Move to Trash** — which
  really fills the Trash and the Dock icon); files can also be **dragged onto a folder**
  (Icon/List views) to move them there; Get Info panel; path bar + status bar
  ("N items, 211.46 GB available"). About Me is a text file on the Desktop and in Documents.
- **Safari** has real tabs (open/close, per-tab back/forward history), a bookmarks bar and an
  address bar that resolves pages: `rizqi.dev` is the portfolio site, each project has its own
  case-study page (e.g. `nusashop.rizqi.dev`, or just type a project name), socials show a
  placeholder page, and unknown URLs get Safari's "can't open the page" error.
- **Mail** is a three-pane client: mailboxes (Inbox/Sent/Drafts/Junk/Trash with unread counts),
  message list with unread dots, reading pane, search — and composing a message really "sends"
  it into Sent.
- **Notes** has folders, a live note list (title = first line, date, snippet), an editor that
  updates the list as you type, search, and new/delete. Notes persist across reloads.
- **Music** mirrors Apple Music (Listen Now / Browse / Radio / Library sidebar, album grid)
  with a bottom player bar: progress advances, tracks auto-advance, play/pause/next/previous —
  and the progress bar is clickable/draggable to seek. Audio is still generative WebAudio.
- **Photos** has a Library/Favorites/Albums sidebar, a grid, and a full viewer with favorite
  hearts and "Set as Wallpaper".
- **Terminal** is a shell over the *same* virtual file system as Finder — literally the
  same store state, so changes show up in both directions instantly: `pwd`, `ls`, `cd`,
  `cat` (reads the actual virtual files), plus write commands `mkdir`, `touch`, `mv` and
  `rm [-r]` (which moves files to the Trash, just like Finder), `echo`, `date`, `whoami`,
  and the portfolio commands (`about`, `projects`, `skills`, `socials`, `neofetch`,
  `open <app>`, `clear`, `reset-demo`). Prompt: `rizqi@MacBook-Pro` with the current path.
- **Calendar** shows the real current month with a mini-month and calendar list in the
  sidebar; click a day to see its events and add your own — events can also be edited
  (title, time, calendar) or deleted from the day panel, and they persist across reloads.
- **Messages** has a conversation list and threads; send a message and you get an automatic reply.
- **Settings** is a full macOS Tahoe System Settings rebuild: a searchable sidebar with
  21 panes (Wi-Fi with a working network list/toggle, Bluetooth, Network, Battery with the
  real level from the Battery API, General, Accessibility, Appearance that really applies
  Light/Dark, Desktop & Dock, Displays, Menu Bar, Siri, Spotlight, Wallpaper that really
  changes the desktop, Notifications, Sound, Focus that syncs with Control Center, Screen
  Time, Lock Screen, Privacy & Security, Keyboard, Trackpad) and a General pane with 8
  clickable sub-pages (About, Software Update, Storage, AppleCare & Warranty, AirDrop &
  Continuity, AutoFill & Passwords, Date & Time, Language & Region). About lives at
  Settings → General → About (Mac info + "Reset demo data").
- **About This Mac** is a separate classic window from the Apple menu (MacBook Pro photo,
  Processor / Graphics / Memory / Startup disk / Serial number / macOS, "More Info..." opens
  Settings → General → About). The app-name menu → **About ⟨App⟩** instead opens a small
  per-app panel with that app's own icon, name and version (`APP_INFO` in
  `src/constants/data.js`) — never the About This Mac window.

Desktop features: boot screen, per-app menu bar title, live battery indicator (Battery API, with fallback), Control Center (brightness slider that really dims the screen, Dark Mode, Wi-Fi / Bluetooth / Focus / AirDrop toggles), right-click desktop menu with wallpaper switching, Spotlight search (Ctrl/⌘ K), and a mobile layout with a tap-friendly Dock.

## Persistence & the shared file system

There is exactly **one** virtual file system: the seed trees in `src/constants/fs.js`
are loaded into the Zustand store (`fsRoot` / `icloudRoot`), and both Finder and
Terminal read and write that state — rename a file in Finder and `ls` in Terminal
agrees; `mkdir` in Terminal and the folder appears in Finder. Move to Trash (Finder)
and `rm` (Terminal) file entries into the same Trash the Dock icon and Trash app show;
Empty Trash deletes them from the file system for good.

Everything a visitor can change — the file system (renames, moves, new/deleted
files, trash contents), Notes and Calendar events — is saved to `localStorage`
under one versioned key, `rizqi-mac-state-v1` (`src/store/persisted.js`), and
restored on the next visit. Corrupt or missing data falls back to the in-code seeds.

To start over: **Settings → General → About → "Reset demo data"**, or `reset-demo` in
Terminal. Both clear the storage key and restore the seeded files, notes,
calendar events and trash.

## Siri & Groq (optional)

The built-in Siri assistant is **local and rule-based**: it answers questions about Rizqi, his projects, skills and contact details, and can open apps ("open Terminal"). No API key is required and nothing leaves the browser.

To upgrade Siri to a Groq-powered assistant later, copy `.env.example` to `.env.local` and set `GROQ_API_KEY` — see `.env.example`. No key is bundled with this project.

## Run Locally

Requires Node.js 20.9 or later (developed on Node 24).

```bash
npm install
npm run dev
```

Open http://localhost:3000

Production:

```bash
npm run build
npm run start
```

## Deploy (Vercel)

1. Push this folder to a GitHub repository.
2. In [Vercel](https://vercel.com), "Add New Project" and import the repo — the Next.js preset is detected automatically.
3. (Optional) Add `GROQ_API_KEY` / `SITE_URL` environment variables.
4. Deploy. No other configuration is needed; the site is a single-page client experience.

## Content

Identity, the 4 portfolio projects and all social links (Instagram, Facebook, WhatsApp, GitHub, Telegram) are **dummy placeholders** in `src/constants/data.js` — edit that one file to make them real.

## Icon Pack & Credits

All app icons (Dock, Launchpad, desktop icons, window titles, Spotlight) come from the
**MacTahoe icon theme** by [vinceliuice](https://github.com/vinceliuice/MacTahoe-icon-theme),
licensed under the **GNU General Public License v3.0 (GPL-3.0)**. The full license text ships
with the icons at `public/icons/MacTahoe-LICENSE`. Icons are rendered as plain `<img>` tags
(no `next/image`) so the site stays static-export friendly. Small functional UI glyphs
(window traffic-light symbols, menu-bar Wi-Fi/battery, Control Center sliders) remain
Lucide — the icon pack has no equivalents for those.

Mapping (project file in `public/icons/` ← file in the MacTahoe repo's `src/`):

| App | Project icon | MacTahoe source |
| --- | --- | --- |
| Finder | finder.svg | apps/scalable/file-manager.svg |
| Safari | safari.svg | apps/scalable/safari.svg |
| Mail | mail.svg | apps/scalable/internet-mail.svg |
| Photos | photos.svg | apps/scalable/shotwell.svg |
| Music | music.svg | apps/scalable/gnome-music.svg |
| Terminal | terminal.svg | apps/scalable/terminal.svg |
| Notes | notes.svg | apps/scalable/text-editor.svg |
| Calendar | calendar.svg | apps/scalable/calendar.svg |
| Calculator | calculator.svg | apps/scalable/calc.svg |
| Weather | weather.svg | apps/scalable/indicator-weather.svg |
| Maps | maps.svg | apps/scalable/gnome-maps.svg |
| Resume | resume.svg | mimes/scalable/application-pdf.svg |
| Settings | settings.svg | apps/scalable/preferences-system.svg |
| Siri | siri.svg | devices/scalable/audio-input-microphone.svg (closest match — the pack has no Siri/assistant icon; a microphone fits the voice assistant) |
| Clock | clock.svg | apps/scalable/io.github.lainsce.Khronos.svg (time-tracker clock icon — no generic Clock app icon in the pack) |
| App Store | appstore.svg | apps/scalable/softwarecenter.svg |
| Contacts | contacts.svg | apps/scalable/addressbook.svg |
| Reminders | reminders.svg | apps/scalable/gnome-todo.svg |
| Messages | messages.svg | apps/scalable/simplex-chat.svg (generic chat-app icon — no Messages icon in the pack) |
| TV | tv.svg | apps/scalable/org.gnome.Totem.svg |
| Podcasts | podcasts.svg | apps/scalable/accessories-podcast.svg |
| Stocks | stocks.svg | apps/scalable/se.sjoerd.Graphs.svg (chart icon — no stocks app icon in the pack) |
| Tips | tips.svg | apps/scalable/help.svg |
| Trash | trash.svg / trash-full.svg | places/scalable/user-trash.svg / user-trash-full.svg |
| Launchpad | launchpad.svg | apps/scalable/view-app-grid.svg |
| Folder / File / HD (utility) | folder.svg / file.svg / harddisk.svg | places/scalable/folder.svg / mimes/scalable/text-x-generic.svg / devices/scalable/drive-harddisk.svg |

## Credits

- App icons: [MacTahoe icon theme](https://github.com/vinceliuice/MacTahoe-icon-theme) by vinceliuice (GPL-3.0) — see "Icon Pack & Credits" above
- Stack & app-set inspiration: [kuldeeprajput-dev/macos-portfolio](https://github.com/kuldeeprajput-dev/macos-portfolio) (MIT)
- Menu bar composition (items, order and dropdown contents) adapted from [kuldeeprajput-dev/macos-portfolio](https://github.com/kuldeeprajput-dev/macos-portfolio) (MIT), reimplemented in this project's own code
- Interface design inspiration: Apple macOS
- Map data: © OpenStreetMap contributors
