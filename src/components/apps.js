"use client";
import { cloneElement, useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  CloudSun, Lightbulb, Play, Pause, SkipBack, SkipForward, Printer, Send, Check, Plus, Search, ExternalLink,
  ChevronLeft, ChevronRight, ChevronUp, ChevronDown, LayoutGrid, List as ListIcon, Columns3, Images, X, Heart, Star,
  Wifi, Bluetooth, Info, Trash2, FolderOpen, Eye, EyeOff, RotateCw, Bookmark, Share, Lock, Globe, Pencil, Home,
  PanelLeft, Copy, Minus, Download, History, Camera, Layers, RectangleHorizontal, Map as MapIcon,
  Pin, Route, BookOpen, MapPin, TrainFront, Hospital, MoonStar, Trees, Droplets, Mountain, Store, Sprout,
  Building2, Landmark, Navigation, Compass, Phone, ThumbsUp, Ellipsis, CreditCard, Users, Car, Clock,
} from "lucide-react";
import { ME, SOCIALS, PROJECTS, SKILLS, WALLPAPERS, TRACKS, appInfo, folderFilter } from "@/constants/data";
import { useNgoroWeather, wmoInfo } from "@/lib/weather";
import { HOME_PATH, nodeAt, walkFiles, TAG_COLORS } from "@/constants/fs";
import { useStore } from "@/store/useStore";
import TrackArt from "./TrackArt";
import AppleLogo from "./AppleLogo";
import Avatar from "./Avatar";
import { SettingsApp, AboutMacApp } from "./Settings";
import "leaflet/dist/leaflet.css";

export const APPS = [
  { id: "finder", title: "Finder", icon: "/icons/finder.svg", color: "bg-gradient-to-b from-sky-400 to-blue-600", w: 1020, h: 640 },
  { id: "safari", title: "Safari", icon: "/icons/safari.svg", color: "bg-gradient-to-b from-cyan-400 to-blue-500", w: 900, h: 580 },
  { id: "mail", title: "Mail", icon: "/icons/mail.svg", color: "bg-gradient-to-b from-blue-400 to-indigo-500", w: 880, h: 540 },
  { id: "photos", title: "Photos", icon: "/icons/photos.svg", color: "bg-gradient-to-b from-amber-300 to-rose-400", w: 900, h: 560 },
  { id: "music", title: "Music", icon: "/icons/music.svg", color: "bg-gradient-to-b from-rose-400 to-red-500", w: 800, h: 540 },
  { id: "terminal", title: "Terminal", icon: "/icons/terminal.svg", color: "bg-gradient-to-b from-neutral-600 to-neutral-900", w: 720, h: 480 },
  { id: "notes", title: "Notes", icon: "/icons/notes.svg", color: "bg-gradient-to-b from-yellow-300 to-amber-400", w: 760, h: 480 },
  { id: "calendar", title: "Calendar", icon: "/icons/calendar.svg", color: "bg-gradient-to-b from-rose-400 to-red-500", w: 840, h: 540 },
  { id: "calculator", title: "Calculator", icon: "/icons/calculator.svg", color: "bg-gradient-to-b from-neutral-500 to-neutral-800", w: 360, h: 480 },
  { id: "weather", title: "Weather", icon: "/icons/weather.svg", color: "bg-gradient-to-b from-sky-400 to-indigo-500", w: 620, h: 480 },
  { id: "maps", title: "Maps", icon: "/icons/maps.svg", color: "bg-gradient-to-b from-emerald-400 to-teal-600", w: 760, h: 520 },
  { id: "resume", title: "Resume", icon: "/icons/resume.svg", color: "bg-gradient-to-b from-slate-400 to-slate-600", w: 700, h: 560 },
  { id: "settings", title: "Settings", icon: "/icons/settings.svg", color: "bg-gradient-to-b from-neutral-400 to-neutral-600", w: 760, h: 580 },
  { id: "aboutmac", title: "About This Mac", icon: "/icons/harddisk.svg", color: "bg-gradient-to-b from-neutral-400 to-neutral-600", w: 330, h: 470, fixed: true, hideTitle: true },
  { id: "aboutapp", title: "About", icon: "/icons/finder.svg", color: "bg-gradient-to-b from-neutral-400 to-neutral-600", w: 300, h: 330, fixed: true, hideTitle: true },
  { id: "clock", title: "Clock", icon: "/icons/clock.svg", color: "bg-gradient-to-b from-neutral-600 to-black", w: 520, h: 420 },
  { id: "appstore", title: "App Store", icon: "/icons/appstore.svg", color: "bg-gradient-to-b from-blue-400 to-blue-600", w: 720, h: 480 },
  { id: "contacts", title: "Contacts", icon: "/icons/contacts.svg", color: "bg-gradient-to-b from-slate-400 to-slate-600", w: 620, h: 440 },
  { id: "reminders", title: "Reminders", icon: "/icons/reminders.svg", color: "bg-gradient-to-b from-orange-400 to-amber-500", w: 560, h: 440 },
  { id: "messages", title: "Messages", icon: "/icons/messages.svg", color: "bg-gradient-to-b from-green-400 to-emerald-500", w: 700, h: 460 },
  { id: "tv", title: "TV", icon: "/icons/tv.svg", color: "bg-gradient-to-b from-neutral-700 to-black", w: 680, h: 460 },
  { id: "podcasts", title: "Podcasts", icon: "/icons/podcasts.svg", color: "bg-gradient-to-b from-purple-400 to-purple-600", w: 620, h: 440 },
  { id: "stocks", title: "Stocks", icon: "/icons/stocks.svg", color: "bg-gradient-to-b from-neutral-600 to-neutral-900", w: 620, h: 440 },
  { id: "tips", title: "Tips", icon: "/icons/tips.svg", color: "bg-gradient-to-b from-yellow-300 to-amber-500", w: 560, h: 440 },
  { id: "trash", title: "Trash", icon: "/icons/trash.svg", color: "bg-gradient-to-b from-neutral-300 to-neutral-500", w: 560, h: 400 },
];
export const appById = (id) => APPS.find((a) => a.id === id);

/* App icons: MacTahoe icon theme by vinceliuice (GPL-3.0) — plain <img> so the
   project stays static-export friendly. See README "Icon Pack & Credits". */
export const AppIcon = ({ app, className = "" }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={app.icon} alt={app.title} draggable={false} className={className} />
);

const H = ({ children }) => <h2 className="text-lg font-semibold mb-2">{children}</h2>;
const open = (id) => { const a = appById(id); useStore.getState().openApp(id, a); };
const fmtDate = (iso) => (iso ? dayjs(iso).format("MMM D, YYYY") : "—");
export const fileIcon = (node, cls = "w-10 h-10", style) => node.t === "dir"
  ? <img src="/icons/folder.svg" alt="" draggable={false} className={cls} style={style} />
  : node.kind === "Application" && node.app
    ? <img src={appById(node.app)?.icon || "/icons/file.svg"} alt="" draggable={false} className={cls} style={style} />
    : node.pdf
      ? <img src="/icons/resume.svg" alt="" draggable={false} className={cls} style={style} />
      : node.kind === "PNG Image"
        ? <img src="/icons/photos.svg" alt="" draggable={false} className={cls} style={style} />
        : <img src="/icons/file.svg" alt="" draggable={false} className={cls} style={style} />;

/* ================= Finder — a real little Finder over a virtual FS ================= */
const F_HOME = { type: "dir", root: "fs", path: HOME_PATH };
function Finder() {
  /* The file system lives in the shared store: Finder, Terminal and every
     other window read/write the same trees, and changes persist (localStorage). */
  const fsTree = useStore((s) => s.fsRoot);
  const icloudTree = useStore((s) => s.icloudRoot);
  /* Appearance prefs: folder tint (hue-rotate approximation of the chosen
     folder colour over the blue MacTahoe folder) + sidebar icon size. */
  const prefs = useStore((s) => s.prefs);
  const folderTint = folderFilter(prefs.folderColor);
  const fIcon = (node, cls, style) => fileIcon(node, cls,
    node.t === "dir" && folderTint !== "none" ? { ...style, filter: folderTint } : style);
  const sb = { small: { py: 4, font: 12.5, icon: 13 }, medium: { py: 6, font: 13, icon: 15 }, large: { py: 8, font: 13.5, icon: 17 } }[prefs.sidebarSize]
    || { py: 6, font: 13, icon: 15 };
  const fsRename = useStore((s) => s.fsRename);
  const fsMove = useStore((s) => s.fsMove);
  const fsTrash = useStore((s) => s.fsTrash);
  const fsCreate = useStore((s) => s.fsCreate);
  const setWallpaper = useStore((s) => s.set);
  const [hist, setHist] = useState([F_HOME]);
  const [hi, setHi] = useState(0);
  const [view, setView] = useState("icon");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [sel, setSel] = useState(null); // full-path key of selected item
  const [quick, setQuick] = useState(null); // {node, path}
  const [info, setInfo] = useState(null);
  const [menu, setMenu] = useState(null); // {x,y,item}
  const [renaming, setRenaming] = useState(null); // path key being renamed
  const [renameVal, setRenameVal] = useState("");
  const [dragged, setDragged] = useState(null); // {node, path, root}
  const [dragOver, setDragOver] = useState(null); // path key of folder hovered while dragging
  const [zoneOver, setZoneOver] = useState(null); // drop-zone key: sidebar entry / a column / the current folder
  const [freshKey, setFreshKey] = useState(null); // path key of a just-created folder (its rename starts selected)
  const [iconSize, setIconSize] = useState(84); // icon-view size, driven by the status-bar slider
  const [recents, setRecents] = useState(() => [
    { root: "fs", path: [...HOME_PATH, "Documents", "About Me.txt"] },
    { root: "fs", path: [...HOME_PATH, "Desktop", "Resume.pdf"] },
  ]);
  const boxRef = useRef(null);
  const histRef = useRef(null);
  histRef.current = { hist, hi };
  const loc = hist[hi];
  const rootNode = loc.root === "icloud" ? icloudTree : fsTree;
  const curNode = loc.type === "dir" ? nodeAt(rootNode, loc.path) : null;
  const curName = loc.type === "dir" ? (loc.path.length === 0 ? rootNode.n : loc.path[loc.path.length - 1]) : loc.type === "recents" ? "Recents" : loc.type === "airdrop" ? "AirDrop" : "Tag";

  const keyOf = (path) => path.join("/");
  const treeOf = (root) => (root === "icloud" ? icloudTree : fsTree);
  const rawItems = useMemo(() => {
    let items = [];
    if (loc.type === "dir" && curNode) items = (curNode.kids || []).map((node) => ({ node, path: [...loc.path, node.n], root: loc.root || "fs" }));
    else if (loc.type === "recents") items = recents
      .map((r) => { const node = nodeAt(treeOf(r.root), r.path); return node ? { node, path: r.path, root: r.root } : null; })
      .filter(Boolean); // entries whose file was renamed/moved/trashed drop out
    else if (loc.type === "tag") items = [
      ...walkFiles(fsTree).map((x) => ({ ...x, root: "fs" })),
      ...walkFiles(icloudTree).map((x) => ({ ...x, root: "icloud" })),
    ].filter(({ node }) => node.tag === loc.tag);
    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc, recents, curNode, fsTree, icloudTree]);

  const searchResults = useMemo(() => {
    if (!query.trim() || loc.type !== "dir") return null;
    const q = query.toLowerCase();
    const base = loc.root === "icloud" ? icloudTree : fsTree;
    const start = nodeAt(base, loc.path);
    if (!start) return [];
    const found = [];
    const rec = (node, path) => (node.kids || []).forEach((k) => {
      const p = [...path, k.n];
      if (k.n.toLowerCase().includes(q)) found.push({ node: k, path: p, root: loc.root || "fs" });
      if (k.t === "dir") rec(k, p);
    });
    rec(start, loc.path);
    return found;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, loc, fsTree, icloudTree]);

  const items = useMemo(() => {
    const list = [...(searchResults ?? rawItems)];
    const val = (it) => sort.key === "date" ? it.node.mod || "" : sort.key === "size" ? it.node.size || "" : sort.key === "kind" ? (it.node.t === "dir" ? "Folder" : it.node.kind || "") : it.node.n.toLowerCase();
    list.sort((a, b) => {
      if (a.node.t !== b.node.t) return a.node.t === "dir" ? -1 : 1;
      const r = String(val(a)).localeCompare(String(val(b)), undefined, { numeric: true });
      return r * sort.dir;
    });
    return list;
  }, [searchResults, rawItems, sort]);

  const navigate = (next) => { setHist([...hist.slice(0, hi + 1), next]); setHi(hi + 1); setSel(null); setQuery(""); };
  const goDir = (root, path) => navigate({ type: "dir", root, path });
  const openItem = (it) => {
    if (!it) return;
    const { node, path } = it;
    const root = it.root || loc.root || "fs";
    if (node.t === "dir") { navigate({ type: "dir", root, path }); return; }
    setRecents((r) => [{ root, path }, ...r.filter((x) => x.root !== root || keyOf(x.path) !== keyOf(path))].slice(0, 12));
    if (node.pdf) open("resume");
    else if (node.app) open(node.app);
    else setQuick(it);
  };
  /* One-shot navigation requests from outside Finder (the desktop
     "About Me" icon, Spotlight file results): jump to the folder in the
     requested volume, then either open a file inside it exactly the way a
     double-click inside Finder would (openFile) or merely select an item
     (select — Spotlight's file results). Consumed once per nonce, cleared. */
  const finderRequest = useStore((s) => s.finderRequest);
  const storeSet = useStore((s) => s.set);
  const consumedNonce = useRef(0);
  useEffect(() => {
    if (!finderRequest || finderRequest.nonce === consumedNonce.current) return;
    consumedNonce.current = finderRequest.nonce;
    const { path, openFile, select } = finderRequest;
    const root = finderRequest.root === "icloud" ? "icloud" : "fs";
    const tree = root === "icloud" ? icloudTree : fsTree;
    const cur = histRef.current || { hist, hi };
    setHist([...cur.hist.slice(0, cur.hi + 1), { type: "dir", root, path }]);
    setHi(cur.hi + 1);
    setQuery("");
    setSel(select ? keyOf([...path, select]) : null);
    if (openFile) {
      const dir = nodeAt(tree, path);
      const node = dir && dir.kids ? dir.kids.find((k) => k.n === openFile) : null;
      if (node) openItem({ node, path: [...path, openFile], root });
    }
    storeSet({ finderRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finderRequest]);

  /* Move to Trash removes the node from the shared FS and files it under the
     store's trashItems — the Trash app and Dock icon see the same entry. */
  const moveToTrash = (it) => {
    fsTrash(it.root || loc.root || "fs", it.path);
    if (sel === keyOf(it.path)) setSel(null);
    setMenu(null);
  };
  // Rename: renames the node in the shared FS tree (like real Finder).
  const commitRename = (it) => {
    const name = renameVal.trim();
    setRenaming(null); setFreshKey(null);
    if (!it || !name || name === it.node.n) return;
    if (fsRename(it.root || loc.root || "fs", it.path, name)) {
      setSel(keyOf([...it.path.slice(0, -1), name]));
    }
  };
  /* New Folder (background context menu): like macOS, the folder is created
     in the shared FS right away as "untitled folder" (2, 3, … when taken),
     selected, and put straight into inline-rename with its name selected.
     Confirming the rename is just the regular commitRename above. */
  const newFolder = () => {
    setMenu(null);
    if (loc.type !== "dir" || !curNode || query.trim()) return;
    const root = loc.root || "fs";
    const taken = new Set((curNode.kids || []).map((k) => k.n));
    let name = "untitled folder";
    for (let i = 2; taken.has(name); i++) name = `untitled folder ${i}`;
    if (!fsCreate(root, loc.path, { n: name, t: "dir", mod: dayjs().format("YYYY-MM-DD"), kids: [] })) return;
    const p = [...loc.path, name];
    setSel(keyOf(p)); setRenaming(keyOf(p)); setRenameVal(name); setFreshKey(keyOf(p));
  };
  /* A just-created folder's rename field starts with its name selected
     (Finder behaviour) — the other views' fields only auto-focus. */
  useEffect(() => {
    if (renaming && freshKey && renaming === freshKey) {
      const el = boxRef.current?.querySelector("input[data-rename-input]");
      if (el) { el.focus(); el.select(); }
    }
  }, [renaming, freshKey]);
  // Drag & drop: move a file/folder into another folder (same volume only).
  const moveItem = (drag, destPath, destRoot) => {
    setDragged(null); setDragOver(null); setZoneOver(null);
    if (!drag || drag.root !== destRoot) return;
    if (fsMove(drag.root, drag.path, destPath)) {
      setSel(keyOf([...destPath, drag.node.n]));
    }
  };
  const onCtx = (e, it) => {
    e.preventDefault(); e.stopPropagation();
    const r = boxRef.current?.getBoundingClientRect();
    setMenu({ x: e.clientX - (r?.left || 0), y: e.clientY - (r?.top || 0), item: it || null });
    if (it) setSel(keyOf(it.path));
  };
  const sortBtn = (label, key, cls = "") => (
    <button onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))} className={`flex items-center gap-0.5 ${cls}`}>
      {label}{sort.key === key && (sort.dir === 1 ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
    </button>
  );

  /* Sidebar rows for real folders double as drag-drop targets: dragging an
     item over one highlights it, dropping moves the item into that folder
     (same moveItem rules as dropping on a folder in the main pane). Recents,
     AirDrop, Trash and Tags are NOT folders, so they never get a target. */
  const sideBtn = (label, icon, active, fn, drop) => {
    const sbKey = drop ? `sb:${drop.root}:${keyOf(drop.path)}` : null;
    const over = !!sbKey && zoneOver === sbKey;
    return (
      <button key={label} onClick={fn}
        onDragOver={drop ? (e) => { if (dragged && keyOf(dragged.path) !== keyOf(drop.path)) { e.preventDefault(); setZoneOver(sbKey); } } : undefined}
        onDragLeave={drop ? () => setZoneOver((z) => (z === sbKey ? null : z)) : undefined}
        onDrop={drop ? (e) => { e.preventDefault(); moveItem(dragged, drop.path, drop.root); } : undefined}
        style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font, ...(active ? { color: "var(--accent)" } : {}) }}
        className={`flex items-center gap-2 w-full text-left px-2 rounded-lg ${active ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"} ${over ? "ring-2 ring-inset ring-blue-500 bg-blue-500/10" : ""}`}>
        <span style={{ color: "var(--accent)" }}>
          {cloneElement(icon, icon.props && icon.props.src !== undefined ? { style: { width: sb.icon + 1, height: sb.icon + 1 } } : { size: sb.icon })}
        </span>{label}
      </button>
    );
  };
  const isDir = (root, path) => loc.type === "dir" && loc.root === root && keyOf(loc.path) === keyOf(path);

  const crumbs = loc.type === "dir" ? (loc.root === "icloud" ? ["iCloud Drive", ...loc.path] : loc.path.length === 0 ? ["Macintosh HD"] : loc.path) : [curName];

  return (
    <div ref={boxRef} className="relative flex h-full text-sm overflow-hidden bg-[#f5f5f7] dark:bg-[#1e1e1e]" onClick={() => menu && setMenu(null)} onContextMenu={(e) => onCtx(e, null)}>
      {/* Sidebar — floating rounded card, same treatment as Photos/Settings:
          Recents on top, then Favorites and Locations in the same order as
          a stock macOS sidebar. Scroll is clipped to the card. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col select-none">
        <div className="overflow-y-auto p-2.5 flex-1">
        {sideBtn("Recents", <RotateCw size={15} />, loc.type === "recents", () => navigate({ type: "recents", root: "fs", path: [] }))}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">Favorites</div>
        {sideBtn("Applications", <LayoutGrid size={15} />, isDir("fs", [...HOME_PATH, "Applications"]), () => goDir("fs", [...HOME_PATH, "Applications"]), { root: "fs", path: [...HOME_PATH, "Applications"] })}
        {sideBtn("Desktop", <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Desktop"]), () => goDir("fs", [...HOME_PATH, "Desktop"]), { root: "fs", path: [...HOME_PATH, "Desktop"] })}
        {sideBtn("Documents", <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Documents"]), () => goDir("fs", [...HOME_PATH, "Documents"]), { root: "fs", path: [...HOME_PATH, "Documents"] })}
        {sideBtn("Downloads", <ChevronDown size={15} />, isDir("fs", [...HOME_PATH, "Downloads"]), () => goDir("fs", [...HOME_PATH, "Downloads"]), { root: "fs", path: [...HOME_PATH, "Downloads"] })}
        {sideBtn("Projects", <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Projects"]), () => goDir("fs", [...HOME_PATH, "Projects"]), { root: "fs", path: [...HOME_PATH, "Projects"] })}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">Locations</div>
        {sideBtn("iCloud Drive", <CloudSun size={15} />, loc.root === "icloud", () => goDir("icloud", []), { root: "icloud", path: [] })}
        {sideBtn("rizqi", <Home size={15} />, isDir("fs", HOME_PATH), () => goDir("fs", HOME_PATH), { root: "fs", path: HOME_PATH })}
        {sideBtn("Macintosh HD", <img src="/icons/harddisk.svg" alt="" className="w-4 h-4" draggable={false} />, isDir("fs", []), () => goDir("fs", []), { root: "fs", path: [] })}
        {sideBtn("AirDrop", <Share size={15} />, loc.type === "airdrop", () => navigate({ type: "airdrop", root: "fs", path: [] }))}
        {sideBtn("Trash", <Trash2 size={15} />, false, () => open("trash"))}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">Tags</div>
        {Object.entries(TAG_COLORS).slice(0, 5).map(([name, hex]) => (
          <button key={name} onClick={() => navigate({ type: "tag", root: "fs", path: [], tag: name })}
            style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font }}
            className={`flex items-center gap-2 w-full text-left px-2 rounded-lg capitalize ${loc.type === "tag" && loc.tag === name ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: hex }} />{name}
          </button>
        ))}
        <p className="px-2 pt-4 text-[10px] leading-relaxed opacity-40">Rizqi&apos;s files live here — About Me, projects, résumé &amp; more, as real files.</p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-neutral-900/30">
        {/* Toolbar — Tahoe style: chevron pill group, folder name, segmented
            pill view switcher, sort pill, search pill. */}
        <div className="flex items-center gap-2.5 px-3 py-2 border-b border-black/[0.07] dark:border-white/[0.07] shrink-0">
          <div className="flex items-center rounded-full bg-black/[0.05] dark:bg-white/10 p-0.5 shrink-0">
            <button disabled={hi === 0} onClick={() => { setHi(hi - 1); setSel(null); }} className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/20 disabled:opacity-25 disabled:hover:bg-transparent" title="Back"><ChevronLeft size={16} /></button>
            <button disabled={hi >= hist.length - 1} onClick={() => { setHi(hi + 1); setSel(null); }} className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/20 disabled:opacity-25 disabled:hover:bg-transparent" title="Forward"><ChevronRight size={16} /></button>
          </div>
          <div className="font-semibold text-[15px] truncate mr-1">{searchResults ? `Searching “${curName}”` : curName}</div>
          <div className="flex-1" />
          <div className="hidden md:flex items-center rounded-full bg-black/[0.05] dark:bg-white/10 p-0.5 text-neutral-500 dark:text-neutral-300">
            {[[LayoutGrid, "icon"], [ListIcon, "list"], [Columns3, "column"], [Images, "gallery"]].map(([Icon, v]) => (
              <button key={v} title={v[0].toUpperCase() + v.slice(1)} onClick={() => setView(v)} className={`px-2.5 py-1 rounded-full ${view === v ? "bg-white dark:bg-white/25 shadow-sm text-neutral-800 dark:text-white" : "hover:bg-black/5 dark:hover:bg-white/5"}`}><Icon size={15} /></button>
            ))}
          </div>
          <div className="relative hidden lg:block shrink-0">
            <select value={sort.key} onChange={(e) => setSort({ key: e.target.value, dir: 1 })} className="appearance-none bg-black/[0.05] dark:bg-white/10 rounded-full text-xs pl-3 pr-7 py-1.5 outline-none cursor-pointer" title="Sort by">
              <option value="name">Name</option><option value="date">Date</option><option value="size">Size</option><option value="kind">Kind</option>
            </select>
            <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
          </div>
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-full px-3 py-1.5 w-44">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="bg-transparent outline-none w-full text-[13px]" />
            {query && <button onClick={() => setQuery("")}><X size={12} className="opacity-60" /></button>}
          </label>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto relative" onClick={() => setSel(null)}>
          {loc.type === "airdrop" && (
            <div className="h-full grid place-items-center text-center p-8">
              <div><Share size={44} className="mx-auto opacity-30 mb-3" />
                <div className="font-medium">AirDrop</div>
                <p className="opacity-60 mt-1">No people found nearby.<br />AirDrop lets you share instantly with people nearby — on a real Mac, anyway.</p></div>
            </div>
          )}
          {loc.type !== "airdrop" && items.length === 0 && (
            <div className="h-full grid place-items-center opacity-50 p-8 text-center">{searchResults ? `No results for “${query}”` : "This folder is empty."}</div>
          )}

          {/* Icon view */}
          {loc.type !== "airdrop" && view === "icon" && !searchResults && (
            <div className="grid gap-7 p-4 content-start" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${iconSize + 30}px, 1fr))` }}>
              {items.map((it) => (
                <button key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                  onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                  onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                  onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                  onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                  onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg ${dragOver === keyOf(it.path) ? "ring-2 ring-blue-500 bg-blue-500/10" : ""}`}>
                  {fIcon(it.node, "", { width: iconSize, height: iconSize })}
                  {renaming === keyOf(it.path) ? (
                    <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                      onBlur={() => commitRename(it)}
                      className="w-24 text-xs text-center px-1 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none" />
                  ) : (
                    <span style={sel === keyOf(it.path) ? { background: "var(--accent)" } : undefined} className={`text-xs leading-tight text-center px-1 rounded ${sel === keyOf(it.path) ? "text-white" : ""}`}>{it.node.n}</span>
                  )}
                  {it.node.tag && <span className="w-2 h-2 rounded-full -mt-0.5" style={{ background: TAG_COLORS[it.node.tag] }} />}
                </button>
              ))}
            </div>
          )}

          {/* List view (also used for search results / recents / tags) */}
          {loc.type !== "airdrop" && (view === "list" || !!searchResults || loc.type !== "dir") && !(view === "column" && loc.type === "dir") && !(view === "gallery" && loc.type === "dir") && (
            <table className="w-full text-[13px] border-collapse">
              <thead className="sticky top-0 bg-neutral-100/95 dark:bg-neutral-800/95 text-left text-xs opacity-90 z-10">
                <tr className="[&>th]:px-3 [&>th]:py-1.5 [&>th]:font-medium [&>th]:border-r [&>th]:border-black/5 dark:[&>th]:border-white/5">
                  <th>{sortBtn("Name", "name")}</th><th className="w-32">{sortBtn("Date Modified", "date")}</th>
                  <th className="w-20">{sortBtn("Size", "size")}</th><th className="w-32">{sortBtn("Kind", "kind")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                    onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                    onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                    onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                    onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                    onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                    style={sel === keyOf(it.path) ? { background: "var(--accent)" } : undefined}
                    className={`cursor-default ${dragOver === keyOf(it.path) ? "outline outline-2 outline-blue-500" : ""} ${sel === keyOf(it.path) ? "text-white" : i % 2 ? "bg-black/[0.025] dark:bg-white/[0.03]" : ""}`}>
                    <td className="px-3 py-[5px]"><span className="flex items-center gap-2">{fIcon(it.node, "w-5 h-5 shrink-0")}
                      {renaming === keyOf(it.path) ? (
                        <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                          onBlur={() => commitRename(it)}
                          className="bg-white dark:bg-neutral-800 ring-1 ring-blue-500 rounded px-1 outline-none text-[13px] w-44" />
                      ) : <span className="truncate">{it.node.n}</span>}
                      {it.node.tag && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: TAG_COLORS[it.node.tag] }} />}</span></td>
                    <td className="px-3 py-[5px] opacity-80">{fmtDate(it.node.mod)}</td>
                    <td className="px-3 py-[5px] opacity-80">{it.node.t === "dir" ? "—" : it.node.size}</td>
                    <td className="px-3 py-[5px] opacity-80">{it.node.t === "dir" ? "Folder" : it.node.kind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Column view */}
          {loc.type === "dir" && view === "column" && !searchResults && (
            <div className="flex h-full divide-x divide-black/[0.07] dark:divide-white/[0.07] overflow-x-auto">
              {(() => {
                const base = loc.path.length >= 2 ? loc.path.slice(0, 2) : [];
                const cols = [];
                for (let depth = base.length; depth <= loc.path.length; depth++) {
                  const p = loc.path.slice(0, depth);
                  const n = nodeAt(rootNode, p);
                  if (!n || n.t !== "dir") break;
                  cols.push({ p, kids: n.kids || [] });
                }
                return cols.map((col) => (
                  <div key={keyOf(col.p) || "root"}
                    onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver(`col:${keyOf(col.p)}`); } }}
                    onDragLeave={() => setZoneOver((z) => (z === `col:${keyOf(col.p)}` ? null : z))}
                    onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, col.p, loc.root); } }}
                    className={`w-52 shrink-0 overflow-auto py-1 ${zoneOver === `col:${keyOf(col.p)}` ? "bg-blue-500/10" : ""}`}>
                    {col.kids.map((k) => {
                      const kp = [...col.p, k.n];
                      const active = keyOf(loc.path) === keyOf(kp) || sel === keyOf(kp);
                      return (
                        <button key={k.n} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: k, path: kp, root: loc.root }); }}
                          onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                          onDragOver={(e) => { if (dragged && k.t === "dir" && keyOf(dragged.path) !== keyOf(kp)) { e.preventDefault(); setDragOver(keyOf(kp)); } }}
                          onDragLeave={() => setDragOver((d) => (d === keyOf(kp) ? null : d))}
                          onDrop={(e) => { e.preventDefault(); if (k.t === "dir") moveItem(dragged, kp, loc.root); }}
                          onClick={(e) => { e.stopPropagation(); setSel(keyOf(kp)); if (k.t === "dir") navigate({ type: "dir", root: loc.root, path: kp }); }}
                          onDoubleClick={() => openItem({ node: k, path: kp, root: loc.root })} onContextMenu={(e) => onCtx(e, { node: k, path: kp, root: loc.root })}
                          style={active && sel === keyOf(kp) ? { background: "var(--accent)" } : undefined}
                          className={`flex items-center gap-2 w-full text-left px-2.5 py-[5px] text-[13px] ${active && sel === keyOf(kp) ? "text-white" : keyOf(loc.path) === keyOf(kp) ? "bg-black/10 dark:bg-white/10" : ""} ${dragOver === keyOf(kp) ? "ring-2 ring-inset ring-blue-500 bg-blue-500/10" : ""}`}>
                          {fIcon(k, "w-4 h-4 shrink-0")}
                          {renaming === keyOf(kp) ? (
                            <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => { if (e.key === "Enter") commitRename({ node: k, path: kp, root: loc.root }); if (e.key === "Escape") setRenaming(null); }}
                              onBlur={() => commitRename({ node: k, path: kp, root: loc.root })}
                              className="flex-1 min-w-0 text-[13px] px-1 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none text-neutral-900 dark:text-white" />
                          ) : <span className="truncate flex-1">{k.n}</span>}
                          {k.t === "dir" && <ChevronRight size={12} className="opacity-50" />}
                        </button>
                      );
                    })}
                  </div>
                ));
              })()}
              {(() => {
                const it = items.find((x) => keyOf(x.path) === sel);
                if (!it || it.node.t === "dir") return null;
                return (
                  <div className="w-64 shrink-0 p-4 overflow-auto">
                    <div className="rounded-lg overflow-hidden mb-3">{it.node.css ? <div className="h-36" style={{ background: it.node.css }} /> : <div className="grid place-items-center py-4">{fIcon(it.node, "w-20 h-20")}</div>}</div>
                    <div className="font-semibold text-[13px] break-words">{it.node.n}</div>
                    <div className="text-xs opacity-60 mt-0.5">{it.node.t === "dir" ? "Folder" : it.node.kind} — {it.node.size || "—"}</div>
                    <div className="text-xs opacity-60">Modified {fmtDate(it.node.mod)}</div>
                    {it.node.content && <p className="text-xs opacity-75 mt-3 whitespace-pre-wrap line-clamp-[10]">{it.node.content}</p>}
                    <button onClick={() => openItem(it)} className="mt-3 px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs">Open</button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Gallery view */}
          {loc.type === "dir" && view === "gallery" && !searchResults && (
            <div className="flex flex-col h-full">
              <div onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver("cur"); } }}
                onDragLeave={() => setZoneOver((z) => (z === "cur" ? null : z))}
                onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, loc.path, loc.root); } }}
                className={`flex-1 grid place-items-center p-6 overflow-auto ${zoneOver === "cur" ? "bg-blue-500/5" : ""}`}>
                {(() => {
                  const it = items.find((x) => keyOf(x.path) === sel) || items[0];
                  if (!it) return <span className="opacity-50">No items</span>;
                  return (
                    <button draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                      onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                      onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                      onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                      onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                      onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                      className={`max-w-md w-full rounded-xl ${dragOver === keyOf(it.path) ? "ring-2 ring-blue-500 bg-blue-500/10" : ""}`}>
                      {it.node.css
                        ? <div className="h-56 rounded-xl shadow-lg" style={{ background: it.node.css }} />
                        : <div className="py-6">{fIcon(it.node, "w-36 h-36 mx-auto")}</div>}
                      {renaming === keyOf(it.path) ? (
                        <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                          onBlur={() => commitRename(it)}
                          className="mt-3 mx-auto block w-56 text-center font-medium px-2 py-0.5 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none text-neutral-900 dark:text-white" />
                      ) : <div className="mt-3 font-medium">{it.node.n}</div>}
                      <div className="text-xs opacity-60">{it.node.t === "dir" ? "Folder" : it.node.kind} · {fmtDate(it.node.mod)}</div>
                    </button>
                  );
                })()}
              </div>
              <div onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver("cur"); } }}
                onDragLeave={() => setZoneOver((z) => (z === "cur" ? null : z))}
                onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, loc.path, loc.root); } }}
                className={`flex gap-2 p-3 overflow-x-auto border-t border-black/[0.07] dark:border-white/[0.07] shrink-0 ${zoneOver === "cur" ? "bg-blue-500/5" : ""}`}>
                {items.map((it) => (
                  <button key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                    onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                    onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                    onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                    onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                    onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                    style={dragOver === keyOf(it.path) ? { boxShadow: "0 0 0 2px rgb(59 130 246)" } : sel === keyOf(it.path) ? { boxShadow: "0 0 0 2px var(--accent)" } : undefined}
                    className="shrink-0 rounded-lg p-1.5 ring-2 ring-transparent">
                    {it.node.css ? <div className="w-20 h-14 rounded-md" style={{ background: it.node.css }} /> : fIcon(it.node, "w-12 h-12 mx-auto")}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Path bar + status bar */}
        <div className="shrink-0 border-t border-black/[0.07] dark:border-white/[0.07]">
          <div className="flex items-center gap-1 px-3 py-1 text-[11px] opacity-70 overflow-x-auto whitespace-nowrap">
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight size={10} className="opacity-50" />}
                <button className="hover:opacity-100" onClick={() => { if (loc.type === "dir") goDir(loc.root, loc.root === "icloud" ? loc.path.slice(0, i) : loc.path.slice(0, loc.path.length - (crumbs.length - 1 - i))); }}>{c}</button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 px-3 pb-1.5">
            <div className="flex-1" />
            <div className="text-center text-[11px] opacity-60">{items.length} item{items.length === 1 ? "" : "s"}, 211.46 GB available on Macintosh HD</div>
            <div className="flex-1 flex justify-end">
              {view === "icon" && loc.type !== "airdrop" && (
                <input type="range" min={48} max={128} step={4} value={iconSize} onChange={(e) => setIconSize(Number(e.target.value))}
                  className="w-28 accent-neutral-400 cursor-pointer" title="Icon size" aria-label="Icon size" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Context menu */}
      {menu && (
        <div className="absolute z-50 w-52 rounded-xl bg-white/90 dark:bg-neutral-800/95 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 p-1.5 text-[13px]"
          style={{ left: Math.min(menu.x, (boxRef.current?.clientWidth || 300) - 220), top: menu.y }} onClick={(e) => e.stopPropagation()}>
          {menu.item ? (<>
            <button onClick={() => { openItem(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><FolderOpen size={13} />Open</button>
            <button onClick={() => { setQuick(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><Eye size={13} />Quick Look</button>
            <button onClick={() => { setInfo(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><Info size={13} />Get Info</button>
            <button onClick={() => { setRenaming(keyOf(menu.item.path)); setRenameVal(menu.item.node.n); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><Pencil size={13} />Rename</button>
            {menu.item.node.css && <button onClick={() => { if (menu.item.node.wallpaperId) setWallpaper({ wallpaper: menu.item.node.wallpaperId }); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><Images size={13} />Set as Wallpaper</button>}
            <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
            <button onClick={() => moveToTrash(menu.item)} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white"><Trash2 size={13} />Move to Trash</button>
          </>) : (<>
            {loc.type === "dir" && !query.trim() && (<>
              <button onClick={newFolder} className="block w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white">New Folder</button>
              <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
            </>)}
            {[["Icons", "icon"], ["List", "list"], ["Columns", "column"], ["Gallery", "gallery"]].map(([l, v]) => (
              <button key={v} onClick={() => { setView(v); setMenu(null); }} className="block w-full text-left px-2.5 py-1.5 rounded-md hover:bg-blue-500 hover:text-white">{view === v ? "✓ " : "　"}{l} View</button>
            ))}
          </>)}
        </div>
      )}

      {/* Quick Look */}
      {quick && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] grid place-items-center p-6" onClick={() => setQuick(null)}>
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-full overflow-auto text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.07]">
              {fIcon(quick.node, "w-5 h-5")}<span className="font-medium text-[13px] flex-1 truncate">{quick.node.n}</span>
              <button onClick={() => setQuick(null)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={14} /></button>
            </div>
            {quick.node.css
              ? <div className="h-72" style={{ background: quick.node.css }} />
              : quick.node.content
                ? <pre className="p-5 text-[13px] leading-relaxed whitespace-pre-wrap font-sans">{quick.node.content}</pre>
                : <div className="p-10 grid place-items-center">{fIcon(quick.node, "w-24 h-24")}</div>}
            <div className="px-4 py-2 text-[11px] opacity-50 border-t border-black/[0.07] dark:border-white/[0.07]">{quick.node.kind} · {quick.node.size} · Modified {fmtDate(quick.node.mod)} — press anywhere outside to close</div>
          </div>
        </div>
      )}

      {/* Get Info */}
      {info && (
        <div className="absolute inset-0 z-40 grid place-items-center p-6" onClick={() => setInfo(null)}>
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl w-72 text-neutral-800 dark:text-white overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-black/[0.04] dark:bg-white/[0.05] px-4 py-2 flex items-center"><span className="text-[13px] font-medium flex-1 truncate">{info.node.n} Info</span>
              <button onClick={() => setInfo(null)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={13} /></button></div>
            <div className="p-4">
              <div className="flex gap-3 items-start">{fIcon(info.node, "w-14 h-14 shrink-0")}
                <div className="min-w-0"><div className="font-semibold text-[13px] break-words">{info.node.n}</div>
                  <div className="text-[11px] opacity-60">{info.node.t === "dir" ? "Folder" : info.node.kind} — {info.node.size || "—"}</div>
                  {info.node.tag && <span className="inline-flex items-center gap-1 text-[11px] mt-1 capitalize"><span className="w-2.5 h-2.5 rounded-full" style={{ background: TAG_COLORS[info.node.tag] }} />{info.node.tag}</span>}</div></div>
              <div className="mt-4 space-y-1.5 text-xs">
                {[["Where", "/" + info.path.slice(0, -1).join("/") || "/"], ["Created", fmtDate(info.node.mod)], ["Modified", fmtDate(info.node.mod)], ["Kind", info.node.t === "dir" ? "Folder" : info.node.kind]].map(([k, v]) => (
                  <div key={k} className="flex gap-2"><span className="w-16 text-right opacity-50 shrink-0">{k}:</span><span className="break-words">{v}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Safari — Tahoe UI: floating capsule toolbar, tab strip,
   address suggestions dropdown, Start Page with Favourites tiles.
   State logic (tabs / history / safariPage resolution) is unchanged. ====== */
const PROJECT_SITES = Object.fromEntries(PROJECTS.map((p) => [p.name.toLowerCase().replace(/\s+/g, ""), p]));
/* Start Page brand tiles that aren't in SOCIALS get a friendly in-demo page. */
const BRAND_SITES = {
  "apple.com": "Apple", "icloud.com": "iCloud", "google.com": "Google",
  "linkedin.com": "LinkedIn", "youtube.com": "YouTube",
};
function safariPage(url) {
  const u = (url || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const host = u.split("/")[0].replace(/^www\./, "");
  if (!u || host === "start") return { kind: "start", title: "Start Page" };
  if (host === "rizqi.dev" || host === "rizqi") return { kind: "home", title: "rizqi.dev — Rizqi" };
  const proj = PROJECT_SITES[host.replace(".rizqi.dev", "")] || PROJECTS.find((p) => host.includes(p.name.toLowerCase().replace(/\s+/g, "")));
  if (proj) return { kind: "project", title: `${proj.name} — Case Study`, project: proj };
  const social = SOCIALS.find((s) => host.includes(s.name.toLowerCase()));
  if (social) return { kind: "social", title: social.name, social };
  if (BRAND_SITES[host]) return { kind: "brand", title: BRAND_SITES[host], name: BRAND_SITES[host], host };
  if (host.includes(".")) return { kind: "error", title: host };
  const byName = PROJECTS.find((p) => u.includes(p.name.toLowerCase().split(" ")[0]));
  if (byName) return { kind: "project", title: `${byName.name} — Case Study`, project: byName };
  return { kind: "error", title: u };
}
/* Multicolour Google "G" (drawn, no external image). */
const GoogleG = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238.003-.002C36.971 39.205 44 34.05 44 24c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.03 12.03 0 0 1-4.087 5.571l.003.002 6.19 5.238-.003.002C36.971 39.205 44 34.05 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);
/* Small favicon chip for a resolved page (tab strip, dropdown, overview). */
const safariFavicon = (pg, px = 16) => pg.kind === "project"
  ? <span className={`rounded-[4px] bg-gradient-to-br ${pg.project.color} text-white grid place-items-center font-bold shrink-0`} style={{ width: px, height: px, fontSize: px * 0.62 }}>{pg.project.name[0]}</span>
  : pg.kind === "home"
    ? <span className="rounded-[4px] bg-gradient-to-br from-sky-500 to-blue-700 text-white grid place-items-center font-bold shrink-0" style={{ width: px, height: px, fontSize: px * 0.62 }}>R</span>
    : <Globe size={px - 2} className="opacity-60 shrink-0" />;

function Safari() {
  const [tabs, setTabs] = useState([{ id: 1, hist: ["rizqi.dev"], hi: 0 }]);
  const [active, setActive] = useState(1);
  const [addr, setAddr] = useState("rizqi.dev");
  const [editing, setEditing] = useState(false);
  const [overview, setOverview] = useState(false);
  const tab = tabs.find((t) => t.id === active) || tabs[0];
  const url = tab.hist[tab.hi];
  const page = safariPage(url);
  useEffect(() => { setAddr(url); }, [url, active]);
  const nav = (to, t = tab) => {
    const nt = { ...t, hist: [...t.hist.slice(0, t.hi + 1), to], hi: t.hi + 1 };
    setTabs((ts) => ts.map((x) => (x.id === t.id ? nt : x)));
  };
  const go = (delta) => setTabs((ts) => ts.map((x) => (x.id === tab.id ? { ...x, hi: Math.min(x.hist.length - 1, Math.max(0, x.hi + delta)) } : x)));
  const newTab = () => { const id = Date.now(); setTabs((ts) => [...ts, { id, hist: ["start"], hi: 0 }]); setActive(id); };
  const closeTab = (id) => {
    setTabs((ts) => { const nt = ts.filter((t) => t.id !== id); if (active === id && nt.length) setActive(nt[nt.length - 1].id); return nt.length ? nt : [{ id: Date.now(), hist: ["start"], hi: 0 }]; });
  };
  /* ---- Address dropdown data, derived from the typed text ---- */
  const q = addr.trim();
  const qLow = q.toLowerCase();
  const projMatch = PROJECTS.find((p) => qLow && p.name.toLowerCase().replace(/\s+/g, "").startsWith(qLow.replace(/\s+/g, "")));
  const topHost = projMatch
    ? `${projMatch.name.toLowerCase().replace(/\s+/g, "")}.rizqi.dev`
    : qLow.includes(".") ? qLow.replace(/^https?:\/\//, "").split("/")[0] : qLow.replace(/\s+/g, "");
  const tabMatches = tabs.filter((t) => {
    const p = safariPage(t.hist[t.hi]);
    return !qLow || p.title.toLowerCase().includes(qLow) || t.hist[t.hi].toLowerCase().includes(qLow);
  }).slice(0, 3);
  const suggestions = q ? [q, `${q} today`, `${q} news`, `${q} terbaru`, `best ${q}`, `${q} 2026`] : [];
  const pickSuggestion = (to) => { nav(to); setEditing(false); };
  /* ---- Start Page favourites ---- */
  const FAV_TILES = [
    { label: "Apple", host: "apple.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <AppleLogo size={40} className="text-neutral-800" /> },
    { label: "iCloud", host: "icloud.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <AppleLogo size={40} className="text-neutral-400" /> },
    { label: "Google", host: "google.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <GoogleG size={40} /> },
    { label: "Facebook", host: "facebook.com", cls: "bg-[#1877F2]", glyph: <span className="text-white font-bold leading-none text-[52px] translate-y-[10px]">f</span> },
    { label: "LinkedIn", host: "linkedin.com", cls: "bg-[#0A66C2]", glyph: <span className="text-white font-bold leading-none tracking-tighter text-[36px]">in</span> },
    { label: "YouTube", host: "youtube.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <span className="w-[52px] h-[36px] rounded-[10px] bg-[#FF0000] grid place-items-center"><Play size={17} className="text-white fill-white ml-0.5" /></span> },
    ...PROJECTS.map((p) => ({
      label: p.name, host: `${p.name.toLowerCase().replace(/\s+/g, "")}.rizqi.dev`,
      cls: `bg-gradient-to-br ${p.color}`, glyph: <span className="text-white font-bold text-[34px] leading-none">{p.name[0]}</span>,
    })),
    { label: "rizqi.dev", host: "rizqi.dev", cls: "bg-gradient-to-br from-sky-500 to-blue-700", glyph: <span className="text-white font-bold text-[34px] leading-none">R</span> },
  ];
  const capsule = "flex items-center gap-0.5 rounded-full bg-black/[0.06] dark:bg-white/10 p-1 shrink-0";
  const capBtn = "p-1.5 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent";
  return (
    <div className="relative flex flex-col h-full text-sm">
      {/* ===== Toolbar: floating capsules (Tahoe) ===== */}
      <div className="relative z-40 flex items-center gap-2 px-3 pt-2.5 pb-1.5">
        <div className={capsule}>
          <button title="Show sidebar" className={capBtn}><PanelLeft size={15} /></button>
          <button title="Sidebar options" className="p-1 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10"><ChevronDown size={13} /></button>
        </div>
        <div className={capsule}>
          <button title="Back" disabled={tab.hi === 0} onClick={() => go(-1)} className={capBtn}><ChevronLeft size={16} /></button>
          <button title="Forward" disabled={tab.hi >= tab.hist.length - 1} onClick={() => go(1)} className={capBtn}><ChevronRight size={16} /></button>
        </div>
        {/* Address field */}
        <div className="flex-1 max-w-xl mx-auto w-full">
          <div className={`flex items-center gap-2 rounded-full pl-3.5 pr-2 py-[7px] transition-shadow ${editing ? "bg-white dark:bg-neutral-800 ring-2 ring-blue-500/60 shadow-lg" : "bg-black/[0.06] dark:bg-white/10 ring-1 ring-transparent"}`}>
            {editing ? <Search size={13} className="opacity-50 shrink-0" /> : page.kind === "project" || page.kind === "home" ? safariFavicon(page, 15) : <Lock size={11} className="opacity-50 shrink-0" />}
            <input value={addr} onChange={(e) => setAddr(e.target.value)}
              onFocus={(e) => { setEditing(true); e.target.select(); }}
              onBlur={() => setTimeout(() => setEditing(false), 120)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { nav(addr.trim() || "start"); setEditing(false); e.currentTarget.blur(); }
                if (e.key === "Escape") { setAddr(url); setEditing(false); e.currentTarget.blur(); }
              }}
              className="bg-transparent outline-none w-full text-center text-[13px]" placeholder="Search or enter website name" />
            {editing
              ? <button onMouseDown={(e) => { e.preventDefault(); setAddr(""); }} title="Clear" className="p-1 rounded-full bg-black/10 dark:bg-white/15 shrink-0"><X size={11} /></button>
              : <button onClick={() => nav(url)} title="Reload" className="p-1 shrink-0"><RotateCw size={12} className="opacity-60" /></button>}
          </div>
        </div>
        <div className={capsule}>
          <button title="Share" className={capBtn}><Share size={15} /></button>
          <button title="New Tab" onClick={() => { newTab(); setOverview(false); }} className={capBtn}><Plus size={15} /></button>
          <button title="Show Tab Overview" onClick={() => setOverview((v) => !v)} className={`${capBtn} ${overview ? "bg-black/10 dark:bg-white/15" : ""}`}><Copy size={14} /></button>
        </div>
        {/* ===== Address suggestions dropdown ===== */}
        {editing && (
          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[min(580px,94%)] z-50 rounded-[20px] bg-white/85 dark:bg-neutral-800/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-2 text-left">
            {topHost && (
              <button onMouseDown={(e) => { e.preventDefault(); pickSuggestion(topHost); }}
                className="w-full flex items-center gap-3 rounded-2xl bg-[#0a84ff] text-white px-3.5 py-2.5">
                <Globe size={17} className="shrink-0 opacity-90" />
                <span className="min-w-0">
                  <span className="block font-semibold text-[15px] leading-tight truncate">{topHost}</span>
                  <span className="block text-xs text-white/75 truncate">{topHost}</span>
                </span>
              </button>
            )}
            {tabMatches.length > 0 && (
              <>
                <div className="px-3 pt-3 pb-0.5 text-[13px] font-semibold opacity-45">Switch to Tab</div>
                {tabMatches.map((t) => {
                  const p = safariPage(t.hist[t.hi]);
                  return (
                    <button key={t.id} onMouseDown={(e) => { e.preventDefault(); setActive(t.id); setEditing(false); }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-black/[0.05] dark:hover:bg-white/10">
                      {safariFavicon(p, 16)}
                      <span className="min-w-0">
                        <span className="block text-[13.5px] leading-tight truncate">{p.title}</span>
                        <span className="block text-xs opacity-50 truncate">{t.hist[t.hi]} • Opened Tab</span>
                      </span>
                    </button>
                  );
                })}
              </>
            )}
            {suggestions.length > 0 && (
              <>
                <div className="px-3 pt-3 pb-0.5 text-[13px] font-semibold opacity-45">Google Suggestions</div>
                {suggestions.map((sugg) => (
                  <button key={sugg} onMouseDown={(e) => { e.preventDefault(); pickSuggestion(sugg); }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-[7px] hover:bg-black/[0.05] dark:hover:bg-white/10">
                    <Search size={14} className="opacity-50 shrink-0" />
                    <span className="text-[13.5px] truncate">{sugg}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>
      {/* ===== Tab strip ===== */}
      <div className="relative z-30 flex items-center gap-1.5 px-3 pb-2 overflow-x-auto">
        {tabs.map((t) => {
          const p = safariPage(t.hist[t.hi]);
          return (
            <button key={t.id} onClick={() => setActive(t.id)}
              className={`group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs max-w-56 shrink-0 ${t.id === active ? "bg-white dark:bg-white/15 shadow ring-1 ring-black/[0.05] dark:ring-white/10 font-medium" : "bg-black/[0.04] dark:bg-white/[0.06] opacity-70 hover:opacity-100"}`}>
              {safariFavicon(p, 14)}
              <span className="truncate">{p.title}</span>
              <span onClick={(e) => { e.stopPropagation(); closeTab(t.id); }} className="opacity-0 group-hover:opacity-70 hover:!opacity-100 shrink-0 rounded-full hover:bg-black/10 dark:hover:bg-white/15 p-0.5"><X size={10} /></span>
            </button>
          );
        })}
        <button onClick={newTab} title="New Tab" className="p-1.5 rounded-full opacity-60 hover:opacity-100 hover:bg-black/[0.05] dark:hover:bg-white/10 shrink-0"><Plus size={13} /></button>
      </div>
      {/* ===== Page ===== */}
      <div className="flex-1 overflow-auto relative">
        {overview ? (
          <div className="p-6">
            <div className="grid grid-cols-2 gap-5 max-w-2xl mx-auto">
              {tabs.map((t) => {
                const p = safariPage(t.hist[t.hi]);
                return (
                  <div key={t.id} className={`rounded-2xl overflow-hidden ring-1 bg-white/60 dark:bg-white/5 ${t.id === active ? "ring-blue-500/50" : "ring-black/10 dark:ring-white/10"}`}>
                    <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium">
                      {safariFavicon(p, 14)}<span className="truncate flex-1">{p.title}</span>
                      <button onClick={() => closeTab(t.id)} className="opacity-50 hover:opacity-100 shrink-0"><X size={12} /></button>
                    </div>
                    <button onClick={() => { setActive(t.id); setOverview(false); }} className="block w-full h-32 text-left">
                      {p.kind === "project" && <span className={`w-full h-full bg-gradient-to-br ${p.project.color} grid place-items-center text-white font-bold text-lg`}>{p.project.name}</span>}
                      {p.kind === "home" && <span className="w-full h-full bg-gradient-to-br from-sky-400 to-blue-600 grid place-items-center text-white font-bold text-lg">rizqi.dev</span>}
                      {p.kind === "start" && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center opacity-60 text-sm">Start Page</span>}
                      {(p.kind === "social" || p.kind === "brand") && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center opacity-70 font-semibold">{p.title}</span>}
                      {p.kind === "error" && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center"><Globe size={30} className="opacity-30" /></span>}
                    </button>
                  </div>
                );
              })}
              <button onClick={() => { newTab(); setOverview(false); }}
                className="rounded-2xl ring-1 ring-dashed ring-black/20 dark:ring-white/20 min-h-[176px] grid place-items-center opacity-60 hover:opacity-100">
                <span className="flex flex-col items-center gap-1 text-xs font-medium"><Plus size={18} />New Tab</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {page.kind === "start" && (
              <div className="p-6 max-w-3xl mx-auto">
                <h3 className="font-bold text-[22px] mb-4">Favourites</h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-4 gap-y-6">
                  {FAV_TILES.map((t) => (
                    <button key={t.label} onClick={() => nav(t.host)} className="flex flex-col items-center gap-1.5 group">
                      <span className={`w-full aspect-square max-w-[104px] rounded-[24px] shadow-sm grid place-items-center overflow-hidden group-hover:shadow-md transition-shadow ${t.cls}`}>{t.glyph}</span>
                      <span className="text-[11.5px] opacity-80 text-center leading-tight truncate w-full">{t.label}</span>
                    </button>
                  ))}
                </div>
                <h3 className="font-bold text-[22px] mt-10 mb-4">Suggestions</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => nav("rizqi.dev")} className="text-left rounded-2xl overflow-hidden ring-1 ring-black/[0.06] dark:ring-white/10 hover:shadow-lg transition-shadow bg-white/60 dark:bg-white/5">
                    <span className="block h-28 bg-gradient-to-br from-sky-400 via-sky-500 to-blue-600 relative overflow-hidden">
                      <span className="absolute -left-3 bottom-[-18px] w-24 h-24 rounded-full bg-white/25" />
                      <span className="absolute left-10 bottom-[-26px] w-32 h-32 rounded-full bg-white/30" />
                      <span className="absolute right-4 bottom-[-14px] w-20 h-20 rounded-full bg-white/20" />
                    </span>
                    <span className="block p-3.5">
                      <span className="block font-semibold text-[13.5px]">rizqi.dev</span>
                      <span className="block text-xs opacity-60 mt-0.5">Rizqi — Freelance Vibe Engineer. “Just Do It.”</span>
                    </span>
                  </button>
                  <div className="rounded-2xl overflow-hidden ring-1 ring-black/[0.06] dark:ring-white/10 bg-white/60 dark:bg-white/5">
                    <span className="block h-28 bg-gradient-to-br from-neutral-600 to-neutral-800 relative overflow-hidden">
                      <span className="absolute inset-0 grid place-items-center"><Lock size={40} className="text-white/70" /></span>
                    </span>
                    <span className="block p-3.5">
                      <span className="block font-semibold text-[13.5px]">Privacy Report</span>
                      <span className="block text-xs opacity-60 mt-0.5">In the last seven days, Safari prevented 0 trackers from profiling you — this portfolio doesn&apos;t track anyone.</span>
                    </span>
                  </div>
                </div>
                <p className="text-xs opacity-50 mt-6">Try typing a project name (e.g. <button className="underline" onClick={() => nav("nusashop.rizqi.dev")}>nusashop</button>) in the address bar — or tap a project tile above to open its case study.</p>
              </div>
            )}
            {page.kind === "home" && (
              <div className="p-6">
                <div className="text-center py-4"><div className="text-3xl font-bold">{ME.name}</div>
                  <div className="text-blue-500 font-medium">{ME.title}</div><p className="opacity-70 mt-1">“{ME.tagline}”</p></div>
                <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                  {PROJECTS.map((p) => (<button key={p.id} onClick={() => nav(`${p.name.toLowerCase().replace(/\s+/g, "")}.rizqi.dev`)} className="text-left rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 hover:shadow-lg transition-shadow">
                    <div className={`h-24 bg-gradient-to-br ${p.color}`} /><div className="p-4"><div className="font-semibold">{p.name}</div>
                    <div className="text-xs opacity-60 mb-1">{p.type} · {p.year}</div><p className="opacity-80">{p.desc}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">{p.tech.map((t) => <span key={t} className="text-[11px] px-2 py-0.5 bg-black/5 dark:bg-white/10 rounded-full">{t}</span>)}</div></div></button>))}
                </div>
                <p className="text-center text-xs opacity-50 mt-6">Dummy projects — real case studies coming soon. Click a project to open its case-study page.</p>
              </div>
            )}
            {page.kind === "project" && (
              <div className="max-w-2xl mx-auto p-6">
                <div className={`h-44 rounded-2xl bg-gradient-to-br ${page.project.color} grid place-items-center text-white text-3xl font-bold shadow`}>{page.project.name}</div>
                <h2 className="text-2xl font-bold mt-5">{page.project.name}</h2>
                <p className="opacity-60">{page.project.type} · {page.project.year}</p>
                <p className="mt-3 leading-relaxed">{page.project.desc}</p>
                <h3 className="font-semibold mt-5 mb-2">Built with</h3>
                <div className="flex gap-1.5 flex-wrap">{page.project.tech.map((t) => <span key={t} className="px-2.5 py-1 bg-blue-500/15 text-blue-600 dark:text-blue-300 rounded-full text-xs">{t}</span>)}</div>
                <h3 className="font-semibold mt-5 mb-2">Case study</h3>
                <p className="opacity-80 leading-relaxed">This is a dummy case-study page inside Safari on this Mac. The full write-up — problem, process, screenshots and results — will live at this address once the real project content lands. You can also find the project files in Finder → Projects → {page.project.name}.</p>
                <button onClick={() => nav("rizqi.dev")} className="mt-6 text-blue-500 text-sm">← Back to rizqi.dev</button>
              </div>
            )}
            {page.kind === "social" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><ExternalLink size={36} className="mx-auto opacity-40 mb-3" />
                  <div className="font-semibold">{page.social.name} (dummy)</div>
                  <p className="opacity-60 mt-1">This demo doesn&apos;t leave this Mac. The real profile is <a className="text-blue-500 underline" href={page.social.url} target="_blank" rel="noreferrer">{page.social.handle}</a>.</p></div>
              </div>
            )}
            {page.kind === "brand" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><Globe size={36} className="mx-auto opacity-40 mb-3" />
                  <div className="font-semibold">{page.name}</div>
                  <p className="opacity-60 mt-1 max-w-sm">This demo browser doesn&apos;t leave this Mac, so {page.host} isn&apos;t really loaded — the tile on the Start Page is a favourite, not a portal. Try <button className="underline" onClick={() => nav("rizqi.dev")}>rizqi.dev</button> instead.</p></div>
              </div>
            )}
            {page.kind === "error" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><Globe size={40} className="mx-auto opacity-30 mb-3" />
                  <div className="font-semibold">Safari can&apos;t open the page</div>
                  <p className="opacity-60 mt-1 max-w-sm">Safari can&apos;t open the page “{page.title}” because the server where this page is located isn&apos;t responding — or, more honestly, because this is a demo browser. Try <button className="underline" onClick={() => nav("rizqi.dev")}>rizqi.dev</button>.</p></div>
              </div>
            )}
          </>
        )}
      </div>
      {page.kind === "start" && !overview && (
        <button className="absolute bottom-3 right-3 z-20 rounded-full bg-black/45 hover:bg-black/55 text-white text-xs font-medium px-3.5 py-1.5 backdrop-blur">Edit</button>
      )}
    </div>
  );
}

/* ================= Mail — three panes, working compose → Sent ================= */
/* Exported: Notification Center (Desktop.js) shows the top inbox messages
   from this same seed data. */
export const INITIAL_MAIL = {
  inbox: [
    { id: 1, from: "Sinta — NusaShop", subject: "New lookbook page?", body: "Hi Rizqi,\n\nThe new collection drops in December. Could you add a lookbook page to NusaShop before then? The current storefront you built still gets compliments every week.\n\nThanks!\nSinta", date: "2026-11-28", unread: true },
    { id: 2, from: "Bima — KirimAja", subject: "Dashboard feedback + next phase", body: "Hi Rizqi,\n\nThe tracking dashboard is a hit with the ops team. Next phase: we'd love a mobile app. Can we schedule a call next week?\n\n— Bima", date: "2026-11-27", unread: true },
    { id: 3, from: "Vercel", subject: "Your deployment is ready", body: "Project macos-portfolio was deployed successfully.\n\n(This is a dummy message inside this macOS demo — no real email was sent or received.)", date: "2026-11-26", unread: false },
    { id: 4, from: "Bu Rina — SajiRasa", subject: "WhatsApp orders doubled!", body: "Rizqi, sejak website-nya jadi, pesanan lewat WhatsApp naik dua kali lipat. Terima kasih banyak!\n\n— Bu Rina", date: "2026-11-24", unread: false },
    { id: 5, from: "GitHub", subject: "[rizqi-dummy] Your weekly digest", body: "Here's what happened in your repositories this week… (dummy notification)", date: "2026-11-22", unread: false },
  ],
  sent: [
    { id: 101, from: "Rizqi", subject: "Re: Portfolio collaboration", body: "Thanks for reaching out! I'd be happy to help — sending over a few ideas tomorrow.\n\n— Rizqi", date: "2026-11-25", unread: false },
  ],
  drafts: [
    { id: 201, from: "Rizqi", subject: "Ideas for v2", body: "Draft: Finder realism pass, guestbook app…", date: "2026-11-27", unread: false },
  ],
  junk: [
    { id: 301, from: "Totally Legit SEO", subject: "GUARANTEED #1 ON GOOGLE!!!", body: "Buy our miracle SEO package now!!! (Definitely junk.)", date: "2026-11-20", unread: false },
  ],
  trash: [],
};
const MAILBOXES = [["inbox", "Inbox"], ["sent", "Sent"], ["drafts", "Drafts"], ["junk", "Junk"], ["trash", "Trash"]];
function MailApp() {
  const [boxes, setBoxes] = useState(INITIAL_MAIL);
  const [box, setBox] = useState("inbox");
  const [selId, setSelId] = useState(1);
  const [q, setQ] = useState("");
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ to: "", subject: "", body: "" });
  const list = (boxes[box] || []).filter((m) => (m.from + m.subject + m.body).toLowerCase().includes(q.toLowerCase()));
  const sel = (boxes[box] || []).find((m) => m.id === selId) || list[0];
  const unread = (b) => boxes[b].filter((m) => m.unread).length;
  const pick = (m) => { setSelId(m.id); if (m.unread) setBoxes((bs) => ({ ...bs, [box]: bs[box].map((x) => (x.id === m.id ? { ...x, unread: false } : x)) })); };
  const send = () => {
    const msg = { id: Date.now(), from: "Rizqi", subject: draft.subject || "(No Subject)", body: draft.body, date: dayjs().format("YYYY-MM-DD"), unread: false };
    setBoxes((bs) => ({ ...bs, sent: [msg, ...bs.sent] }));
    setComposing(false); setDraft({ to: "", subject: "", body: "" }); setBox("sent"); setSelId(msg.id);
  };
  return (
    <div className="relative flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Mailboxes — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-44 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
        <div className="px-2 pt-1 pb-1 text-[11px] font-semibold opacity-50">Mailboxes</div>
        {MAILBOXES.map(([id, label]) => (
          <button key={id} onClick={() => { setBox(id); setSelId((boxes[id] || [])[0]?.id); }} className={`flex items-center w-full text-left px-2 py-[6px] rounded-md text-[13px] ${box === id ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="flex-1">{label}</span>
            {unread(id) > 0 && <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-neutral-400/40 font-semibold">{unread(id)}</span>}
            {id !== "inbox" && boxes[id].length > 0 && unread(id) === 0 && <span className="text-[11px] opacity-40">{boxes[id].length}</span>}
          </button>
        ))}
        <button onClick={() => setComposing(true)} className="mt-4 flex items-center gap-1.5 px-2 py-1.5 text-blue-500 text-[13px] font-medium"><Plus size={14} /> New Message</button>
        <p className="px-2 pt-3 text-[10px] opacity-40 leading-relaxed">Demo mailbox — messages are stored only in this window. Reach Rizqi for real (dummy): {ME.email}</p>
        </div>
      </aside>
      <div className="w-64 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] flex flex-col">
        <label className="flex items-center gap-1.5 m-2 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
          <Search size={13} className="opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="bg-transparent outline-none w-full text-[13px]" />
        </label>
        <div className="flex-1 overflow-auto">
          {list.length === 0 && <div className="p-4 text-center opacity-50">No messages</div>}
          {list.map((m) => (
            <button key={m.id} onClick={() => pick(m)} className={`block w-full text-left px-3 py-2.5 border-b border-black/[0.05] dark:border-white/[0.05] ${sel?.id === m.id ? "bg-blue-500 text-white" : ""}`}>
              <div className="flex items-center gap-1.5">
                {m.unread && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                <span className="font-semibold text-[13px] truncate flex-1">{m.from}</span>
                <span className={`text-[11px] ${sel?.id === m.id ? "text-white/70" : "opacity-50"}`}>{dayjs(m.date).format("M/D/YY")}</span>
              </div>
              <div className="text-[13px] truncate">{m.subject}</div>
              <div className={`text-xs line-clamp-2 ${sel?.id === m.id ? "text-white/75" : "opacity-60"}`}>{m.body.split("\n")[0]}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 min-w-0 overflow-auto p-5">
        {sel ? (<>
          <div className="text-xs opacity-50">{dayjs(sel.date).format("MMMM D, YYYY [at] h:mm A")}</div>
          <h3 className="text-lg font-semibold mt-0.5">{sel.subject}</h3>
          <div className="flex items-center gap-2.5 mt-2 pb-3 border-b border-black/[0.07] dark:border-white/[0.07]">
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 text-white grid place-items-center font-bold">{sel.from[0]}</span>
            <div><div className="font-medium text-[13px]">{sel.from}</div><div className="text-xs opacity-55">To: {box === "sent" || box === "drafts" ? "Client (dummy)" : "Rizqi"}</div></div>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed mt-4">{sel.body}</pre>
        </>) : <div className="h-full grid place-items-center opacity-40">No Message Selected</div>}
      </div>
      {composing && (
        <div className="absolute inset-0 z-40 bg-black/30 grid place-items-center p-6" onClick={() => setComposing(false)}>
          <div className="bg-white dark:bg-neutral-900 text-neutral-800 dark:text-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center px-4 py-2.5 bg-black/[0.04] dark:bg-white/[0.05] border-b border-black/[0.06] dark:border-white/[0.06]">
              <span className="font-medium text-[13px] flex-1">New Message</span>
              <button onClick={() => setComposing(false)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={14} /></button>
            </div>
            <div className="p-4 flex flex-col gap-2">
              <label className="flex gap-2 items-center border-b border-black/10 dark:border-white/10 pb-2 text-[13px]">To:<input value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} className="flex-1 bg-transparent outline-none" placeholder="client@example.com (dummy)" /></label>
              <label className="flex gap-2 items-center border-b border-black/10 dark:border-white/10 pb-2 text-[13px]">Subject:<input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className="flex-1 bg-transparent outline-none" /></label>
              <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={7} className="bg-transparent outline-none resize-none text-[13.5px]" placeholder="Write your message…" />
              <div className="flex items-center justify-between">
                <span className="text-[11px] opacity-50">Demo: “sending” files it into Sent, in this window only.</span>
                <button onClick={send} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-500 text-white text-[13px]"><Send size={13} /> Send</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Notes — folders, live list, editor ================= */
function Notes() {
  // Notes live in the shared store and persist across reloads (localStorage).
  const notes = useStore((s) => s.notes);
  const setNotes = useStore((s) => s.setNotes);
  const [folder, setFolder] = useState("All");
  const [selId, setSelId] = useState(1);
  const [q, setQ] = useState("");
  const folders = ["All", ...new Set(notes.map((n) => n.folder))];
  const list = notes.filter((n) => (folder === "All" || n.folder === folder) && n.body.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const sel = notes.find((n) => n.id === selId);
  const title = (n) => n.body.split("\n")[0] || "New Note";
  const snippet = (n) => n.body.split("\n").slice(1).join(" ").trim() || "No additional text";
  /* One-shot "open this note" requests from Spotlight: show All iCloud
     (so the note can't be hidden by a folder/search filter) and select it.
     Consumed once per nonce, then cleared. */
  const notesRequest = useStore((s) => s.notesRequest);
  const storeSet = useStore((s) => s.set);
  const consumedNoteNonce = useRef(0);
  useEffect(() => {
    if (!notesRequest || notesRequest.nonce === consumedNoteNonce.current) return;
    consumedNoteNonce.current = notesRequest.nonce;
    if (notes.some((n) => n.id === notesRequest.id)) { setFolder("All"); setQ(""); setSelId(notesRequest.id); }
    storeSet({ notesRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notesRequest]);
  const add = () => { const n = { id: Date.now(), folder: folder === "All" ? "Notes" : folder, body: "", updated: dayjs().format("YYYY-MM-DD") }; setNotes([n, ...notes]); setSelId(n.id); };
  const del = () => { if (!sel) return; const rest = notes.filter((n) => n.id !== sel.id); setNotes(rest); setSelId(rest[0]?.id); };
  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Folders — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-40 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
        <div className="px-2 pt-1 pb-1 text-[11px] font-semibold opacity-50">iCloud</div>
        {folders.map((f) => (
          <button key={f} onClick={() => setFolder(f)} className={`flex w-full text-left px-2 py-[6px] rounded-md text-[13px] ${folder === f ? "bg-amber-400/40 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="flex-1">{f === "All" ? "All iCloud" : f}</span><span className="opacity-40 text-[11px]">{f === "All" ? notes.length : notes.filter((n) => n.folder === f).length}</span>
          </button>
        ))}
        </div>
      </aside>
      <div className="w-60 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] flex flex-col">
        <label className="flex items-center gap-1.5 m-2 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
          <Search size={13} className="opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="bg-transparent outline-none w-full text-[13px]" />
        </label>
        <div className="flex-1 overflow-auto px-2 pb-2 space-y-1">
          {list.map((n) => (
            <button key={n.id} onClick={() => setSelId(n.id)} className={`block w-full text-left p-2.5 rounded-xl ${selId === n.id ? "bg-amber-400/30 ring-1 ring-amber-400/60" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
              <div className="font-semibold text-[13px] truncate">{title(n)}</div>
              <div className="text-xs opacity-60 truncate"><span className="mr-1.5">{dayjs(n.updated).format("M/D/YY")}</span>{snippet(n)}</div>
              <div className="text-[11px] opacity-40 mt-0.5">📁 {n.folder}</div>
            </button>
          ))}
          {list.length === 0 && <div className="p-3 text-center opacity-50">No notes</div>}
        </div>
        <div className="flex gap-2 p-2 border-t border-black/[0.06] dark:border-white/[0.06]">
          <button onClick={add} className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[13px] font-medium px-1"><Plus size={14} /> New</button>
          <button onClick={del} disabled={!sel} className="flex items-center gap-1 text-red-500 text-[13px] px-1 disabled:opacity-30"><Trash2 size={13} /> Delete</button>
        </div>
      </div>
      <div className="flex-1 min-w-0 p-5 overflow-auto">
        {sel ? (<>
          <div className="text-center text-[11px] opacity-45 mb-3">{dayjs(sel.updated).format("MMMM D, YYYY [at] h:mm A")}</div>
          <textarea autoFocus value={sel.body} onChange={(e) => setNotes(notes.map((n) => (n.id === sel.id ? { ...n, body: e.target.value, updated: dayjs().format("YYYY-MM-DD") } : n)))}
            className="w-full h-[85%] bg-transparent outline-none resize-none text-[14px] leading-relaxed" placeholder="Start typing — the first line becomes the title." />
        </>) : <div className="h-full grid place-items-center opacity-40">No Note Selected</div>}
      </div>
    </div>
  );
}
function Reminders() {
  const [items, setItems] = useState([{ t: "Reply to client emails", d: false }, { t: "Push portfolio v1", d: true }, { t: "Book coworking for Friday", d: false }, { t: "Invoice NusaShop project", d: false }]);
  return (<div className="p-5 text-sm"><H>Today</H>{items.map((it, i) => (
    <button key={i} onClick={() => setItems(items.map((x, j) => j === i ? { ...x, d: !x.d } : x))} className="flex items-center gap-3 w-full py-2 border-b border-black/5 dark:border-white/5 text-left">
      <span className={`w-5 h-5 rounded-full border grid place-items-center ${it.d ? "bg-orange-500 border-orange-500 text-white" : "border-neutral-400"}`}>{it.d && <Check size={12} />}</span>
      <span className={it.d ? "line-through opacity-50" : ""}>{it.t}</span></button>))}
    <p className="text-xs opacity-50 mt-3">{items.filter((i) => !i.d).length} remaining</p></div>);
}
/* Seed conversations — exported so Notification Center (Desktop.js) can
   show the latest snippet per thread from the same data. */
export const INITIAL_CONVS = [
  { id: "sinta", name: "Sinta — NusaShop", color: "from-pink-400 to-rose-500", msgs: [{ me: false, t: "Hi Rizqi! Love your macOS portfolio 😄" }, { me: true, t: "Thanks! It runs entirely in the browser." }, { me: false, t: "Can you build one for my brand?" }] },
  { id: "bima", name: "Bima — KirimAja", color: "from-sky-400 to-blue-600", msgs: [{ me: false, t: "The dashboard demo was 🔥" }, { me: true, t: "Glad the ops team liked it!" }] },
  { id: "rina", name: "Bu Rina — SajiRasa", color: "from-amber-400 to-orange-500", msgs: [{ me: false, t: "Website-nya bagus sekali, nak Rizqi!" }] },
];
function Messages() {
  const REPLIES = ["Sounds good! 👍", "Haha yes, exactly.", "Let's jump on a call tomorrow?", "Nice — send me the link when it's live!", "Perfect, thanks Rizqi!"];
  const [convs, setConvs] = useState(INITIAL_CONVS);
  const [active, setActive] = useState("sinta");
  const [v, setV] = useState("");
  const conv = convs.find((c) => c.id === active);
  const sendMsg = () => {
    if (!v.trim()) return;
    const text = v; setV("");
    setConvs((cs) => cs.map((c) => (c.id === active ? { ...c, msgs: [...c.msgs, { me: true, t: text }] } : c)));
    setTimeout(() => setConvs((cs) => cs.map((c) => (c.id === active ? { ...c, msgs: [...c.msgs, { me: false, t: REPLIES[Math.floor(Math.random() * REPLIES.length)] }] } : c))), 1100);
  };
  return (
    <div className="flex h-full text-sm">
      <aside className="w-56 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] overflow-auto p-2 space-y-1">
        {convs.map((c) => (
          <button key={c.id} onClick={() => setActive(c.id)} className={`flex gap-2.5 w-full text-left p-2.5 rounded-xl ${active === c.id ? "bg-blue-500 text-white" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
            <span className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.color} grid place-items-center text-white font-bold shrink-0`}>{c.name[0]}</span>
            <span className="min-w-0"><span className="block font-medium text-[13px] truncate">{c.name}</span>
              <span className={`block text-xs truncate ${active === c.id ? "text-white/75" : "opacity-60"}`}>{c.msgs[c.msgs.length - 1]?.t}</span></span>
          </button>
        ))}
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.07] text-center">
          <span className={`inline-grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br ${conv.color} text-white font-bold text-xs mb-0.5`}>{conv.name[0]}</span>
          <div className="font-medium text-[13px]">{conv.name}</div><div className="text-[11px] opacity-50">iMessage (demo)</div>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-2">
          {conv.msgs.map((m, i) => <div key={i} className={`max-w-[75%] px-3 py-2 rounded-2xl ${m.me ? "ml-auto bg-blue-500 text-white rounded-br-md" : "bg-black/[0.07] dark:bg-white/10 rounded-bl-md"}`}>{m.t}</div>)}
        </div>
        <form className="p-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); sendMsg(); }}>
          <input value={v} onChange={(e) => setV(e.target.value)} placeholder="iMessage" className="flex-1 bg-black/5 dark:bg-white/10 rounded-full px-4 py-2 outline-none" />
          <button className="w-9 h-9 grid place-items-center rounded-full bg-blue-500 text-white shrink-0"><Send size={15} /></button>
        </form>
      </div>
    </div>
  );
}

/* ================= Music — Apple Music layout + real player bar ================= */
const ALBUMS = TRACKS.map((t, i) => ({ ...t, color: ["from-rose-500 to-red-600", "from-indigo-500 to-purple-600", "from-amber-400 to-orange-600", "from-emerald-400 to-teal-600"][i % 4], secs: Number(t.dur.split(":")[0]) * 60 + Number(t.dur.split(":")[1]) }));
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function MusicApp() {
  /* Playback state is SHARED with the Control Center Now Playing tile: it
     lives in the store (npIndex / npPlaying / npElapsed) and the audio
     engine + position ticker live in src/lib/player.js. So playback can
     be started/paused/skipped from either surface, and closing this
     window no longer stops the music — real macOS behaviour. */
  const idx = useStore((s) => s.npIndex);
  const playing = useStore((s) => s.npPlaying);
  const elapsed = useStore((s) => s.npElapsed);
  const toggle = useStore((s) => s.npToggle);
  const pick = useStore((s) => s.npPick);
  const step = useStore((s) => s.npStep);
  const npSeek = useStore((s) => s.npSeek);
  const [section, setSection] = useState("Listen Now");
  const track = ALBUMS[idx];
  const seekBarRef = useRef(null);
  const seekFromEvent = (e) => {
    const r = seekBarRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    npSeek(ratio * track.secs);
  };
  return (
    <div className="flex flex-col h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <div className="flex flex-1 min-h-0">
        {/* Nav — floating rounded sidebar card, same as Photos/Finder. */}
        <aside className="w-48 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
          <div className="overflow-y-auto p-3 flex-1">
          <div className="flex items-center gap-2 font-semibold text-rose-500 mb-3"><img src="/icons/music.svg" alt="" className="w-5 h-5" draggable={false} /> Music</div>
          {["Listen Now", "Browse", "Radio"].map((s) => (
            <button key={s} onClick={() => setSection(s)} className={`block w-full text-left px-2 py-[6px] rounded-md text-[13px] ${section === s ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>{s}</button>
          ))}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">Library</div>
          {["Recently Added", "Artists", "Albums", "Songs"].map((s) => (
            <button key={s} onClick={() => setSection(s)} className={`block w-full text-left px-2 py-[6px] rounded-md text-[13px] ${section === s ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>{s}</button>
          ))}
          <p className="px-2 pt-4 text-[10px] opacity-40 leading-relaxed">Demo library — playback is generative WebAudio, no audio files.</p>
          </div>
        </aside>
        <div className="flex-1 overflow-auto p-5 min-w-0">
          <h2 className="text-xl font-bold mb-1">{section}</h2>
          <p className="text-xs opacity-55 mb-4">{section === "Radio" ? "Portfolio Radio — always in a good mood." : section === "Songs" || section === "Library" ? "Your demo library." : "Top picks for you, freshly compiled."}</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {ALBUMS.map((t, i) => (
              <button key={t.title} onClick={() => pick(i)} className="text-left group">
                <div className="aspect-square rounded-xl shadow relative overflow-hidden">
                  <TrackArt index={i} className="absolute inset-0 w-full h-full" />
                  {i === idx && <span className="absolute inset-0 bg-black/25 grid place-items-center text-white">{playing ? <Pause /> : <Play className="ml-0.5" />}</span>}
                </div>
                <div className={`mt-1.5 text-[13px] font-medium truncate ${i === idx ? "text-rose-500" : ""}`}>{t.title}</div>
                <div className="text-xs opacity-55 truncate">{t.artist}</div>
              </button>
            ))}
          </div>
          <h3 className="font-semibold mt-6 mb-2">Songs</h3>
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            {ALBUMS.map((t, i) => (
              <button key={t.title} onClick={() => pick(i)} className={`flex items-center gap-3 w-full text-left px-2 py-2 rounded-lg ${i === idx ? "bg-rose-500/10" : "hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"}`}>
                <span className="relative shrink-0">
                  <TrackArt index={i} className="w-8 h-8 rounded-md" />
                  {i === idx && playing && <span className="absolute inset-0 grid place-items-center bg-black/30 rounded-md text-white text-xs">♪</span>}
                </span>
                <span className="flex-1 min-w-0"><span className={`block truncate ${i === idx ? "text-rose-500 font-medium" : ""}`}>{t.title}</span><span className="block text-xs opacity-55 truncate">{t.artist}</span></span>
                <span className="text-xs opacity-50 tabular-nums">{t.dur}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Player bar */}
      <div className="shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.06] backdrop-blur px-4 py-2.5 flex items-center gap-3">
        <TrackArt index={idx} className="w-11 h-11 rounded-lg shadow shrink-0" />
        <div className="w-44 min-w-0 shrink-0"><div className="text-[13px] font-medium truncate">{track.title}</div><div className="text-xs opacity-55 truncate">{track.artist}</div></div>
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={() => step(-1)} className="opacity-80 hover:opacity-100"><SkipBack size={19} /></button>
          <button onClick={toggle} className="opacity-90 hover:opacity-100">{playing ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}</button>
          <button onClick={() => step(1)} className="opacity-80 hover:opacity-100"><SkipForward size={19} /></button>
        </div>
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="text-[11px] opacity-55 tabular-nums">{fmtTime(elapsed)}</span>
          <div ref={seekBarRef} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={track.secs} aria-valuenow={Math.round(elapsed)}
            title="Click or drag to seek"
            onClick={seekFromEvent}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekFromEvent(e); }}
            onPointerMove={(e) => { if (e.buttons === 1) seekFromEvent(e); }}
            className="flex-1 h-1.5 hover:h-2.5 transition-all bg-black/10 dark:bg-white/15 rounded-full overflow-hidden cursor-pointer touch-none">
            <div className="h-full bg-neutral-500 dark:bg-neutral-300 rounded-full pointer-events-none" style={{ width: `${Math.min(100, (elapsed / track.secs) * 100)}%` }} /></div>
          <span className="text-[11px] opacity-55 tabular-nums">-{fmtTime(Math.max(0, track.secs - elapsed))}</span>
        </div>
      </div>
    </div>
  );
}

/* ================= Photos — Tahoe Library view =================
   Floating rounded sidebar card (same treatment as Settings), a grid of
   rounded thumbnails with real Finder-style filenames underneath, floating
   dark capsule controls (aspect, −/+ zoom, Years/Months/Days grouping).
   Portfolio assets (Monterey, project covers) are generated CSS; Rizqi's
   own photos are real files in public/photos/ referenced via `src` and
   rendered as <img>. Favourites live
   in the persisted store slice `photoFavs` (photo ids), so they survive
   reloads and are cleared by "Reset demo data" like everything else. */
export const PHOTO_ITEMS = [
  { id: "monterey", file: "IMG_2041.HEIC", name: "Monterey", css: WALLPAPERS[0].css, date: "2026-11-20", kind: "photo", album: "Wallpapers", wallpaperId: "monterey" },
  ...PROJECTS.map((p, i) => ({
    id: `project-${i}`, name: `${p.name} Cover`, album: "Projects", kind: "photo",
    file: ["IMG_1987.HEIC", "IMG_1993.HEIC", "IMG_2001.JPG", "IMG_2010.HEIC"][i],
    date: ["2026-11-18", "2026-11-19", "2026-11-21", "2026-11-22"][i],
    css: `linear-gradient(135deg,${["#ec4899,#f43f5e", "#0ea5e9,#2563eb", "#f59e0b,#ea580c", "#10b981,#0d9488"][i]})`,
  })),
  /* Rizqi's real photos — files in public/photos/ (sent 2026-11-29).
     Display filenames/dates are presentational (WhatsApp strips EXIF);
     the damaged-port shot keeps its real watermark date, 2026-06-08. */
  { id: "rz-01", src: "/photos/rizqi-01.jpg", file: "IMG_2401.HEIC", name: "Tarik Kabel Fiber", date: "2026-11-24", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-02", src: "/photos/rizqi-02.jpg", file: "IMG_2402.HEIC", name: "Naik Tiang ODP", date: "2026-11-10", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-03", src: "/photos/rizqi-03.jpg", file: "IMG_2403.JPG", name: "Kerja di Tiang ODP", date: "2026-11-10", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-04", src: "/photos/rizqi-04.jpg", file: "IMG_2404.HEIC", name: "Di Atas Tiang", date: "2026-10-28", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-05", src: "/photos/rizqi-05.jpg", file: "IMG_2405.JPG", name: "Port ODP Close-Up", date: "2026-10-28", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-06", src: "/photos/rizqi-06.jpg", file: "IMG_2406.HEIC", name: "Lembur Malam", date: "2026-09-19", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-07", src: "/photos/rizqi-07.jpg", file: "IMG_2407.JPG", name: "Siap Berangkat", date: "2026-08-30", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-08", src: "/photos/rizqi-08.jpg", file: "IMG_2408.HEIC", name: "Rehat Sejenak", date: "2026-08-12", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-09", src: "/photos/rizqi-09.jpg", file: "IMG_2409.JPG", name: "Servis Laptop Acer", date: "2026-07-15", kind: "photo", album: "Servis & Tech" },
  { id: "rz-10", src: "/photos/rizqi-10.jpg", file: "IMG_2410.HEIC", name: "Port Charger Rusak", date: "2026-06-08", kind: "photo", album: "Servis & Tech" },
  { id: "rz-11", src: "/photos/rizqi-11.jpg", file: "IMG_2411.JPG", name: "Komponen SMD", date: "2026-05-21", kind: "photo", album: "Servis & Tech" },
  { id: "rz-12", src: "/photos/rizqi-12.jpg", file: "IMG_2412.JPG", name: "Intel Core i9-11900K", date: "2026-03-14", kind: "photo", album: "Servis & Tech" },
  { id: "rz-13", src: "/photos/rizqi-13.jpg", file: "IMG_2413.HEIC", name: "GeekVape & Crackz", date: "2026-02-08", kind: "photo", album: "Servis & Tech" },
  { id: "rz-14", src: "/photos/rizqi-14.jpg", file: "IMG_2414.JPG", name: "Duo Siamese", date: "2026-11-02", kind: "photo", album: "Pets", people: true },
  { id: "rz-15", src: "/photos/rizqi-15.jpg", file: "IMG_2415.JPG", name: "Meme Kucing Jawa", date: "2026-06-25", kind: "photo", album: "Pets", people: true },
  { id: "rz-16", src: "/photos/rizqi-16.jpg", file: "IMG_2416.HEIC", name: "Kitten Oren 1", date: "2026-11-26", kind: "photo", album: "Pets", people: true },
  { id: "rz-17", src: "/photos/rizqi-17.jpg", file: "IMG_2417.HEIC", name: "Kitten Oren 2", date: "2026-11-26", kind: "photo", album: "Pets", people: true },
  { id: "rz-18", src: "/photos/rizqi-18.jpg", file: "IMG_2418.HEIC", name: "Kitten Oren 3", date: "2026-11-25", kind: "photo", album: "Pets", people: true },
  { id: "rz-19", src: "/photos/rizqi-19.jpg", file: "IMG_2419.HEIC", name: "Merah Putih Ngoro", date: "2026-08-17", kind: "photo", album: "Jombang" },
  { id: "rz-20", src: "/photos/rizqi-20.jpg", file: "IMG_2420.JPG", name: "Ngoro di Malam Hari", date: "2026-10-03", kind: "photo", album: "Jombang" },
  { id: "rz-21", src: "/photos/rizqi-21.jpg", file: "IMG_2421.HEIC", name: "Cuci Truk Kuning", date: "2026-04-18", kind: "photo", album: "Jombang" },
  { id: "rz-22", src: "/photos/rizqi-22.jpg", file: "IMG_2422.HEIC", name: "Selfie Spion — Berhelm", date: "2026-11-15", kind: "photo", album: "Jombang", people: true },
  { id: "rz-23", src: "/photos/rizqi-23.jpg", file: "IMG_2423.JPG", name: "Selfie Spion di Rumah", date: "2026-09-27", kind: "photo", album: "Jombang", people: true },
  { id: "rz-24", src: "/photos/rizqi-24.jpg", file: "IMG_2424.HEIC", name: "Nongkrong Malam", date: "2025-12-31", kind: "photo", album: "Jombang", people: true },
  { id: "rz-25", src: "/photos/rizqi-25.jpg", file: "IMG_2425.JPG", name: "Jalan Pinus Wonosalam", date: "2026-01-11", kind: "photo", album: "Jalan-Jalan", people: true },
  { id: "rz-26", src: "/photos/rizqi-26.jpg", file: "IMG_2426.HEIC", name: "Pantai Berkabut", date: "2025-12-26", kind: "photo", album: "Jalan-Jalan", people: true },
  { id: "rz-27", src: "/photos/rizqi-27.jpg", file: "IMG_2427.JPG", name: "Anime Pink", date: "2026-11-05", kind: "photo", album: "Wallpapers" },
  { id: "rz-28", src: "/photos/rizqi-28.jpg", file: "IMG_2428.HEIC", name: "Gojo Satoru", date: "2026-10-19", kind: "photo", album: "Wallpapers" },
  { id: "rz-29", src: "/photos/rizqi-29.jpg", file: "IMG_2429.PNG", name: "Speedtest 82 Mbps", date: "2026-11-21", kind: "screenshot", album: "Kerja Lapangan" },
  { id: "rz-30", src: "/photos/rizqi-30.jpg", file: "IMG_2430.JPG", name: "Foto Bareng Teman SMA", date: "2026-05-16", kind: "photo", album: "Jombang", people: true },
];
/* Sidebar albums (Screenshots lives under Pinned instead), first-seen order. */
const PHOTO_ALBUMS = (() => {
  const m = new Map();
  for (const p of PHOTO_ITEMS) {
    if (p.album === "Screenshots") continue;
    if (!m.has(p.album)) m.set(p.album, { name: p.album, cover: p.css, coverSrc: p.src, count: 0 });
    m.get(p.album).count++;
  }
  return [...m.values()];
})();
const PHOTO_ZOOMS = [96, 132, 176, 232]; // grid minmax px per zoom step
const PHOTO_MODES = ["Years", "Months", "Days", "All Photos"];
/* "May 31 – Jun 6, 2026"-style range label for a set of photos. */
function photoRangeLabel(items) {
  if (!items.length) return "";
  const ds = items.map((p) => dayjs(p.date)).sort((a, b) => a.valueOf() - b.valueOf());
  const a = ds[0], b = ds[ds.length - 1];
  if (a.isSame(b, "day")) return a.format("MMM D, YYYY");
  if (a.isSame(b, "month")) return `${a.format("MMM D")} – ${b.format("D, YYYY")}`;
  if (a.isSame(b, "year")) return `${a.format("MMM D")} – ${b.format("MMM D, YYYY")}`;
  return `${a.format("MMM D, YYYY")} – ${b.format("MMM D, YYYY")}`;
}
function Photos() {
  const set = useStore((s) => s.set);
  const favsArr = useStore((s) => s.photoFavs);
  const favs = useMemo(() => new Set(favsArr || []), [favsArr]);
  const [section, setSection] = useState({ type: "library" });
  const [viewing, setViewing] = useState(null);
  const [sel, setSel] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState("Years");
  const [modeOpen, setModeOpen] = useState(false);
  const [square, setSquare] = useState(false);
  const toggleFav = (id) => set({ photoFavs: favs.has(id) ? (favsArr || []).filter((x) => x !== id) : [...(favsArr || []), id] });
  const sorted = useMemo(() => [...PHOTO_ITEMS].sort((a, b) => b.date.localeCompare(a.date) || b.file.localeCompare(a.file)), []);
  const go = (s) => { setSection(s); setSel(null); };
  /* One-shot "show this photo" requests from Spotlight: jump to the
     Library and open the photo in the viewer. Consumed once per nonce. */
  const photosRequest = useStore((s) => s.photosRequest);
  const consumedPhotoNonce = useRef(0);
  useEffect(() => {
    if (!photosRequest || photosRequest.nonce === consumedPhotoNonce.current) return;
    consumedPhotoNonce.current = photosRequest.nonce;
    const item = PHOTO_ITEMS.find((p) => p.id === photosRequest.id);
    if (item) { setSection({ type: "library" }); setSel(item.id); setViewing(item); }
    set({ photosRequest: null });
  }, [photosRequest]);

  /* Resolve the current sidebar selection into a titled, filtered view. */
  const view = (() => {
    switch (section.type) {
      case "favorites": return { title: "Favorites", items: sorted.filter((p) => favs.has(p.id)), empty: { icon: Heart, title: "No Favorites", sub: "Tap the heart on a photo to add it here." } };
      case "recent": { const it = sorted.slice(0, 8); return { title: "Recently Saved", items: it, sub: photoRangeLabel(it) }; }
      case "map": return { title: "Map", items: sorted, sub: "Jombang, Jawa Timur" };
      case "screenshots": return { title: "Screenshots", items: sorted.filter((p) => p.kind === "screenshot"), empty: { icon: Camera, title: "No Screenshots", sub: "Screenshots you take appear here." } };
      case "people": return { title: "People & Pets", items: sorted.filter((p) => p.people), sub: "Rizqi & Family", empty: { icon: Users, title: "No People Found", sub: "Photos with faces appear here." } };
      case "deleted": return { title: "Recently Deleted", items: [], locked: { title: "Recently Deleted is Empty", sub: "Photos and videos you delete stay here for 30 days." } };
      case "hidden": return { title: "Hidden", items: [], locked: { title: "Hidden Album is Locked", sub: "Your hidden photos and videos are protected." } };
      case "album": { const it = sorted.filter((p) => p.album === section.album); return { title: section.album, items: it, sub: photoRangeLabel(it) }; }
      case "collections": return { title: "Collections", items: sorted, sub: `${PHOTO_ALBUMS.length} Albums · ${sorted.length} Photos` };
      case "albums": return { title: "Albums", items: sorted, sub: `${PHOTO_ALBUMS.length} Albums` };
      default: return { title: "Library", items: sorted, sub: photoRangeLabel(sorted) };
    }
  })();
  const items = view.items;

  if (viewing) {
    const p = viewing;
    const list = items.some((x) => x.id === p.id) ? items : sorted;
    const idx = list.findIndex((x) => x.id === p.id);
    const prev = idx > 0 ? list[idx - 1] : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    return (
      <div className="flex flex-col h-full text-sm bg-neutral-100 dark:bg-neutral-950">
        <div className="flex items-center gap-2 px-3 py-2 shrink-0">
          <button onClick={() => setViewing(null)} className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[13px]"><ChevronLeft size={15} /> {view.title}</button>
          <div className="flex-1" />
          <button onClick={() => prev && setViewing(prev)} disabled={!prev} title="Previous" className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"><ChevronLeft size={17} /></button>
          <button onClick={() => next && setViewing(next)} disabled={!next} title="Next" className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"><ChevronRight size={17} /></button>
          <button onClick={() => toggleFav(p.id)} title="Favorite" className={`p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 ${favs.has(p.id) ? "text-rose-500" : "opacity-70"}`}><Heart size={17} fill={favs.has(p.id) ? "currentColor" : "none"} /></button>
          {(p.wallpaperId || p.src) && <button onClick={() => set({ wallpaper: p.wallpaperId || p.src })} className="px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs">Set as Wallpaper</button>}
        </div>
        {p.src
          ? <div className="flex-1 min-h-0 m-3 mt-0 rounded-xl shadow-lg overflow-hidden bg-black/85"><img src={p.src} alt={p.name} draggable={false} className="block w-full h-full object-contain" /></div>
          : <div className="flex-1 m-3 mt-0 rounded-xl shadow-lg" style={{ background: p.css }} />}
        <div className="text-center pb-3 shrink-0"><div className="font-medium">{p.name}</div><div className="text-xs opacity-55">{p.file} · {dayjs(p.date).format("MMM D, YYYY")} · {p.album}</div></div>
      </div>
    );
  }

  /* Group the grid by the Years/Months/Days mode (Collections groups by album). */
  const groups = (() => {
    if (section.type === "collections") return PHOTO_ALBUMS.map((a) => ({ label: a.name, items: sorted.filter((p) => p.album === a.name) })).filter((g) => g.items.length);
    if (mode === "All Photos") return [{ label: null, items }];
    const key = (d) => (mode === "Years" ? d.format("YYYY") : mode === "Months" ? d.format("MMMM YYYY") : d.format("MMM D, YYYY"));
    const m = new Map();
    for (const p of items) { const k = key(dayjs(p.date)); if (!m.has(k)) m.set(k, []); m.get(k).push(p); }
    return [...m.entries()].map(([label, gItems]) => ({ label, items: gItems }));
  })();

  /* Every sidebar glyph shares the Library icon's blue (#0A84FF, fixed in
     both light and dark mode, exactly like the Library row itself). */
  const iconBlue = "text-[#0A84FF]";
  const Row = ({ icon: Icon, label, active, onClick, lock, thumb, thumbSrc }) => (
    <button onClick={onClick} className={`flex items-center gap-2.5 w-full text-left px-2 py-[7px] rounded-[10px] text-[13px] transition-colors ${active ? "bg-black/[0.07] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
      {thumbSrc
        ? <img src={thumbSrc} alt="" draggable={false} className="w-[22px] h-[22px] rounded-[5px] shrink-0 shadow-sm ring-1 ring-black/10 object-cover" />
        : thumb
        ? <span className="w-[22px] h-[22px] rounded-[5px] shrink-0 shadow-sm ring-1 ring-black/10" style={{ background: thumb }} />
        : <Icon size={17} className={`shrink-0 ${iconBlue}`} />}
      <span className="flex-1 truncate">{label}</span>
      {lock && <Lock size={12} className={`${iconBlue} opacity-60 shrink-0`} />}
    </button>
  );
  const GroupLabel = ({ children }) => <div className="px-2 pt-3.5 pb-1 text-[11px] font-semibold opacity-50">{children}</div>;

  const Thumb = (p) => (
    <div key={p.id} className="min-w-0">
      <div onClick={() => setSel(p.id)} onDoubleClick={() => setViewing(p)} title={`${p.name} — double-click to open`}
        className="relative w-full rounded-[10px] overflow-hidden group shadow-sm cursor-pointer"
        style={{ background: p.css, aspectRatio: square ? "1 / 1" : "4 / 3", boxShadow: sel === p.id ? "0 0 0 2.5px var(--accent, #0A84FF)" : undefined }}>
        {p.src && <img src={p.src} alt={p.name} draggable={false} className="absolute inset-0 w-full h-full object-cover" />}
        <span onClick={(e) => { e.stopPropagation(); toggleFav(p.id); }} title="Favorite"
          className={`absolute top-1.5 left-1.5 w-[20px] h-[20px] rounded-full bg-white/85 shadow grid place-items-center transition-opacity ${favs.has(p.id) ? "opacity-100 text-rose-500" : "text-neutral-500 opacity-0 group-hover:opacity-100"}`}>
          <Heart size={11} fill={favs.has(p.id) ? "currentColor" : "none"} />
        </span>
        {p.icloud && <span className="absolute top-1.5 right-1.5 w-[18px] h-[18px] rounded-full bg-white/85 text-neutral-600 grid place-items-center shadow"><Download size={10} /></span>}
        {favs.has(p.id) && <Heart size={14} className="absolute bottom-1.5 left-1.5 text-white drop-shadow-md" fill="currentColor" />}
        {p.kind === "video" && <span className="absolute bottom-1.5 right-1.5 text-[10px] font-medium text-white bg-black/55 rounded px-1 py-px">{p.dur}</span>}
      </div>
      <div className="mt-1 text-[11px] leading-tight text-neutral-500 dark:text-neutral-400 truncate">{p.file}</div>
    </div>
  );

  const capsule = "h-8 rounded-full bg-neutral-800/90 dark:bg-neutral-700/90 text-white shadow-md backdrop-blur flex items-center shrink-0";

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <aside className="w-[216px] max-[640px]:w-[152px] shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2 flex-1">
          <Row icon={Images} label="Library" active={section.type === "library"} onClick={() => go({ type: "library" })} />
          <Row icon={Layers} label="Collections" active={section.type === "collections"} onClick={() => go({ type: "collections" })} />
          <GroupLabel>Pinned</GroupLabel>
          <Row icon={Heart} label="Favorites" active={section.type === "favorites"} onClick={() => go({ type: "favorites" })} />
          <Row icon={History} label="Recently Saved" active={section.type === "recent"} onClick={() => go({ type: "recent" })} />
          <Row icon={MapIcon} label="Map" active={section.type === "map"} onClick={() => go({ type: "map" })} />
          <Row icon={Camera} label="Screenshots" active={section.type === "screenshots"} onClick={() => go({ type: "screenshots" })} />
          <Row icon={Users} label="People & Pets" active={section.type === "people"} onClick={() => go({ type: "people" })} />
          <Row icon={Trash2} label="Recently Deleted" lock active={section.type === "deleted"} onClick={() => go({ type: "deleted" })} />
          <Row icon={EyeOff} label="Hidden" lock active={section.type === "hidden"} onClick={() => go({ type: "hidden" })} />
          <GroupLabel>Albums</GroupLabel>
          <Row icon={LayoutGrid} label="All Albums" active={section.type === "albums"} onClick={() => go({ type: "albums" })} />
          {PHOTO_ALBUMS.map((a) => (
            <Row key={a.name} label={a.name} thumb={a.cover} thumbSrc={a.coverSrc} active={section.type === "album" && section.album === a.name} onClick={() => go({ type: "album", album: a.name })} />
          ))}
        </div>
      </aside>

      <div className="flex-1 relative min-w-0 flex flex-col">
        {/* Translucent header — the grid scrolls underneath it. */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-start gap-2.5 px-5 pt-4 pb-3 bg-[#f5f5f7]/75 dark:bg-[#1e1e1e]/75 backdrop-blur-xl">
          <div className="flex-1 min-w-0">
            <h2 className="text-[22px] leading-6 font-bold truncate">{view.title}</h2>
            <div className="text-[13px] opacity-55 truncate">{view.sub || photoRangeLabel(items)}</div>
          </div>
          <button onClick={() => setSquare(!square)} title="Toggle aspect ratio" className={`${capsule} px-2.5 hover:bg-neutral-700 dark:hover:bg-neutral-600`}><RectangleHorizontal size={15} /></button>
          <div className={capsule}>
            <button onClick={() => setZoom((z) => Math.max(0, z - 1))} disabled={zoom === 0} title="Zoom out" className="pl-3 pr-2 h-full grid place-items-center disabled:opacity-35"><Minus size={15} /></button>
            <span className="w-px h-4 bg-white/25" />
            <button onClick={() => setZoom((z) => Math.min(PHOTO_ZOOMS.length - 1, z + 1))} disabled={zoom === PHOTO_ZOOMS.length - 1} title="Zoom in" className="pr-3 pl-2 h-full grid place-items-center disabled:opacity-35"><Plus size={15} /></button>
          </div>
          <div className="relative shrink-0">
            <button onClick={() => setModeOpen((o) => !o)} className={`${capsule} px-3 gap-1 text-[13px] font-medium hover:bg-neutral-700 dark:hover:bg-neutral-600`}>{mode}<ChevronDown size={13} /></button>
            {modeOpen && (
              <>
                <button aria-hidden className="fixed inset-0 z-30 cursor-default" onClick={() => setModeOpen(false)} />
                <div className="absolute right-0 top-10 z-40 w-44 rounded-xl bg-white dark:bg-neutral-800 shadow-xl ring-1 ring-black/10 dark:ring-white/10 p-1 text-[13px] text-neutral-800 dark:text-neutral-100">
                  {PHOTO_MODES.map((m) => (
                    <button key={m} onClick={() => { setMode(m); setModeOpen(false); }} className="flex items-center w-full px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-left">
                      <span className="w-5 shrink-0">{mode === m && <Check size={13} />}</span>{m}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-[74px]">
          {view.locked ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center gap-1.5 opacity-70">
              <Lock size={34} className="opacity-40 mb-1" />
              <div className="text-[15px] font-semibold">{view.locked.title}</div>
              <p className="text-[13px] opacity-60 max-w-[260px]">{view.locked.sub}</p>
            </div>
          ) : section.type === "albums" ? (
            <div className="grid gap-x-3 gap-y-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${PHOTO_ZOOMS[zoom] + 40}px, 1fr))` }}>
              {PHOTO_ALBUMS.map((a) => (
                <button key={a.name} onClick={() => go({ type: "album", album: a.name })} className="text-left min-w-0 group">
                  <span className="relative block w-full rounded-[12px] overflow-hidden shadow-sm ring-1 ring-black/[0.04] group-hover:shadow-md transition-shadow" style={{ background: a.cover, aspectRatio: "4 / 3" }}>{a.coverSrc && <img src={a.coverSrc} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />}</span>
                  <span className="block mt-1.5 text-[13px] font-medium truncate">{a.name}</span>
                  <span className="block text-[12px] opacity-50">{a.count} Photos</span>
                </button>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center gap-1.5 opacity-70">
              {view.empty && <view.empty.icon size={34} className="opacity-40 mb-1" />}
              <div className="text-[15px] font-semibold">{view.empty ? view.empty.title : "No Photos"}</div>
              <p className="text-[13px] opacity-60 max-w-[260px]">{view.empty ? view.empty.sub : "Nothing here yet."}</p>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.label || "all"} className="mb-5">
                {g.label && <h3 className="text-[15px] font-semibold mb-2.5">{g.label}</h3>}
                <div className="grid gap-x-2 gap-y-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${PHOTO_ZOOMS[zoom]}px, 1fr))` }}>
                  {g.items.map(Thumb)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
function Weather() {
  /* Same live Ngoro data path as the desktop Weather widget (shared hook,
     shared cache): Open-Meteo → wttr.in → static Ngoro snapshot. */
  const wx = useNgoroWeather();
  const info = wmoInfo(wx.code);
  const hourLabel = (h) => {
    if (h === "Now") return "Now";
    const hr = Number(h.slice(0, 2));
    return `${hr % 12 === 0 ? 12 : hr % 12} ${hr >= 12 ? "PM" : "AM"}`;
  };
  return (<div className="h-full overflow-y-auto bg-gradient-to-b from-sky-500 to-indigo-600 text-white p-6 text-sm">
    <div className="text-2xl font-semibold">Ngoro, Jombang</div><div className="text-6xl font-thin my-1">{wx.temp}°</div>
    <div className="opacity-90">{info.label} · H:{wx.hi}° L:{wx.lo}°</div>
    <div className="flex gap-4 mt-6 bg-white/15 rounded-2xl p-3 overflow-x-auto">{wx.hourlyFull.map(([h, t, code], i) => { const HIcon = wmoInfo(code).Icon; return (<div key={`${h}-${i}`} className="text-center shrink-0"><div className="text-xs opacity-80">{hourLabel(h)}</div><HIcon className="mx-auto my-1" size={18} /><div className="font-medium">{t}</div></div>); })}</div>
    <div className="mt-4 bg-white/15 rounded-2xl p-3">{wx.daily.map((d) => { const DIcon = wmoInfo(d.code).Icon; return (<div key={d.day} className="flex items-center py-1"><span className="w-16">{d.day}</span><DIcon size={15} className="opacity-90" /><span className="flex-1" /><span className="opacity-80">{d.lo}°</span><span className="font-medium ml-3">{d.hi}°</span></div>); })}</div>
    <p className="text-[11px] opacity-70 mt-3">Live weather for Ngoro, Jombang — data by Open-Meteo (fallback wttr.in).</p></div>);
}
/* ================= Maps — Ngoro / Jombang (Rizqi's home turf) ============
   Sidebar (Library + Recents) + floating place card over a REAL map:
   Leaflet + OpenStreetMap tiles, verified lat/lon per place (Nominatim),
   and real driving routes from OSRM (router.project-osrm.org) drawn from
   Home (Ngoro) to the selected place. Falls back to a straight dashed
   "estimasi" line when OSRM is unreachable. ============================= */
const MAP_PLACES = [
  { id: "home", name: "Home", cat: "Rumah", area: "Ngoro, Jombang", sub: "Lokasi Saya · Ngoro", color: "#0A84FF", Icon: Home, lat: -7.68386, lon: 112.25804,
    rating: "5.0", reviews: "1", price: "—", hours: "24 Jam",
    photos: ["from-sky-300 to-blue-500", "from-amber-200 to-orange-400"],
    about: "Rumah sekaligus studio kerja Rizqi di Kecamatan Ngoro, Kabupaten Jombang. Dari sini semua proyek freelance dikerjakan — termasuk macOS portofolio yang sedang kamu buka ini.",
    review: { text: "Tempat paling produktif di Ngoro. Kopi selalu tersedia.", by: "Rizqi" },
    good: [[Wifi, "Wi-Fi Fiber 50 Mbps"], [Car, "Parkir Motor & Mobil"], [Clock, "Buka 24 Jam"]] },
  { id: "kantor", name: "Kecamatan Ngoro", cat: "Kantor Kecamatan", area: "Ngoro, Jombang", sub: "Ngoro, Jombang", color: "#8E5BD6", Icon: Landmark, lat: -7.6922673, lon: 112.2716571,
    rating: "4.3", reviews: "128", price: "Gratis", hours: "07.30–14.00",
    photos: ["from-slate-300 to-slate-500", "from-indigo-300 to-indigo-500"],
    about: "Kantor Kecamatan Ngoro — pusat layanan administrasi untuk desa-desa di wilayah Ngoro, dari urusan KTP sampai perizinan usaha.",
    review: { text: "Pelayanannya makin cepat, petugasnya ramah.", by: "Warga Ngoro" },
    good: [[Clock, "Senin–Jumat"], [Car, "Parkir Tersedia"], [Users, "Ramah Keluarga"]] },
  { id: "alun", name: "Alun-Alun Jombang", cat: "Alun-Alun", area: "Jombang", sub: "Kota Jombang", color: "#34A853", Icon: Trees, lat: -7.5571786, lon: 112.2334209,
    rating: "4.6", reviews: "2.314", price: "Gratis", hours: "24 Jam",
    photos: ["from-lime-300 to-green-500", "from-sky-300 to-cyan-500"],
    about: "Lapangan kota di jantung Kabupaten Jombang, diapit Masjid Agung Baitul Mukminin dan Pendopo Kabupaten. Ramai tiap sore, dan jadi lokasi car free day setiap Minggu pagi.",
    review: { text: "Sore hari enak buat jogging, kuliner di sekelilingnya lengkap.", by: "Pengunjung" },
    good: [[Users, "Cocok untuk Keluarga"], [Car, "Parkir Luas"], [CreditCard, "Banyak Kuliner UMKM"]] },
  { id: "ringin", name: "Ringin Contong", cat: "Menara Air · Landmark", area: "Jombang", sub: "Kota Jombang", color: "#12A5B4", Icon: Droplets, lat: -7.5384517, lon: 112.2379869,
    rating: "4.5", reviews: "986", price: "Gratis", hours: "24 Jam",
    photos: ["from-teal-300 to-teal-600", "from-cyan-200 to-sky-400"],
    about: "Menara air peninggalan Belanda dari era 1920-an yang jadi ikon Kota Jombang. Namanya diambil dari pohon beringin (ringin) besar yang dulu menaungi kawasan ini.",
    review: { text: "Spot foto wajib kalau lagi main ke Jombang kota.", by: "Fotografer Lokal" },
    good: [[Users, "Cocok untuk Keluarga"], [Clock, "Bisa Dikunjungi Kapan Saja"], [Car, "Parkir di Tepi Jalan"]] },
  { id: "tebuireng", name: "Makam Gus Dur · Tebuireng", cat: "Wisata Religi", area: "Diwek, Jombang", sub: "Tebuireng, Diwek", color: "#1E8E5A", Icon: MoonStar, lat: -7.6080571, lon: 112.2363791,
    rating: "4.9", reviews: "12.480", price: "Gratis", hours: "24 Jam",
    photos: ["from-emerald-300 to-emerald-600", "from-green-200 to-teal-400"],
    about: "Kompleks Pondok Pesantren Tebuireng yang didirikan KH. Hasyim Asy'ari. Di sini dimakamkan beliau dan KH. Abdurrahman Wahid (Gus Dur), Presiden ke-4 RI — diziarahi peziarah dari seluruh Indonesia.",
    review: { text: "Suasananya tenang dan khidmat. Museum Islam Indonesia di sebelahnya juga wajib mampir.", by: "Peziarah" },
    good: [[Users, "Cocok untuk Keluarga"], [Car, "Parkir Bus & Mobil"], [BookOpen, "Museum Islam Indonesia"]] },
  { id: "stasiun", name: "Stasiun Jombang", cat: "Stasiun Kereta Api", area: "Jombang", sub: "Kota Jombang", color: "#F07D18", Icon: TrainFront, lat: -7.5580145, lon: 112.2332659,
    rating: "4.4", reviews: "1.702", price: "Rp •", hours: "04.00–23.00",
    photos: ["from-orange-300 to-orange-500", "from-amber-200 to-yellow-400"],
    about: "Stasiun utama di jalur selatan Jawa — pemberhentian kereta api jarak jauh jurusan Surabaya, Yogyakarta, sampai Jakarta. Titik berangkat Rizqi kalau ada urusan ke luar kota.",
    review: { text: "Stasiunnya bersih, kereta berangkat tepat waktu.", by: "Penumpang KA" },
    good: [[Wifi, "Wi-Fi Gratis"], [Car, "Parkir Inap Tersedia"], [CreditCard, "Menerima QRIS & Kartu"]] },
  { id: "rsud", name: "RSUD Jombang", cat: "Rumah Sakit", area: "Jombang", sub: "Kota Jombang", color: "#E5484D", Icon: Hospital, lat: -7.5500944, lon: 112.2373322,
    rating: "4.2", reviews: "3.915", price: "Rp ••", hours: "IGD 24 Jam",
    photos: ["from-rose-200 to-rose-400", "from-red-300 to-red-500"],
    about: "Rumah Sakit Umum Daerah Kabupaten Jombang — rumah sakit rujukan utama untuk wilayah Jombang dan sekitarnya, dengan IGD yang siaga 24 jam.",
    review: { text: "IGD-nya sigap, dokternya komunikatif.", by: "Pasien" },
    good: [[Clock, "IGD 24 Jam"], [Car, "Parkir Luas"], [CreditCard, "BPJS & Asuransi"]] },
  { id: "mojoagung", name: "Mojoagung", cat: "Kecamatan", area: "Mojoagung, Jombang", sub: "Gerbang Timur Jombang", color: "#D9930D", Icon: Store, lat: -7.5699054, lon: 112.344923,
    rating: "4.3", reviews: "764", price: "Rp •", hours: "24 Jam",
    photos: ["from-amber-300 to-orange-500", "from-yellow-200 to-amber-400"],
    about: "Kecamatan di jalur utama Jombang–Mojokerto. Persimpangan ramai tempat Rizqi biasa mampir isi bensin dan jajan sebelum lanjut ke Mojokerto atau Surabaya.",
    review: { text: "Kuliner malamnya ramai, sate dan baksonya enak.", by: "Pengendara" },
    good: [[Car, "SPBU & Rest Area Mini"], [CreditCard, "Menerima QRIS"], [Clock, "Ramai 24 Jam"]] },
  { id: "wonosalam", name: "Wonosalam", cat: "Wisata Alam", area: "Wonosalam, Jombang", sub: "Lereng Anjasmoro", color: "#2F7D32", Icon: Mountain, lat: -7.7089248, lon: 112.3708668,
    rating: "4.7", reviews: "1.208", price: "Rp •", hours: "07.00–17.00",
    photos: ["from-green-400 to-emerald-700", "from-lime-300 to-green-500"],
    about: "Kecamatan di lereng Gunung Anjasmoro — udaranya sejuk, terkenal dengan durian lokal, agrowisata, dan air terjun Tretes. Tujuan healing favorit warga Jombang saat akhir pekan.",
    review: { text: "Pagi-pagi kabutnya cantik banget, duriannya juara.", by: "Wisatawan" },
    good: [[Users, "Cocok untuk Keluarga"], [Trees, "Udara Sejuk Pegunungan"], [Car, "Parkir Tersedia"]] },
  { id: "kedungcinet", name: "Kedungcinet", cat: "Wisata Alam", area: "Plandaan, Jombang", sub: "Klitih, Plandaan", color: "#7CB342", Icon: Sprout, lat: -7.4664314, lon: 112.1849929,
    rating: "4.4", reviews: "96", price: "Gratis", hours: "24 Jam",
    photos: ["from-lime-200 to-green-400", "from-emerald-200 to-teal-400"],
    about: "Kawasan hutan dan sungai Kedung Cinet di Desa Klitih, Kecamatan Plandaan — aliran sungai jernih di antara tebing dan pepohonan rindang di utara Jombang. Enak buat trekking ringan atau sekadar menikmati suasana hutan.",
    review: { text: "Sunrise di tengah sawahnya bagus sekali.", by: "Pesepeda" },
    good: [[Trees, "Suasana Asri"], [Users, "Cocok untuk Keluarga"], [Clock, "Bisa Dikunjungi Kapan Saja"]] },
  { id: "mojokerto", name: "Mojokerto", cat: "Kota", area: "Mojokerto", sub: "Kota Tetangga · Timur", color: "#64748B", Icon: Building2, lat: -7.5413377, lon: 112.5094975,
    rating: "4.5", reviews: "5.430", price: "Rp •", hours: "24 Jam",
    photos: ["from-slate-300 to-slate-500", "from-indigo-200 to-indigo-400"],
    about: "Kota tetangga di timur Jombang, bekas jantung Kerajaan Majapahit di kawasan Trowulan. Sekitar 40 menit dari rumah Rizqi lewat Mojoagung.",
    review: { text: "Kotanya rapi, alun-alunnya hidup tiap malam.", by: "Pengunjung" },
    good: [[Car, "Akses Tol Trans Jawa"], [CreditCard, "Menerima QRIS"], [Users, "Cocok untuk Keluarga"]] },
];
/* Apple-Maps-style round pin as a Leaflet divIcon (inline styles only —
   this HTML is injected by Leaflet, outside React/Tailwind). */
const PIN_SVG = (fill, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
const pinIcon = (L, kind) => {
  if (kind === "home")
    return L.divIcon({ className: "osm-pin", iconSize: [18, 18], iconAnchor: [9, 9],
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#0A84FF;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.4)"></div>` });
  if (kind === "sel")
    return L.divIcon({ className: "osm-pin", iconSize: [42, 42], iconAnchor: [21, 21],
      html: `<div style="width:42px;height:42px;border-radius:9999px;background:#F7518E;border:4px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center">${PIN_SVG("#fff", 20)}</div>` });
  return L.divIcon({ className: "osm-pin", iconSize: [24, 24], iconAnchor: [12, 12],
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:#fff;border:1px solid rgba(0,0,0,.12);box-shadow:0 1px 5px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center">${PIN_SVG("#8a8a8e", 13)}</div>` });
};
const fmtDur = (sec) => {
  const m = Math.max(1, Math.round(sec / 60));
  return m >= 60 ? `${Math.floor(m / 60)} j ${m % 60} mnt` : `${m} mnt`;
};
const fmtKm = (m) => (m / 1000).toFixed(1).replace(".", ",") + " km";
const haversineKm = (a, b) => {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

function Maps() {
  const [sel, setSel] = useState(() => MAP_PLACES.find((p) => p.id === "alun"));
  const [cardOpen, setCardOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [cleared, setCleared] = useState(false);
  const [libSel, setLibSel] = useState("Pinned");
  const [favs, setFavs] = useState(() => new Set());
  const home = MAP_PLACES[0];
  const q = query.trim().toLowerCase();
  const list = q
    ? MAP_PLACES.filter((p) => `${p.name} ${p.area} ${p.cat}`.toLowerCase().includes(q))
    : cleared ? [] : MAP_PLACES;
  const select = (p) => { setSel(p); setCardOpen(true); };
  const toggleFav = (id) => setFavs((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  /* ---- Real map state: Leaflet instance + OSRM route cache ---- */
  const [routes, setRoutes] = useState({}); // placeId -> { main, alt, failed }
  const [mapReady, setMapReady] = useState(false);
  const mapDivRef = useRef(null);
  const leafRef = useRef(null); // { L, map, routeGroup, markers }
  const selectRef = useRef(null);
  selectRef.current = select;

  /* Init Leaflet once (client-only dynamic import — Leaflet touches
     `window` at module load, so it must never be imported during SSR).
     Cleanup removes the map so remounts/StrictMode don't duplicate it. */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapDivRef.current || leafRef.current) return;
      const map = L.map(mapDivRef.current, { zoomControl: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      }).addTo(map);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
      map.setView([home.lat, home.lon], 11);
      const routeGroup = L.layerGroup().addTo(map);
      const markers = new Map();
      for (const p of MAP_PLACES) {
        const mk = L.marker([p.lat, p.lon], { icon: pinIcon(L, p.id === "home" ? "home" : "dot") }).addTo(map);
        mk.on("click", () => selectRef.current?.(p));
        markers.set(p.id, mk);
      }
      leafRef.current = { L, map, routeGroup, markers };
      setMapReady(true);
    })();
    return () => {
      cancelled = true;
      if (leafRef.current) { leafRef.current.map.remove(); leafRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* The Maps window can be dragged/resized — keep Leaflet's size in sync. */
  useEffect(() => {
    if (!mapReady || !mapDivRef.current) return;
    const ro = new ResizeObserver(() => leafRef.current?.map.invalidateSize());
    ro.observe(mapDivRef.current);
    return () => ro.disconnect();
  }, [mapReady]);

  /* Fetch the real driving route Home -> selected place from OSRM
     (cached per place in `routes`). Failure marks the place `failed`
     and the draw effect falls back to a straight dashed estimasi line. */
  useEffect(() => {
    if (sel.id === "home" || routes[sel.id]) return;
    let cancelled = false;
    (async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${home.lon},${home.lat};${sel.lon},${sel.lat}?overview=full&geometries=geojson&alternatives=1`;
        const res = await fetch(url);
        const data = await res.json();
        if (!data.routes?.length) throw new Error("OSRM: no route");
        const conv = (r) => ({ coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]), duration: r.duration, distance: r.distance });
        if (!cancelled) setRoutes((s) => ({ ...s, [sel.id]: { main: conv(data.routes[0]), alt: data.routes[1] ? conv(data.routes[1]) : null, failed: false } }));
      } catch {
        if (!cancelled) setRoutes((s) => ({ ...s, [sel.id]: { main: null, alt: null, failed: true } }));
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, routes]);

  /* Draw pins + route for the current selection and frame the view. */
  useEffect(() => {
    const ctx = leafRef.current;
    if (!mapReady || !ctx) return;
    const { L, map, markers, routeGroup } = ctx;
    map.invalidateSize();
    for (const p of MAP_PLACES) {
      const mk = markers.get(p.id);
      if (!mk) continue;
      mk.setIcon(pinIcon(L, p.id === "home" ? "home" : p.id === sel.id ? "sel" : "dot"));
      mk.setZIndexOffset(p.id === sel.id ? 1000 : 0);
    }
    routeGroup.clearLayers();
    if (sel.id === "home") { map.flyTo([home.lat, home.lon], 13, { duration: 0.6 }); return; }
    const rt = routes[sel.id];
    if (!rt) return; // fetch effect is on it; this effect re-runs when it lands
    const frame = { paddingTopLeft: [280, 40], paddingBottomRight: [40, 40], duration: 0.6 };
    if (rt.failed) {
      const line = L.polyline([[home.lat, home.lon], [sel.lat, sel.lon]], { color: "#0A84FF", weight: 4, dashArray: "2 8", lineCap: "round" }).addTo(routeGroup);
      map.flyToBounds(line.getBounds(), frame);
      return;
    }
    if (rt.alt) L.polyline(rt.alt.coords, { color: "#8E8E93", weight: 5, opacity: 0.85 }).addTo(routeGroup);
    L.polyline(rt.main.coords, { color: "#ffffff", weight: 9, opacity: 0.9 }).addTo(routeGroup);
    const main = L.polyline(rt.main.coords, { color: "#0A84FF", weight: 5.5 }).addTo(routeGroup);
    map.flyToBounds(main.getBounds(), frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, routes, mapReady]);

  /* Route chip data: real OSRM numbers, or a straight-line estimasi
     (haversine distance at ~35 km/h) when OSRM couldn't be reached. */
  const routeInfo = sel.id !== "home" ? routes[sel.id] : null;
  const estKm = haversineKm(home, sel);
  const stars = (r) => {
    const full = Math.round(parseFloat(r));
    return (
      <span className="flex gap-px justify-center">
        {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={11} className={i < full ? "fill-amber-400 text-amber-400" : "fill-black/15 text-black/15 dark:fill-white/20 dark:text-white/20"} />)}
      </span>
    );
  };
  const LIBRARY = [["Pinned", Pin], ["Places", MapPin], ["Guides", BookOpen], ["Routes", Route]];

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* ================= Sidebar — floating rounded card, same as Photos/Finder ================= */}
      <div className="w-[212px] shrink-0 flex flex-col m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl min-h-0">
        <div className="p-2.5 pb-1">
          <div className="flex items-center gap-1.5 rounded-lg bg-black/[0.05] dark:bg-white/10 px-2 py-1.5">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && list[0]) select(list[0]); }}
              placeholder="Search Maps" className="bg-transparent outline-none w-full text-xs" />
            {query && <button onClick={() => setQuery("")} className="opacity-50 hover:opacity-100 shrink-0"><X size={12} /></button>}
          </div>
        </div>
        <div className="px-3 pt-2 pb-1 text-[11px] font-semibold opacity-50">Library</div>
        <div className="px-1.5">
          {LIBRARY.map(([label, I]) => (
            <button key={label} onClick={() => setLibSel(label)}
              className={`w-full flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] ${libSel === label ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}>
              <I size={14} className="text-[#F7518E]" />{label}
            </button>
          ))}
        </div>
        <div className="px-3 pt-3 pb-1 text-[11px] font-semibold opacity-50">Recents</div>
        <div className="flex-1 overflow-y-auto px-1.5 pb-1 min-h-0">
          {list.length === 0 && <div className="px-2 py-2 text-[11.5px] opacity-50">{q ? "Tidak ada hasil untuk pencarian ini." : "Tidak ada tempat terbaru."}</div>}
          {list.map((p) => (
            <button key={p.id} onClick={() => select(p)}
              className={`w-full flex items-center gap-2.5 rounded-md px-2 py-[5px] text-left ${sel.id === p.id ? "bg-[#0a84ff]/[0.12]" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}>
              <span className="w-7 h-7 rounded-full grid place-items-center text-white shrink-0" style={{ background: p.color }}><p.Icon size={13} /></span>
              <span className="min-w-0">
                <span className={`block text-[12.5px] leading-tight truncate ${sel.id === p.id ? "font-semibold" : "font-medium"}`}>{p.name}</span>
                <span className="block text-[10.5px] opacity-55 truncate">{p.sub}</span>
              </span>
            </button>
          ))}
        </div>
        {!cleared && !q && (
          <button onClick={() => setCleared(true)} className="text-left px-3 py-1 text-[11.5px] text-[#0a84ff] hover:underline">Clear Recents</button>
        )}
        <div className="px-3 py-2 border-t border-black/[0.06] dark:border-white/[0.08] text-[10.5px] opacity-50">Terms &amp; Conditions &gt;</div>
      </div>

      {/* ================= Map area — real OpenStreetMap via Leaflet ================= */}
      <div className="relative flex-1 overflow-hidden bg-[#E8E2CF] dark:bg-[#26301F]">
        <div ref={mapDivRef} className="absolute inset-0 z-0" />

        {/* avatar + right controls */}
        <div className="absolute top-2.5 right-2.5 z-[1060]"><Avatar size={30} className="ring-2 ring-white/70 shadow" /></div>
        <div className="absolute right-2.5 top-[92px] z-[1060] flex flex-col gap-2">
          <button title="3D" className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 text-[11px] font-bold grid place-items-center hover:bg-white dark:hover:bg-neutral-700">3D</button>
          <button title="Compass" className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 grid place-items-center hover:bg-white dark:hover:bg-neutral-700"><Compass size={16} /></button>
          <button title="My Location" onClick={() => select(home)} className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 grid place-items-center hover:bg-white dark:hover:bg-neutral-700"><Navigation size={15} className="text-[#0a84ff]" /></button>
        </div>

        {/* route chips — real OSRM duration + distance, top-center/right
            of the map so they never hide behind the place card */}
        {sel.id !== "home" && (
          <div className="absolute top-3 z-[1050] -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-none" style={{ left: "calc(50% + 118px)" }}>
            {!routeInfo && (
              <span className="block bg-white/90 dark:bg-neutral-800/90 text-[10.5px] font-semibold px-2 py-[3px] rounded-md shadow ring-1 ring-black/10 whitespace-nowrap">Menghitung rute…</span>
            )}
            {routeInfo && !routeInfo.failed && (
              <>
                <span className="block bg-[#0a84ff] text-white text-[10.5px] font-bold px-2 py-[3px] rounded-md shadow whitespace-nowrap">{fmtDur(routeInfo.main.duration)} · Tercepat · {fmtKm(routeInfo.main.distance)}</span>
                {routeInfo.alt && (
                  <span className="block bg-white/90 dark:bg-neutral-800/90 text-[10.5px] font-semibold px-2 py-[3px] rounded-md shadow ring-1 ring-black/10 whitespace-nowrap">{fmtDur(routeInfo.alt.duration)} · {fmtKm(routeInfo.alt.distance)}</span>
                )}
              </>
            )}
            {routeInfo?.failed && (
              <span className="block bg-[#0a84ff] text-white text-[10.5px] font-bold px-2 py-[3px] rounded-md shadow whitespace-nowrap">±{fmtDur(estKm / 35 * 3600)} · {fmtKm(estKm * 1000)} · estimasi</span>
            )}
          </div>
        )}

        {/* ================= Place detail card ================= */}
        {cardOpen && (
          <div className="absolute left-3 top-3 z-[1100] w-[248px] max-h-[calc(100%-24px)] overflow-y-auto rounded-2xl bg-white/92 dark:bg-neutral-800/92 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-3.5">
            <button onClick={() => setCardOpen(false)} title="Close" className="absolute right-2.5 top-2.5 p-1 rounded-full opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10"><X size={14} /></button>
            <div className="text-[10px] font-semibold tracking-wide opacity-40 flex items-center gap-1"><Share size={10} /> TEMPAT</div>
            <div className="text-center mt-1">
              <div className="text-[16.5px] font-bold leading-tight px-3">{sel.name}</div>
              <div className="text-[11.5px] text-[#0a84ff] mt-0.5">{sel.cat} · {sel.area}</div>
            </div>
            <div className="flex justify-center gap-3 mt-2.5">
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Phone size={15} /></span>
                <span className="text-[9.5px] opacity-60">Telepon</span>
              </span>
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Globe size={15} /></span>
                <span className="text-[9.5px] opacity-60">Situs Web</span>
              </span>
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Navigation size={15} /></span>
                <span className="text-[9.5px] opacity-60">Rute</span>
              </span>
            </div>
            <div className="flex justify-between mt-3 px-1 text-center">
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">JAM</span>
                <span className="block text-[10.5px] font-medium mt-0.5">{sel.hours}</span>
              </span>
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">ULASAN</span>
                <span className="block mt-0.5">{stars(sel.rating)}</span>
                <span className="block text-[10px] opacity-60">{sel.rating} ({sel.reviews})</span>
              </span>
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">HARGA</span>
                <span className="block text-[10.5px] font-medium mt-0.5">{sel.price}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-3">
              {sel.photos.map((cls, i) => (
                <span key={i} className={`relative h-[74px] rounded-lg overflow-hidden bg-gradient-to-br ${cls} grid place-items-center`}>
                  <span className="absolute -right-3 -top-4 w-12 h-12 rounded-full bg-white/20" />
                  <sel.Icon size={26} className="text-white/85" />
                </span>
              ))}
            </div>
            <div className="text-[13px] font-semibold mt-3.5 mb-1.5">About</div>
            <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 text-[11.5px] leading-relaxed opacity-90">{sel.about}</div>
            <div className="text-[10.5px] text-[#0a84ff] mt-1.5">More on Wikipedia</div>
            <div className="flex items-baseline justify-between mt-3.5 mb-1.5">
              <span className="text-[13px] font-semibold">Ratings &amp; Reviews</span>
              <span className="text-[10.5px] text-[#0a84ff]">Open Reviews</span>
            </div>
            <div className="flex gap-2">
              <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 text-center w-[86px] shrink-0">
                <div className="text-[19px] font-bold leading-none">{sel.rating}</div>
                <div className="mt-1.5">{stars(sel.rating)}</div>
                <div className="text-[9.5px] opacity-55 mt-1">({sel.reviews})</div>
              </div>
              <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 flex-1">
                <p className="text-[11px] leading-snug italic opacity-85">“{sel.review.text}”</p>
                <p className="text-[10px] opacity-55 mt-1.5">— {sel.review.by}</p>
              </div>
            </div>
            <div className="text-[13px] font-semibold mt-3.5 mb-1.5">Good to Know</div>
            <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] px-2.5 py-1">
              {sel.good.map(([I, text], i) => (
                <div key={i} className={`flex items-center gap-2 py-[5px] text-[11.5px] ${i > 0 ? "border-t border-black/[0.05] dark:border-white/[0.07]" : ""}`}>
                  <I size={13} className="opacity-55 shrink-0" />{text}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1 mt-3.5">
              <button title="Add" className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><Plus size={15} /></button>
              <button title="Favourite" onClick={() => toggleFav(sel.id)} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <Star size={15} className={favs.has(sel.id) ? "fill-amber-400 text-amber-400" : ""} />
              </button>
              <button title="Like" className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><ThumbsUp size={14} /></button>
              <button title="More" className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><Ellipsis size={15} /></button>
              <span className="flex-1" />
              <button className="bg-[#0a84ff] hover:bg-[#0077ed] text-white text-[11.5px] font-semibold px-3 py-1.5 rounded-full">Add Stop</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= Terminal — a shell over the same virtual FS ================= */
function Terminal() {
  /* Reads and writes the SAME shared FS as Finder (store state), so a rename
     or `mkdir` here shows up in Finder immediately — and vice versa. */
  const fsRoot = useStore((s) => s.fsRoot);
  const fsCreate = useStore((s) => s.fsCreate);
  const fsMove = useStore((s) => s.fsMove);
  const fsRename = useStore((s) => s.fsRename);
  const fsTouch = useStore((s) => s.fsTouch);
  const fsTrash = useStore((s) => s.fsTrash);
  const resetDemoData = useStore((s) => s.resetDemoData);
  const [cwd, setCwd] = useState(HOME_PATH);
  const [lines, setLines] = useState(["Last login: " + dayjs().format("ddd MMM D HH:mm:ss") + " on ttys000", "Welcome to Terminal on macOS. Type `help` to begin — try `ls`, `cd Projects`, `cat README.md`."]);
  const [cmd, setCmd] = useState("");
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollTo(0, ref.current.scrollHeight); }, [lines]);
  // If the folder we were standing in got moved/trashed elsewhere, fall back home.
  const baseCwd = nodeAt(fsRoot, cwd) ? cwd : HOME_PATH;
  const dispPath = baseCwd.length >= 2 && baseCwd[0] === "Users" && baseCwd[1] === "rizqi" ? "~" + (baseCwd.length > 2 ? "/" + baseCwd.slice(2).join("/") : "") : "/" + baseCwd.join("/");
  const resolve = (input) => {
    if (!input) return baseCwd;
    let parts = input.startsWith("/") ? [] : input === "~" || input.startsWith("~/") ? [] : [...baseCwd];
    let segs = input.replace(/^~\//, "").split("/").filter((sg) => sg && sg !== ".");
    if (input === "~") return [...HOME_PATH];
    if (input.startsWith("~/")) parts = [...HOME_PATH];
    for (const sg of segs) { if (sg === "..") parts.pop(); else parts.push(sg); }
    return parts;
  };
  const run = (raw) => {
    const c = raw.trim(); const [base, ...args] = c.split(/\s+/); const low = base.toLowerCase(); const arg = args.join(" ").replace(/["']/g, "");
    const out = [`rizqi@MacBook-Pro ${dispPath} % ${c}`];
    const node = nodeAt(fsRoot, baseCwd);
    const todayStr = dayjs().format("YYYY-MM-DD");
    if (low === "help") out.push("Shell: pwd, ls [path], cd <dir>, cat <file>, mkdir <dir>, touch <file>, mv <src> <dst>, rm [-r] <file>, echo, date, whoami, hostname, clear, open <app>", "Portfolio: about, projects, skills, socials, neofetch · Demo: reset-demo (restore files, notes & calendar)");
    else if (low === "pwd") out.push("/" + baseCwd.join("/"));
    else if (low === "whoami") out.push("rizqi");
    else if (low === "hostname") out.push("MacBook-Pro");
    else if (low === "date") out.push(dayjs().format("ddd MMM D HH:mm:ss [WIB] YYYY"));
    else if (low === "echo") out.push(arg);
    else if (low === "ls") {
      const p = arg ? resolve(arg) : baseCwd; const n = nodeAt(fsRoot, p);
      if (!n) out.push(`ls: ${arg}: No such file or directory`);
      else if (n.t !== "dir") out.push(n.n);
      else out.push((n.kids || []).map((k) => (k.t === "dir" ? k.n + "/" : k.n)).join("   ") || "(empty)");
    }
    else if (low === "cd") {
      if (!arg || arg === "~") setCwd(HOME_PATH);
      else { const p = resolve(arg); const n = nodeAt(fsRoot, p); if (!n) out.push(`cd: no such file or directory: ${arg}`); else if (n.t !== "dir") out.push(`cd: not a directory: ${arg}`); else setCwd(p); }
    }
    else if (low === "cat") {
      if (!arg) out.push("usage: cat <file>");
      else { const n = nodeAt(fsRoot, resolve(arg)); if (!n) out.push(`cat: ${arg}: No such file or directory`); else if (n.t === "dir") out.push(`cat: ${arg}: Is a directory`); else if (n.content) out.push(...n.content.split("\n")); else out.push(`cat: ${arg}: binary file (preview it in Finder with Quick Look)`); }
    }
    else if (low === "mkdir") {
      if (!arg) out.push("usage: mkdir <directory>");
      else {
        const p = resolve(arg); const parentPath = p.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
        if (nodeAt(fsRoot, p)) out.push(`mkdir: ${arg}: File exists`);
        else if (!parent || parent.t !== "dir") out.push(`mkdir: ${arg}: No such file or directory`);
        else if (!fsCreate("fs", parentPath, { n: p[p.length - 1], t: "dir", mod: todayStr, kids: [] })) out.push(`mkdir: ${arg}: File exists`);
      }
    }
    else if (low === "touch") {
      if (!arg) out.push("usage: touch <file>");
      else {
        const p = resolve(arg); const n = nodeAt(fsRoot, p);
        if (n) fsTouch("fs", p);
        else {
          const parentPath = p.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
          if (!parent || parent.t !== "dir") out.push(`touch: ${arg}: No such file or directory`);
          else if (!fsCreate("fs", parentPath, { n: p[p.length - 1], t: "file", kind: "Text Document", size: "1 KB", mod: todayStr, content: "" })) out.push(`touch: ${arg}: File exists`);
        }
      }
    }
    else if (low === "mv") {
      const ops = args.map((a) => a.replace(/["']/g, ""));
      if (ops.length < 2) out.push("usage: mv <source> <destination>");
      else {
        let handled = false;
        // Try every split point so names containing spaces still resolve.
        for (let i = 1; i < ops.length && !handled; i++) {
          const srcStr = ops.slice(0, i).join(" "); const dstStr = ops.slice(i).join(" ");
          const srcPath = resolve(srcStr); const srcNode = nodeAt(fsRoot, srcPath);
          if (!srcNode) continue;
          const dstPath = resolve(dstStr); const dstNode = nodeAt(fsRoot, dstPath);
          if (dstNode && dstNode.t === "dir") {
            if (fsMove("fs", srcPath, dstPath)) handled = true;
            else { out.push(`mv: rename ${srcStr} to ${dstStr}: File exists`); handled = true; }
          } else if (dstNode) { out.push(`mv: ${dstStr}: File exists`); handled = true; }
          else {
            const parentPath = dstPath.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
            if (!parent || parent.t !== "dir") { out.push(`mv: rename ${srcStr} to ${dstStr}: No such file or directory`); handled = true; }
            else if (fsMove("fs", srcPath, parentPath) && fsRename("fs", [...parentPath, srcNode.n], dstPath[dstPath.length - 1])) handled = true;
            else { out.push(`mv: rename ${srcStr} to ${dstStr}: File exists`); handled = true; }
          }
        }
        if (!handled) out.push(`mv: ${ops[0]}: No such file or directory`);
      }
    }
    else if (low === "rm") {
      const ops = args.map((a) => a.replace(/["']/g, ""));
      const recursive = ops[0] === "-r" || ops[0] === "-rf" || ops[0] === "-fr";
      const target = (recursive ? ops.slice(1) : ops).join(" ");
      if (!target) out.push("usage: rm [-r] <file>");
      else {
        const p = resolve(target); const n = nodeAt(fsRoot, p);
        if (p.length === 0) out.push(`rm: ${target}: Permission denied`);
        else if (!n) out.push(`rm: ${target}: No such file or directory`);
        else if (n.t === "dir" && !recursive) out.push(`rm: ${target}: is a directory`);
        else if (fsTrash("fs", p)) out.push(`Moved "${n.n}" to the Trash — empty it from the Trash app to delete it for good.`);
        else out.push(`rm: ${target}: No such file or directory`);
      }
    }
    else if (low === "reset-demo") { resetDemoData(); setCwd(HOME_PATH); out.push("Demo data reset: files, notes, calendar events and trash restored to their defaults."); }
    else if (low === "about") out.push(`${ME.name} — ${ME.title}. "${ME.tagline}" Based in ${ME.location}. Files live in Finder — try \`cd ~/Documents && cat "About Me.txt"\` (spaces need no quotes here, just type the name).`);
    else if (low === "projects") PROJECTS.forEach((p) => out.push(`• ${p.name} (${p.year}) — ${p.type}`));
    else if (low === "skills") SKILLS.forEach((g) => out.push(`${g.group}: ${g.items.join(", ")}`));
    else if (low === "socials") SOCIALS.forEach((s) => out.push(`${s.name}: ${s.handle} (dummy)`));
    else if (low === "neofetch") out.push("  ██████╗   rizqi@MacBook-Pro", " ██╔═══██╗  OS: macOS 26.1 (web)", " ██║   ██║  Host: Portfolio Desktop", " ╚██████╔╝  Shell: vibe-term 2.0", "  ╚═════╝   Stack: Next.js · React · Tailwind", `             Uptime: since you opened this tab`);
    else if (low === "clear") { setLines([]); setCmd(""); return; }
    else if (low === "open") { const id = arg.toLowerCase(); if (appById(id)) { out.push(`Opening ${appById(id).title}…`); open(id); } else out.push(`open: app not found: ${arg}`); }
    else if (low) out.push(`zsh: command not found: ${base} — try \`help\``);
    setLines((l) => [...l, ...out]); setCmd("");
  };
  return (
    <div className="h-full bg-[#1e1e1e]/95 text-neutral-200 font-mono text-[12.5px] p-3 flex flex-col" onClick={() => document.getElementById("term-in")?.focus()}>
      <div ref={ref} className="flex-1 overflow-auto whitespace-pre-wrap leading-relaxed">{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); run(cmd); }} className="flex gap-2 pt-1 shrink-0">
        <span className="text-emerald-400 whitespace-nowrap">rizqi@MacBook-Pro</span><span className="text-sky-300 whitespace-nowrap">{dispPath}</span><span>%</span>
        <input id="term-in" autoFocus value={cmd} onChange={(e) => setCmd(e.target.value)} className="flex-1 bg-transparent outline-none text-neutral-100 min-w-0" />
      </form>
    </div>
  );
}

/* ================= Calendar — real month, clickable days, add events ================= */
const CAL_DEFS = [["Home", "#ff9500"], ["Work", "#0a84ff"], ["Clients", "#28c840"]];
function CalendarApp() {
  const [monthOff, setMonthOff] = useState(0);
  const [selected, setSelected] = useState(dayjs().format("YYYY-MM-DD"));
  const [hidden, setHidden] = useState(() => new Set());
  const [newTitle, setNewTitle] = useState("");
  const [editing, setEditing] = useState(null); // {idx, title, time, cal} into events[selected]
  // Events live in the shared store and persist across reloads (localStorage).
  const events = useStore((s) => s.calendarEvents);
  const setEvents = useStore((s) => s.setCalendarEvents);
  const base = dayjs().add(monthOff, "month");
  const start = base.startOf("month"); const first = start.day(); const days = start.daysInMonth();
  const cells = [...Array(first).fill(null), ...Array(days).fill(0).map((_, i) => i + 1)];
  const dayKey = (d) => start.date(d).format("YYYY-MM-DD");
  const visible = (ev) => CAL_DEFS.filter(([n]) => !hidden.has(n)).map(([n]) => n).includes(ev.cal);
  const dayEvents = (events[selected] || []).filter(visible);
  const calColor = (name) => CAL_DEFS.find(([n]) => n === name)?.[1] || "#999";
  const addEvent = () => {
    if (!newTitle.trim()) return;
    setEvents((ev) => ({ ...ev, [selected]: [...(ev[selected] || []), { title: newTitle.trim(), time: "12:00", cal: "Home" }] }));
    setNewTitle("");
  };
  const saveEdit = () => {
    if (!editing || !editing.title.trim()) return;
    setEvents((ev) => ({ ...ev, [selected]: (ev[selected] || []).map((x, i) => (i === editing.idx ? { title: editing.title.trim(), time: editing.time || "12:00", cal: editing.cal } : x)) }));
    setEditing(null);
  };
  const deleteEvent = (idx) => {
    setEvents((ev) => ({ ...ev, [selected]: (ev[selected] || []).filter((_, i) => i !== idx) }));
    setEditing(null);
  };
  const miniCells = cells;
  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Mini month + Calendars — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-3 flex-1">
        <div className="text-rose-500 font-semibold text-sm">{base.format("MMMM")}</div>
        <div className="text-xl font-bold mb-2">{base.format("YYYY")}</div>
        <div className="grid grid-cols-7 gap-[2px] text-center text-[10px]">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i} className="opacity-45 py-0.5">{d}</div>)}
          {miniCells.map((d, i) => <div key={i} className={`py-[3px] rounded-full ${d && dayKey(d) === selected ? "bg-rose-500 text-white font-bold" : d === dayjs().date() && monthOff === 0 ? "text-rose-500 font-bold" : "opacity-80"}`}>{d || ""}</div>)}
        </div>
        <div className="pt-4 pb-1 text-[11px] font-semibold opacity-50">Calendars</div>
        {CAL_DEFS.map(([name, hex]) => (
          <label key={name} className="flex items-center gap-2 py-1 cursor-pointer text-[13px]">
            <input type="checkbox" checked={!hidden.has(name)} onChange={() => setHidden((h) => { const n = new Set(h); n.has(name) ? n.delete(name) : n.add(name); return n; })} className="accent-rose-500" />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: hex }} />{name}
          </label>
        ))}
        <p className="pt-4 text-[10px] opacity-40 leading-relaxed">Click a day, type below the grid, and add your own event. Events are saved on this Mac — they survive a reload.</p>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0 p-4 overflow-auto">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-xl font-bold flex-1">{base.format("MMMM YYYY")}</div>
          <button onClick={() => setMonthOff(monthOff - 1)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"><ChevronLeft size={16} /></button>
          <button onClick={() => { setMonthOff(0); setSelected(dayjs().format("YYYY-MM-DD")); setEditing(null); }} className="px-2.5 py-1 rounded-lg ring-1 ring-black/15 dark:ring-white/20 text-xs">Today</button>
          <button onClick={() => setMonthOff(monthOff + 1)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"><ChevronRight size={16} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="text-[11px] opacity-50 py-1">{d}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const k = dayKey(d); const evs = (events[k] || []).filter(visible);
            const isToday = k === dayjs().format("YYYY-MM-DD");
            return (
              <button key={i} onClick={() => { setSelected(k); setEditing(null); }} className={`min-h-14 rounded-xl p-1 text-left align-top ring-1 ${k === selected ? "ring-rose-500 bg-rose-500/[0.07]" : "ring-black/[0.05] dark:ring-white/[0.06] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"}`}>
                <span className={`inline-grid place-items-center w-6 h-6 rounded-full text-[13px] ${isToday ? "bg-rose-500 text-white font-bold" : ""}`}>{d}</span>
                {evs.slice(0, 2).map((ev, j) => <span key={j} className="block truncate text-[10px] mt-0.5 px-1 rounded text-white" style={{ background: calColor(ev.cal) }}>{ev.title}</span>)}
                {evs.length > 2 && <span className="block text-[10px] opacity-50 px-1">+{evs.length - 2} more</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-4 p-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.05]">
          <div className="font-medium text-[13px]">{dayjs(selected).format("dddd, MMMM D")}</div>
          {dayEvents.length === 0 && <div className="opacity-55 text-[13px] mt-1">No events — a clear day. ☀️</div>}
          {(events[selected] || []).map((ev, i) => {
            if (!visible(ev)) return null;
            if (editing?.idx === i) {
              return (
                <div key={i} className="mt-2 p-2 rounded-lg bg-white/70 dark:bg-white/10 flex flex-col gap-2">
                  <input autoFocus value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="bg-transparent outline-none text-[13px] font-medium" placeholder="Event title" />
                  <div className="flex items-center gap-2">
                    <input type="time" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} className="bg-transparent outline-none text-[13px] tabular-nums" />
                    <select value={editing.cal} onChange={(e) => setEditing({ ...editing, cal: e.target.value })} className="bg-transparent outline-none text-[13px]">
                      {CAL_DEFS.map(([n]) => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <div className="flex-1" />
                    <button onClick={saveEdit} className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs">Save</button>
                    <button onClick={() => setEditing(null)} className="px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 text-xs">Cancel</button>
                    <button onClick={() => deleteEvent(i)} title="Delete event" className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            }
            return (
              <div key={i} className="group flex items-center gap-2 mt-1.5 text-[13px]">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: calColor(ev.cal) }} />
                <span className="opacity-60 tabular-nums">{ev.time}</span>
                <span className="flex-1 truncate">{ev.title}</span>
                <button onClick={() => setEditing({ idx: i, title: ev.title, time: ev.time, cal: ev.cal })} title="Edit event" className="p-1 rounded-md opacity-0 group-hover:opacity-70 hover:!opacity-100 hover:bg-black/5 dark:hover:bg-white/10"><Pencil size={13} /></button>
                <button onClick={() => deleteEvent(i)} title="Delete event" className="p-1 rounded-md opacity-0 group-hover:opacity-70 hover:!opacity-100 hover:bg-red-500/15 text-red-500"><Trash2 size={13} /></button>
              </div>
            );
          })}
          <form className="flex gap-2 mt-3" onSubmit={(e) => { e.preventDefault(); addEvent(); }}>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`New event on ${dayjs(selected).format("MMM D")}…`} className="flex-1 bg-white/70 dark:bg-white/10 rounded-lg px-3 py-1.5 outline-none text-[13px]" />
            <button className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-[13px]">Add</button>
          </form>
        </div>
      </div>
    </div>
  );
}
function ClockApp() {
  const [now, setNow] = useState(dayjs()); const [sw, setSw] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!run) return; const t = setInterval(() => setSw((s) => s + 1), 1000); return () => clearInterval(t); }, [run]);
  return (<div className="p-6 text-sm text-center"><div className="text-6xl font-thin tabular-nums">{now.format("HH:mm:ss")}</div>
    <div className="opacity-60 mt-1">{now.format("dddd, MMMM D YYYY")} · Ngoro (WIB)</div>
    <div className="mt-8 p-4 rounded-2xl bg-black/5 dark:bg-white/5"><div className="font-medium mb-1">Stopwatch</div>
      <div className="text-3xl tabular-nums">{String(Math.floor(sw / 60)).padStart(2, "0")}:{String(sw % 60).padStart(2, "0")}</div>
      <div className="flex gap-2 justify-center mt-3"><button onClick={() => setRun(!run)} className="px-4 py-1.5 rounded-full bg-blue-500 text-white">{run ? "Stop" : "Start"}</button>
      <button onClick={() => { setSw(0); setRun(false); }} className="px-4 py-1.5 rounded-full bg-black/10 dark:bg-white/10">Reset</button></div></div></div>);
}

/* ================= Calculator (unchanged) ================= */
function Calculator() {
  const [disp, setDisp] = useState("0"); const [acc, setAcc] = useState(null); const [op, setOp] = useState(null); const [fresh, setFresh] = useState(true);
  const num = (d) => { setDisp(fresh ? String(d) : disp === "0" ? String(d) : disp + d); setFresh(false); };
  const calc = (a, b, o) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : o === "÷" ? (b === 0 ? NaN : a / b) : b;
  const doOp = (o) => { const cur = parseFloat(disp); if (acc !== null && op && !fresh) { const r = calc(acc, cur, op); setAcc(r); setDisp(String(Math.round(r * 1e10) / 1e10)); } else setAcc(cur); setOp(o); setFresh(true); };
  const eq = () => { if (acc !== null && op) { const r = calc(acc, parseFloat(disp), op); setDisp(isNaN(r) ? "Error" : String(Math.round(r * 1e10) / 1e10)); setAcc(null); setOp(null); setFresh(true); } };
  const Btn = ({ c, fn, cls = "bg-neutral-700 text-white" }) => <button onClick={fn} className={`h-14 rounded-full text-lg font-medium active:brightness-125 ${cls}`}>{c}</button>;
  return (<div className="h-full bg-black text-white p-4 flex flex-col"><div className="flex-1 flex items-end justify-end text-5xl font-light px-2 pb-3 overflow-hidden">{disp}</div>
    <div className="grid grid-cols-4 gap-2">
      <Btn c="AC" fn={() => { setDisp("0"); setAcc(null); setOp(null); }} cls="bg-neutral-400 text-black" /><Btn c="+/−" fn={() => setDisp(String(-parseFloat(disp)))} cls="bg-neutral-400 text-black" /><Btn c="%" fn={() => setDisp(String(parseFloat(disp) / 100))} cls="bg-neutral-400 text-black" /><Btn c="÷" fn={() => doOp("÷")} cls="bg-orange-500 text-white" />
      {["7", "8", "9"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="×" fn={() => doOp("×")} cls="bg-orange-500 text-white" />
      {["4", "5", "6"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="−" fn={() => doOp("−")} cls="bg-orange-500 text-white" />
      {["1", "2", "3"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="+" fn={() => doOp("+")} cls="bg-orange-500 text-white" />
      <button onClick={() => num(0)} className="col-span-2 h-14 rounded-full bg-neutral-700 text-lg font-medium text-left pl-6">0</button>
      <Btn c="." fn={() => { if (!disp.includes(".")) { setDisp(fresh ? "0." : disp + "."); setFresh(false); } }} /><Btn c="=" fn={eq} cls="bg-orange-500 text-white" />
    </div></div>);
}

/* ================= Resume / Trash ================= */
function Resume() {
  return (<div className="h-full overflow-auto bg-white text-neutral-800 p-8 text-sm print:p-2">
    <div className="flex justify-between items-start"><div><h1 className="text-2xl font-bold">{ME.name}</h1>
      <p className="text-blue-600 font-medium">{ME.title}</p><p className="italic opacity-70">“{ME.tagline}”</p></div>
      <button onClick={() => window.print()} className="no-print flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs"><Printer size={13} /> Print / PDF</button></div>
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Experience</h3>
    <p><b>Freelance Web Developer</b> — Self-employed (2024—Present)<br />Building marketing sites, dashboards and web apps for local and remote clients.</p>
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Selected Projects</h3>
    {PROJECTS.map((p) => <p key={p.id} className="mb-1"><b>{p.name}</b> ({p.year}) — {p.desc}</p>)}
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Skills</h3>
    {SKILLS.map((g) => <p key={g.group}><b>{g.group}:</b> {g.items.join(", ")}</p>)}
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Contact (dummy)</h3>
    <p>{SOCIALS.map((s) => `${s.name}: ${s.handle}`).join(" · ")}</p></div>);
}
function Trash() {
  const { trashItems, emptyTrash } = useStore();
  return (<div className="p-5 text-sm"><div className="flex justify-between items-center"><H>Trash</H>
    {trashItems.length > 0 && <button onClick={emptyTrash} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs">Empty Trash</button>}</div>
    {trashItems.length === 0 ? <div className="text-center py-10 opacity-50"><img src="/icons/trash.svg" alt="Trash" className="w-12 h-12 mx-auto mb-2" draggable={false} />Trash is empty</div>
      : trashItems.map((t) => <div key={t.id} className="flex items-center gap-2 py-2 border-b border-black/5 dark:border-white/5"><img src={t.node?.t === "dir" ? "/icons/folder.svg" : "/icons/file.svg"} alt="" className="w-5 h-5" draggable={false} />{t.name}</div>)}
    <p className="text-xs opacity-50 mt-3">Tip: right-click any file in Finder → Move to Trash (or <code>rm</code> it in Terminal), and it shows up here (and fills the Dock icon). Emptying the Trash deletes the files for good.</p></div>);
}

/* ================= Simple-but-real apps ================= */
function AppStore() {
  const catalog = [["PixelForge", "Design", "4.9"], ["DeployKit", "Developer Tools", "4.8"], ["FocusFlow", "Productivity", "4.7"], ["WaveForms", "Music", "4.6"]];
  const [got, setGot] = useState({});
  return (<div className="p-5 text-sm"><H>Today</H>{catalog.map(([n, c, r]) => (
    <div key={n} className="flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 grid place-items-center text-white font-bold">{n[0]}</div>
      <div className="flex-1"><div className="font-medium">{n}</div><div className="text-xs opacity-60">{c} · ★ {r}</div></div>
      <button onClick={() => setGot({ ...got, [n]: !got[n] })} className="px-4 py-1.5 rounded-full bg-black/10 dark:bg-white/10 font-semibold text-blue-500 text-xs">{got[n] ? "OPEN" : "GET"}</button></div>))}</div>);
}
function Contacts() {
  return (<div className="p-5 text-sm"><H>Contacts (dummy)</H>
    {[[ME.name, `${ME.title} · ${ME.email}`], ...SOCIALS.map((s) => [s.name, s.handle])].map(([n, d]) => (
      <div key={n} className="flex items-center gap-3 py-2.5 border-b border-black/5 dark:border-white/5">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 text-white grid place-items-center font-bold">{n[0]}</div>
        <div><div className="font-medium">{n}</div><div className="text-xs opacity-60">{d}</div></div></div>))}</div>);
}
function TV() {
  const shows = [["Deploy Day", "Docuseries · 2026", "from-sky-500 to-blue-700"], ["The Last Commit", "Drama · 2025", "from-rose-500 to-red-700"], ["Pixel Perfect", "Design · 2026", "from-amber-400 to-orange-600"], ["Kernel Panic!", "Comedy · 2025", "from-emerald-400 to-teal-600"]];
  return (<div className="p-5 text-sm bg-neutral-950 text-white h-full overflow-auto"><H>Watch Now</H><div className="grid grid-cols-2 gap-3">
    {shows.map(([t, d, c]) => <div key={t} className="rounded-xl overflow-hidden bg-white/5"><div className={`h-24 bg-gradient-to-br ${c} grid place-items-center`}><Play /></div><div className="p-3"><div className="font-medium">{t}</div><div className="text-xs opacity-60">{d}</div></div></div>)}</div></div>);
}
function Podcasts() {
  const eps = [["Build in Public #12", "Shipping the macOS portfolio", "32 min"], ["Vibe Engineering Weekly", "AI pair-programming workflows", "45 min"], ["Freelance Stories", "First international client", "28 min"]];
  const [play, setPlay] = useState(null);
  return (<div className="p-5 text-sm"><H>Up Next</H>{eps.map(([t, d, dur], i) => (
    <div key={t} className="flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5">
      <button onClick={() => setPlay(play === i ? null : i)} className="w-10 h-10 rounded-full bg-purple-500 text-white grid place-items-center">{play === i ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}</button>
      <div><div className="font-medium">{t}</div><div className="text-xs opacity-60">{d} · {dur}</div></div></div>))}</div>);
}
function Stocks() {
  const rows = [["AAPL", "Apple Inc.", "232.40", "+1.24%"], ["NVDA", "NVIDIA Corp.", "131.88", "+2.87%"], ["MSFT", "Microsoft", "428.15", "-0.32%"], ["GOOGL", "Alphabet", "176.33", "+0.54%"]];
  return (<div className="p-5 text-sm"><H>Watchlist</H>{rows.map(([s, n, p, c]) => (
    <div key={s} className="flex items-center py-3 border-b border-black/5 dark:border-white/5"><div className="flex-1"><div className="font-semibold">{s}</div><div className="text-xs opacity-60">{n}</div></div>
      <div className="text-right"><div className="font-medium tabular-nums">{p}</div><div className={`text-xs ${c.startsWith("+") ? "text-green-500" : "text-red-500"}`}>{c}</div></div></div>))}
    <p className="text-[11px] opacity-50 mt-3">Demo data for illustration — not live market prices.</p></div>);
}
function Tips() {
  const tips = [["Browse like a Mac", "Finder is a real file browser now — sidebar, list/column/gallery views, search, Quick Look (right-click a file) and Get Info."], ["⌘K / Ctrl-K", "Opens Spotlight — search apps and projects instantly."], ["Right-click in Finder", "Open, Quick Look, Get Info, Set as Wallpaper, or Move to Trash — the Trash in the Dock fills up."], ["Terminal fan?", "Terminal shares Finder's file system — and changes persist: try `ls`, `cd Projects`, `mkdir Test`, `cat README.md`, `neofetch`. Undo everything via Settings → General → About → Reset demo data."]];
  return (<div className="p-5 text-sm"><H>Getting the most from your Mac</H>{tips.map(([t, d]) => (
    <div key={t} className="py-3 border-b border-black/5 dark:border-white/5"><div className="font-medium flex items-center gap-2"><Lightbulb size={15} className="text-amber-500" />{t}</div><p className="opacity-70 mt-0.5">{d}</p></div>))}</div>);
}

/* Generic per-app About panel (app id "aboutapp") — what the app-name
   menu's "About ⟨App⟩" opens on real macOS: the app's own icon, name and
   version. The target app comes from the store (aboutAppId), set by the
   menu bar just before opening, so re-opening for another app swaps the
   content in the same window. About This Mac stays in the Apple menu. */
function AboutAppPanel() {
  const aboutAppId = useStore((s) => s.aboutAppId);
  const target = appById(aboutAppId) || appById("finder");
  const info = appInfo(target.id);
  return (
    <div className="h-full flex flex-col items-center px-6 pt-3 pb-4 text-center overflow-auto">
      <AppIcon app={target} className="w-[72px] h-[72px] drop-shadow-md" />
      <h1 className="text-[17px] font-semibold mt-3 leading-tight">{target.title}</h1>
      <p className="text-xs text-neutral-500 dark:text-white/50 mt-1">Version {info.version} ({info.build})</p>
      <p className="text-xs text-neutral-500 dark:text-white/50 mt-2.5 leading-relaxed">{info.blurb}</p>
      <p className="mt-auto pt-4 text-[10px] text-neutral-400 dark:text-white/35">© 2026 Rizqi. All rights reserved.</p>
    </div>
  );
}

export function AppContent({ appId }) {
  switch (appId) {
    case "finder": return <Finder />; case "safari": return <Safari />; case "mail": return <MailApp />;
    case "photos": return <Photos />; case "music": return <MusicApp />; case "terminal": return <Terminal />;
    case "notes": return <Notes />; case "calendar": return <CalendarApp />; case "calculator": return <Calculator />;
    case "weather": return <Weather />; case "maps": return <Maps />; case "resume": return <Resume />;
    case "settings": return <SettingsApp />; case "aboutmac": return <AboutMacApp />; case "aboutapp": return <AboutAppPanel />; case "clock": return <ClockApp />;
    case "appstore": return <AppStore />; case "contacts": return <Contacts />; case "reminders": return <Reminders />;
    case "messages": return <Messages />; case "tv": return <TV />; case "podcasts": return <Podcasts />;
    case "stocks": return <Stocks />; case "tips": return <Tips />; case "trash": return <Trash />;
    default: return <div className="p-5 text-sm">App coming soon.</div>;
  }
}
