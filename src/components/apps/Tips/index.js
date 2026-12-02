"use client";
import { useMemo, useState } from "react";
import {
  AppWindow, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Compass, FolderOpen,
  Globe, Keyboard, Lightbulb, Lock, MousePointerClick, Music, Play, Search, Sparkles,
  Store, TerminalSquare, Images, ListChecks,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";

/* ================= Tips — collections, search, saved bookmarks ============
   The tip catalogue is static content (like the TV catalogue): tips about
   using THIS portfolio Mac, plus macOS-style tips for its simulated apps.
   Bookmarks persist in the shared store (`tipsState` slice, persisted.js).
   Framework strings are bilingual via i18n; tip content stays English,
   like the other apps' content. */
const COLLECTIONS = [
  { id: "getting-started", name: "Getting Started", icon: Sparkles, color: "#f59e0b" },
  { id: "finder-files", name: "Finder & Files", icon: FolderOpen, color: "#3b82f6" },
  { id: "shortcuts", name: "Shortcuts & Gestures", icon: Keyboard, color: "#a855f7" },
  { id: "apps", name: "Apps on This Mac", icon: AppWindow, color: "#22c55e" },
];
const colById = (id) => COLLECTIONS.find((c) => c.id === id);

const TIPS = [
  { id: "welcome", col: "getting-started", icon: Sparkles, featured: true, title: "Welcome to Rizqi's Mac",
    body: "This isn't a screenshot of a Mac — it's a working one, in your browser. Drag windows by their title bars, use the traffic-light buttons to close, minimise and zoom, open apps from the Dock or Launchpad, and right-click things to see what they can do. Everything you change — files, notes, contacts, reminders — is saved on this Mac and survives a reload." },
  { id: "browse-like-a-mac", col: "getting-started", icon: Compass, title: "Browse like a Mac",
    body: "Finder is a real file browser: sidebar favourites, icon / list / column / gallery views, search, Quick Look (right-click a file) and Get Info. Try opening the Applications folder and double-clicking an app — it launches, just like the real thing." },
  { id: "lock-screen", col: "getting-started", icon: Lock, title: "Lock, sleep and unlock",
    body: "Use the Apple menu to Sleep or Lock this Mac. On the lock screen, any password works — even a single character — because this is a demo. Settings → Lock Screen lets you choose when a password is required after sleep, and whether the hint and your photo are shown." },
  { id: "language", col: "getting-started", icon: Globe, title: "Switch language: English / Bahasa Indonesia",
    body: "This Mac speaks two languages. Open Settings → General → Language & Region to switch the whole interface between English and Bahasa Indonesia — or tap the globe circle in Control Center, right next to Focus, to toggle instantly. App content (notes, emails, files) stays as written, exactly like a real Mac." },
  { id: "right-click-finder", col: "finder-files", icon: MousePointerClick, title: "Right-click in Finder",
    body: "Right-click any file in Finder for Open, Quick Look, Get Info, Set as Wallpaper, New Folder and Move to Trash. Trashed files really move: the Trash app fills up and the Dock's Trash icon changes. Empty the Trash to delete them for good." },
  { id: "finder-create", col: "finder-files", icon: FolderOpen, title: "Create, rename and drag files",
    body: "In Finder you can create folders (right-click → New Folder, then rename inline), rename files, and drag items between folders — including onto the sidebar — in list, column and gallery views. Your file system is shared with Terminal and persists across reloads." },
  { id: "terminal-fs", col: "finder-files", icon: TerminalSquare, title: "Terminal fan?",
    body: "Terminal shares Finder's file system — and changes persist: try `ls`, `cd Projects`, `mkdir Test`, `cat README.md`, `neofetch`. Files you create in Terminal show up in Finder, and vice versa. Undo everything via Settings → General → About → Reset demo data." },
  { id: "spotlight", col: "shortcuts", icon: Search, title: "⌘K / Ctrl-K opens Spotlight",
    body: "Press ⌘K (or Ctrl-K), or click the magnifier in the menu bar, to open Spotlight. It searches apps, projects, files, photos and notes from the live state of this Mac — and pressing Enter opens the result right where it lives: Finder at the file, Photos in the viewer, Notes with the note selected." },
  { id: "mission-control", col: "shortcuts", icon: AppWindow, title: "Mission Control with F3",
    body: "Press F3 (or Ctrl+↑, or the Mission Control tile in Launchpad) to see every open window at once as thumbnails — minimised windows included. Click a thumbnail to jump straight to that window. Window positions are never disturbed; it's a view, not a rearrangement." },
  { id: "control-center", col: "shortcuts", icon: Sparkles, title: "Control Center runs the show",
    body: "Click the toggles in the top-right of the menu bar to open Control Center: Wi-Fi, Bluetooth, Focus, Dark Mode and brightness all really work. The Now Playing tile controls the Music app even when its window is closed — playback lives in the Mac, not in the window." },
  { id: "music", col: "apps", icon: Music, title: "Music keeps playing",
    body: "Start a track in Music, close the window, and it keeps playing — play, pause and skip from Control Center's Now Playing tile. The demo library uses generative WebAudio, so there are no audio files to load." },
  { id: "photos", col: "apps", icon: Images, title: "Photos: favourites and wallpapers",
    body: "Photos uses the Library view, like macOS Tahoe. Favourite the shots you like, browse Rizqi's real albums (field work, Jombang, pets and more), and right-click any photo to set it as this Mac's wallpaper." },
  { id: "tv", col: "apps", icon: Play, title: "TV plays real trailers",
    body: "The TV app fetches a real catalogue at runtime — real titles and posters — and Watch Trailer plays the actual trailer. Add shows to Up Next and mark them Owned; both lists persist on this Mac." },
  { id: "app-store", col: "apps", icon: Store, title: "App Store: GET, then OPEN",
    body: "The App Store carries 20 real Mac apps with official artwork. Tap GET and watch it install with a progress ring; installed apps appear in Launchpad and reopen their product page. The Updates tab (and its Dock-style badge) tracks apps with a new version waiting." },
  { id: "reminders", col: "apps", icon: ListChecks, title: "Reminders that stay on track",
    body: "Reminders has smart lists — Today (including overdue), Scheduled, All and Completed — plus your own lists with due dates. Everything is saved on this Mac, and Contacts works the same way: add, edit and delete people, organise them in groups, and they'll still be here after a reload." },
];
const tipById = (id) => TIPS.find((x) => x.id === id);

export function Tips() {
  const t = useT();
  const tipsState = useStore((s) => s.tipsState);
  const setTipsState = useStore((s) => s.setTipsState);
  const [view, setView] = useState("all"); // all | saved | col:<id>
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const saved = tipsState.saved;
  const isSaved = (id) => saved.includes(id);
  const toggleSaved = (id) => setTipsState({ saved: isSaved(id) ? saved.filter((x) => x !== id) : [...saved, id] });

  const inView = view === "saved" ? TIPS.filter((x) => isSaved(x.id))
    : view.startsWith("col:") ? TIPS.filter((x) => x.col === view.slice(4)) : TIPS;
  const q = query.trim().toLowerCase();
  const shown = q ? inView.filter((x) => (x.title + " " + x.body).toLowerCase().includes(q)) : inView;
  const featured = TIPS.find((x) => x.featured);
  const openTip = openId ? tipById(openId) : null;
  const openIdx = openTip ? shown.findIndex((x) => x.id === openTip.id) : -1;
  const navList = openIdx >= 0 ? shown : TIPS;
  const navIdx = openTip ? navList.findIndex((x) => x.id === openTip.id) : -1;

  const title = view === "saved" ? t("tips.saved") : view.startsWith("col:") ? colById(view.slice(4))?.name : t("tips.allTips");

  const sideRow = (key, label, icon, n) => (
    <button key={key} onClick={() => { setView(key); setOpenId(null); }}
      className={`flex w-full items-center gap-2 px-2 py-[6px] rounded-md text-[13px] ${view === key && !openId ? "bg-amber-500/20 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
      <span className="text-amber-500">{icon}</span>
      <span className="flex-1 text-left truncate">{label}</span>
      {n != null && <span className="opacity-40 text-[11px]">{n}</span>}
    </button>
  );

  const bookmarkBtn = (tip, cls = "") => (
    <button onClick={(e) => { e.stopPropagation(); toggleSaved(tip.id); }} title={isSaved(tip.id) ? t("tips.unsave") : t("tips.save")}
      aria-label={isSaved(tip.id) ? t("tips.unsave") : t("tips.save")} className={`shrink-0 hover:opacity-80 ${cls}`}>
      {isSaved(tip.id) ? <BookmarkCheck size={16} className="text-amber-500" /> : <Bookmark size={16} className="opacity-40" />}
    </button>
  );

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same as Finder/Mail/Reminders. */}
      <aside className="w-44 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
          <div className="px-2 pb-1.5 flex items-center gap-1.5 font-semibold text-[13px]"><Lightbulb size={14} className="text-amber-500" />{t("tips.title")}</div>
          {sideRow("all", t("tips.allTips"), <Lightbulb size={14} />, TIPS.length)}
          {sideRow("saved", t("tips.saved"), <Bookmark size={14} />, saved.length)}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("tips.collections")}</div>
          {COLLECTIONS.map((c) => sideRow(`col:${c.id}`, c.name, <c.icon size={14} />, TIPS.filter((x) => x.col === c.id).length))}
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-md px-2 py-1.5 mt-3">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setOpenId(null); }} placeholder={t("tips.searchPlaceholder")}
              className="bg-transparent outline-none w-full text-[13px]" />
          </label>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {openTip ? (
          <div className="p-5 max-w-xl">
            <button onClick={() => setOpenId(null)} className="flex items-center gap-1 text-[13px] text-[#0a84ff] hover:opacity-80 mb-3">
              <ChevronLeft size={14} /> {t("tips.backToList")}
            </button>
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl grid place-items-center text-white shrink-0" style={{ background: colById(openTip.col)?.color }}>
                <openTip.icon size={20} />
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold leading-snug">{openTip.title}</h2>
                <div className="text-[11px] opacity-50">{colById(openTip.col)?.name}</div>
              </div>
              {bookmarkBtn(openTip, "pt-1")}
            </div>
            <p className="mt-4 leading-relaxed opacity-80 text-[13.5px]">{openTip.body}</p>
            <div className="flex items-center gap-2 mt-6 pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
              <button disabled={navIdx <= 0} onClick={() => setOpenId(navList[navIdx - 1].id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px] disabled:opacity-30">
                <ChevronLeft size={13} /> {t("tips.previous")}
              </button>
              <span className="text-[12px] opacity-50">{t("tips.of", { a: navIdx + 1, b: navList.length })}</span>
              <button disabled={navIdx >= navList.length - 1} onClick={() => setOpenId(navList[navIdx + 1].id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px] disabled:opacity-30 ml-auto">
                {t("tips.next")} <ChevronRight size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <h2 className="text-xl font-bold mb-3">{title}</h2>
            {view === "all" && !q && featured && (
              <div onClick={() => setOpenId(featured.id)} role="button" className="block w-full text-left rounded-2xl p-5 mb-4 text-white bg-gradient-to-br from-amber-400 to-orange-500 shadow-md hover:opacity-95 cursor-pointer">
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{t("tips.featured")}</span>
                  {bookmarkBtn(featured)}
                </div>
                <div className="flex items-center gap-2 mt-1 text-lg font-semibold"><featured.icon size={19} />{featured.title}</div>
                <p className="text-[13px] opacity-90 mt-1 line-clamp-2">{featured.body}</p>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium mt-2">{t("tips.readTip")} <ChevronRight size={12} /></span>
              </div>
            )}
            {shown.length === 0 && (
              <div className="p-4 text-center opacity-40 text-[13px]">{view === "saved" && !q ? t("tips.noSaved") : t("tips.noResults")}</div>
            )}
            {shown.map((tip) => (
              <div key={tip.id} onClick={() => setOpenId(tip.id)}
                className="group flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5 cursor-pointer">
                <span className="w-9 h-9 rounded-[10px] grid place-items-center text-white shrink-0" style={{ background: colById(tip.col)?.color }}>
                  <tip.icon size={16} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{tip.title}</div>
                  <div className="text-xs opacity-60 truncate">{tip.body}</div>
                </div>
                {bookmarkBtn(tip)}
                <ChevronRight size={14} className="opacity-30 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
