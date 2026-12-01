"use client";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Wifi, Bluetooth, Globe, BatteryFull, BatteryCharging, Settings as Gear, Accessibility,
  Contrast, PanelBottom, PanelTop, Monitor, Search, Image, Bell, Volume2, Moon,
  Hourglass, Lock, Hand, Keyboard, MousePointer, ChevronLeft, ChevronRight, Info, RefreshCw,
  HardDrive, Heart, Airplay, KeyRound, CalendarClock, Languages, Check, Sun,
  ChevronsUpDown, IdCard, CreditCard, Cloud, Users, Laptop,
} from "lucide-react";
import { ME, WALLPAPERS, MAC, ACCENT_COLORS, accentHex, accentName, ACCOUNT_EMAIL } from "@/constants/data";
import { useStore } from "@/store/useStore";
import AppleLogo from "./AppleLogo";
import Avatar from "./Avatar";

/* ================= Shared building blocks ================= */

export const Toggle = ({ on, onClick }) => (
  <button onClick={onClick} aria-pressed={on}
    className="w-11 h-[26px] shrink-0 rounded-full p-0.5 transition-colors bg-neutral-300 dark:bg-neutral-600"
    style={on ? { background: "var(--accent, #0A84FF)" } : undefined}>
    <span className={`block w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl bg-white dark:bg-white/[0.05] ring-1 ring-black/[0.06] dark:ring-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.07] overflow-hidden ${className}`}>{children}</div>
);

const Row = ({ children, className = "" }) => (
  <div className={`flex items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] ${className}`}>{children}</div>
);

const PaneTitle = ({ children }) => <h2 className="text-xl font-semibold mb-4 mt-0.5">{children}</h2>;
const SubTitle = ({ children }) => <h2 className="text-lg font-semibold mb-3 mt-1">{children}</h2>;
const SectionLabel = ({ children }) => <div className="font-medium mt-5 mb-1.5 text-[13px]">{children}</div>;
const Note = ({ children }) => <p className="text-xs text-neutral-500 dark:text-white/50 mt-3 leading-relaxed">{children}</p>;
const Muted = ({ children }) => <span className="text-neutral-500 dark:text-white/50">{children}</span>;

/* Self-contained (cosmetic) toggle row — local state only. */
function CToggle({ label, sub, defaultOn = false }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <Row>
      <div className="flex-1 min-w-0">
        <div>{label}</div>
        {sub && <div className="text-xs text-neutral-500 dark:text-white/50">{sub}</div>}
      </div>
      <Toggle on={on} onClick={() => setOn(!on)} />
    </Row>
  );
}

/* Self-contained checkbox row (Spotlight categories). */
function CCheck({ label, defaultOn = true }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <Row>
      <button onClick={() => setOn(!on)} aria-pressed={on} style={on ? { background: "var(--accent, #0A84FF)" } : undefined} className={`w-[18px] h-[18px] rounded-[5px] grid place-items-center shrink-0 ${on ? "text-white" : "ring-1 ring-black/25 dark:ring-white/30"}`}>
        {on && <Check size={12} />}
      </button>
      <span className="flex-1">{label}</span>
    </Row>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div className="flex rounded-lg bg-black/[0.06] dark:bg-white/10 p-0.5 text-xs shrink-0">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} style={value === o.value ? { background: "var(--accent, #0A84FF)" } : undefined} className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${value === o.value ? "text-white shadow-sm font-medium" : "opacity-70 hover:opacity-100"}`}>{o.label}</button>
      ))}
    </div>
  );
}

function ChevRow({ label, right }) {
  return (
    <button className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
      <span className="flex-1">{label}</span>
      {right && <Muted>{right}</Muted>}
      <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
    </button>
  );
}

/* MacBook Pro front-view illustration (CSS/SVG-free): black bezel, the
   Monterey wallpaper on screen, aluminium deck with a notch. Used by the
   Apple Account device view. */
export function MacBookArt({ width = 168 }) {
  const deckW = width + 46;
  return (
    <div className="mx-auto select-none" style={{ width: deckW }} aria-hidden>
      <div className="mx-auto rounded-[8px] bg-neutral-800 dark:bg-black p-[6px] ring-1 ring-black/30 shadow-lg" style={{ width, height: Math.round(width * 0.64) }}>
        <div className="w-full h-full rounded-[3px]" style={{ background: "url('/wallpapers/monterey-light.jpg') center / cover no-repeat" }} />
      </div>
      <div className="mx-auto h-[8px] rounded-b-[10px] bg-gradient-to-b from-neutral-200 to-neutral-400 dark:from-neutral-500 dark:to-neutral-700 ring-1 ring-black/10 relative" style={{ width: deckW }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-16 h-[3px] rounded-b-md bg-black/15" />
      </div>
    </div>
  );
}

/* About This Mac used to be a standalone classic window (app id
   "aboutmac"). Like real macOS Tahoe it now lives in Settings → General
   → About (AboutView below); the Apple menu item deep-links there via
   settingsPane: "about". The window, its registry entry and its
   AppContent case are retired — nothing can open it anymore. */

/* ================= Sidebar definition ================= */

const SIDEBAR = [
  { id: "wifi", label: "Wi-Fi", color: "#0a84ff", Icon: Wifi },
  { id: "bluetooth", label: "Bluetooth", color: "#0a84ff", Icon: Bluetooth },
  { id: "network", label: "Network", color: "#0e7490", Icon: Globe },
  { id: "battery", label: "Battery", color: "#30d158", Icon: BatteryFull },
  "gap",
  { id: "general", label: "General", color: "#8e8e93", Icon: Gear },
  { id: "accessibility", label: "Accessibility", color: "#0a84ff", Icon: Accessibility },
  { id: "appearance", label: "Appearance", color: "#3a3a3c", Icon: Contrast },
  { id: "desktopdock", label: "Desktop & Dock", color: "#636366", Icon: PanelBottom },
  { id: "displays", label: "Displays", color: "#0a84ff", Icon: Monitor },
  { id: "menubar", label: "Menu Bar", color: "#48484a", Icon: PanelTop },
  { id: "spotlight", label: "Spotlight", color: "#4a6fa5", Icon: Search },
  { id: "wallpaper", label: "Wallpaper", color: "#0e9594", Icon: Image },
  "gap",
  { id: "notifications", label: "Notifications", color: "#ff3b30", Icon: Bell },
  { id: "sound", label: "Sound", color: "#fa2d48", Icon: Volume2 },
  { id: "focus", label: "Focus", color: "#5e5ce6", Icon: Moon },
  { id: "screentime", label: "Screen Time", color: "#5e5ce6", Icon: Hourglass },
  "gap",
  { id: "lockscreen", label: "Lock Screen", color: "#636366", Icon: Lock },
  { id: "privacy", label: "Privacy & Security", color: "#6e7f8d", Icon: Hand },
  "gap",
  { id: "keyboard", label: "Keyboard", color: "#8e8e93", Icon: Keyboard },
  { id: "trackpad", label: "Trackpad", color: "#8e8e93", Icon: MousePointer },
];

/* Map a settingsPane deep-link request (menu bar / other UI) to a nav entry.
   Requests are one-shot: SettingsApp consumes and clears them. */
function paneFromRequest(v) {
  switch (v) {
    case "about": case "About": return { pane: "general", view: "about" };
    case "general": case "General": return { pane: "general", view: "list" };
    case "Wi-Fi": return { pane: "wifi", view: null };
    case "Bluetooth": return { pane: "bluetooth", view: null };
    case "Battery": return { pane: "battery", view: null };
    case "Appearance": return { pane: "appearance", view: null };
    case "Wallpaper": return { pane: "wallpaper", view: null };
    default: return null;
  }
}

/* ================= Settings app ================= */

/* Sidebar row metrics per Settings → Appearance → "Sidebar icon size". */
const SB_SIZE = {
  small: { tile: 18, icon: 10, py: 3, font: 12.5 },
  medium: { tile: 20, icon: 12, py: 5, font: 13 },
  large: { tile: 24, icon: 14, py: 7, font: 13.5 },
};

export function SettingsApp() {
  const settingsPane = useStore((s) => s.settingsPane);
  const set = useStore((s) => s.set);
  const sidebarSize = useStore((s) => s.prefs.sidebarSize);
  const sb = SB_SIZE[sidebarSize] || SB_SIZE.medium;
  const [query, setQuery] = useState("");
  const [hist, setHist] = useState([{ pane: "general", view: "list" }]);
  const [hi, setHi] = useState(0);
  const cur = hist[hi];

  const go = (entry) => {
    if (entry.pane === cur.pane && entry.view === cur.view) return;
    setHist((h) => [...h.slice(0, hi + 1), entry]);
    setHi(hi + 1);
  };

  /* Consume one-shot deep links (Apple menu, menu-bar dropdowns, the
     About This Mac window's "More Info..." button). */
  useEffect(() => {
    if (!settingsPane) return;
    const target = paneFromRequest(settingsPane);
    if (target) go(target);
    set({ settingsPane: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsPane]);

  const searching = query.trim().length > 0;
  const visible = searching
    ? SIDEBAR.filter((it) => it !== "gap" && it.label.toLowerCase().includes(query.trim().toLowerCase()))
    : SIDEBAR;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <aside className="w-[215px] shrink-0 flex flex-col m-2.5 max-[640px]:m-1.5 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl">
        <div className="px-3 pt-3 pb-1 shrink-0">
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
            <Search size={12} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="bg-transparent outline-none w-full text-[13px]" />
          </label>
        </div>
        <div className="flex-1 overflow-auto px-3 pb-3">
          {!searching && (
            <button onClick={() => go({ pane: "account", view: "main" })}
              style={cur.pane === "account" ? { background: "var(--accent, #0A84FF)" } : undefined}
              className={`flex items-center gap-2.5 w-full text-left px-1.5 py-2 mb-1 rounded-[10px] transition-colors ${cur.pane === "account" ? "text-white" : "hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"}`}>
              <Avatar size={44} />
              <div className="min-w-0">
                <div className="font-semibold text-[13px] leading-tight">{ME.name}</div>
                <div className={`text-[11px] leading-tight ${cur.pane === "account" ? "text-white/75" : "text-neutral-500 dark:text-white/50"}`}>Apple Account</div>
              </div>
            </button>
          )}
          {visible.map((it, i) => it === "gap"
            ? <div key={`gap-${i}`} className="h-3" />
            : (
              <button key={it.id} onClick={() => go({ pane: it.id, view: it.id === "general" ? "list" : null })}
                style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font, ...(cur.pane === it.id ? { background: "var(--accent, #0A84FF)" } : {}) }}
                className={`flex items-center gap-2.5 w-full text-left px-2 rounded-lg transition-colors ${cur.pane === it.id ? "text-white font-medium" : "hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"}`}>
                <span className="rounded-[5px] grid place-items-center text-white shrink-0" style={{ background: it.color, width: sb.tile, height: sb.tile }}>
                  <it.Icon size={sb.icon} />
                </span>
                <span className="truncate">{it.label}</span>
              </button>
            ))}
          {searching && visible.length === 0 && <p className="text-xs text-neutral-500 dark:text-white/50 px-2 py-3">No results for “{query}”</p>}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-1 px-3 pt-2.5 shrink-0">
          <button disabled={hi === 0} onClick={() => setHi(hi - 1)} aria-label="Back"
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronLeft size={16} />
          </button>
          <button disabled={hi >= hist.length - 1} onClick={() => setHi(hi + 1)} aria-label="Forward"
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronRight size={16} />
          </button>
          {cur.pane === "account" && (cur.view === "main" || !cur.view) && (
            <span className="font-semibold text-[15px] ml-2">Apple Account</span>
          )}
        </div>
        <div className="flex-1 overflow-auto px-6 pb-6 pt-1">
          {cur.pane === "general"
            ? (cur.view === "list" || !cur.view ? <GeneralList go={go} /> : <GeneralSub view={cur.view} go={go} />)
            : cur.pane === "account"
              ? (cur.view === "main" || !cur.view ? <AppleAccountPane go={go} /> : <AccountSub view={cur.view} />)
              : <PaneContent id={cur.pane} />}
        </div>
      </div>
    </div>
  );
}

/* ================= General ================= */

const GENERAL_ROWS = [
  { id: "about", label: "About", color: "#8e8e93", Icon: Info },
  { id: "software", label: "Software Update", color: "#8e8e93", Icon: RefreshCw },
  { id: "storage", label: "Storage", color: "#8e8e93", Icon: HardDrive },
  { id: "applecare", label: "AppleCare & Warranty", color: "#ff3b30", Icon: Heart },
  { id: "airdrop", label: "AirDrop & Continuity", color: "#0a84ff", Icon: Airplay },
  { id: "autofill", label: "AutoFill & Passwords", color: "#8e8e93", Icon: KeyRound },
  { id: "datetime", label: "Date & Time", color: "#0a84ff", Icon: CalendarClock },
  { id: "language", label: "Language & Region", color: "#0a84ff", Icon: Languages },
];

function GeneralList({ go }) {
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-2 pb-5">
        <span className="w-[54px] h-[54px] rounded-[13px] bg-gradient-to-b from-neutral-400 to-neutral-500 grid place-items-center text-white shadow">
          <Gear size={30} />
        </span>
        <h2 className="text-xl font-semibold mt-2.5">General</h2>
        <p className="text-xs text-neutral-500 dark:text-white/55 max-w-[350px] mt-1 leading-relaxed">
          Manage your overall setup and preferences for Mac, such as software updates, device language, AirDrop, and more.
        </p>
      </div>
      <Card>
        {GENERAL_ROWS.map((r) => (
          <button key={r.id} onClick={() => go({ pane: "general", view: r.id })}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
            <span className="w-5 h-5 rounded-[5px] grid place-items-center text-white shrink-0" style={{ background: r.color }}>
              <r.Icon size={12} />
            </span>
            <span className="flex-1">{r.label}</span>
            <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
          </button>
        ))}
      </Card>
    </div>
  );
}

function GeneralSub({ view, go }) {
  switch (view) {
    case "about": return <AboutView go={go} />;
    case "software": return <SoftwareUpdateView />;
    case "storage": return <StorageView />;
    case "applecare": return <AppleCareView />;
    case "airdrop": return <AirDropView />;
    case "autofill": return <AutoFillView />;
    case "datetime": return <DateTimeView />;
    case "language": return <LanguageView />;
    default: return null;
  }
}

/* Small macOS Tahoe swirl glyph (abstract conic-gradient disc). */
function TahoeGlyph({ size = 20 }) {
  return (
    <span aria-hidden className="rounded-[5px] shrink-0 ring-1 ring-black/10 dark:ring-white/15"
      style={{
        width: size, height: size,
        background: "conic-gradient(from 215deg, #f7b733, #fc4a1a, #b24592, #4a90d9, #38b2ac, #a8e063, #f7b733)",
      }} />
  );
}

/* Pill button like the reference About page ("Details…", "System Report…"). */
const AboutPill = ({ children, onClick }) => (
  <button onClick={onClick}
    className="px-2.5 py-[3px] rounded-md bg-black/[0.07] dark:bg-white/[0.12] hover:bg-black/[0.12] dark:hover:bg-white/[0.18] text-xs font-medium transition-colors shrink-0">
    {children}
  </button>
);

/* Settings → General → About, laid out after the real macOS Tahoe About
   page (Rizqi's reference photo): centered product photo + model name,
   right-aligned spec rows with hairlines, then the macOS / Displays /
   Storage groups with their Settings shortcuts and a System Report…
   button. This page is also what the Apple menu's "About This Mac"
   opens now, exactly like real Tahoe. */
function AboutView({ go }) {
  const resetDemoData = useStore((s) => s.resetDemoData);
  const [resetDone, setResetDone] = useState(false);
  const [report, setReport] = useState(false);
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  const specs = [
    ["Name", `${MAC.owner}'s ${MAC.name}`],
    ["Chip", MAC.chip],
    ["Graphics", "20-core GPU"],
    ["Memory", MAC.memory],
    ["Serial number", MAC.serial],
  ];
  const reportRows = [
    ["Model Name", `${MAC.name} (${MAC.sub})`],
    ["Chip", MAC.chip],
    ["Total Number of Cores", "12 (8 Performance and 4 Efficiency)"],
    ["Graphics", MAC.graphics],
    ["Memory", MAC.memory],
    ["Startup disk", MAC.startupDisk],
    ["Serial Number (system)", MAC.serial],
    ["macOS", `${MAC.osName} ${MAC.osVersion} (25A354)`],
  ];
  const label = "text-neutral-500 dark:text-white/50";
  const hairline = "border-black/[0.07] dark:border-white/[0.08]";
  return (
    <div className="max-w-[520px] mx-auto">
      <div className="flex flex-col items-center text-center pt-2">
        {/* Official Apple MacBook Pro product render (Apple Store CDN),
            tile backdrop removed: public/images/macbook-pro.png */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/macbook-pro.png" alt={MAC.name} draggable={false} className="h-[118px] w-auto select-none" />
        <h2 className="text-[26px] font-bold mt-2 leading-tight">{MAC.name}</h2>
      </div>

      <div className={`divide-y divide-black/[0.07] dark:divide-white/[0.08] text-[13px] mt-2`}>
        {specs.map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3 py-[7px]">
            <span className={`shrink-0 ${label}`}>{k}</span>
            <span className="flex-1 text-right">{v}</span>
          </div>
        ))}
        <div className="flex items-center gap-3 py-[7px]">
          <span className={`shrink-0 ${label}`}>Coverage</span>
          <span className="flex-1 text-right">AppleCare+</span>
          <AboutPill onClick={() => go && go({ pane: "general", view: "applecare" })}>Details…</AboutPill>
        </div>
      </div>

      <div className="mt-5">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>macOS</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <TahoeGlyph />
          <span className="flex-1">{MAC.osName}</span>
          <span className={label}>Version {MAC.osVersion}</span>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>Displays</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <Monitor size={18} className="shrink-0 text-neutral-500 dark:text-white/55" />
          <span className="flex-1">Built-in Liquid Retina XDR Display</span>
          <span className={label}>14-inch (3024 × 1964)</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "displays", view: null })}>Display Settings…</AboutPill>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>Storage</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/harddisk.svg" alt="" draggable={false} className="w-[18px] h-[18px] shrink-0" />
          <span className="flex-1">{MAC.startupDisk}</span>
          <span className={label}>{free} GB available of {STORAGE_TOTAL} GB</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "general", view: "storage" })}>Storage Settings…</AboutPill>
        </div>
      </div>

      <div className="flex justify-center mt-6">
        <AboutPill onClick={() => setReport(!report)}>System Report…</AboutPill>
      </div>
      {report && (
        <Card className="mt-4 px-4 py-3">
          <div className="font-semibold text-[13px] mb-1.5">Hardware Overview</div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07] text-[12.5px]">
            {reportRows.map(([k, v]) => (
              <div key={k} className="flex gap-3 py-[5px]">
                <span className={`w-[150px] shrink-0 text-right font-medium ${label}`}>{k}:</span>
                <span className="flex-1">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-2.5">
            <AboutPill onClick={() => setReport(false)}>Close</AboutPill>
          </div>
        </Card>
      )}

      <Note>
        Built with Next.js, React, Tailwind CSS &amp; Zustand. App icons:{" "}
        <a href="https://github.com/vinceliuice/MacTahoe-icon-theme" target="_blank" rel="noreferrer" className="underline">MacTahoe icon theme</a>{" "}
        by vinceliuice (GPL-3.0).
      </Note>
      <Card className="mt-4">
        <Row>
          <div className="flex-1 min-w-0">
            <div className="font-medium">Demo data</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">Your files, notes, calendar events and trash are saved in this browser. Reset to restore the original demo.</div>
          </div>
          <button onClick={() => { resetDemoData(); setResetDone(true); }} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs shrink-0">Reset demo data</button>
        </Row>
      </Card>
      {resetDone && <p className="text-xs text-green-600 dark:text-green-400 mt-2">Reset done — files, notes, calendar and trash are back to their defaults.</p>}
    </div>
  );
}

function SoftwareUpdateView() {
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const check = () => {
    if (checking) return;
    setChecking(true);
    setTimeout(() => { setChecking(false); setCheckedAt(dayjs().format("h:mm A")); }, 1200);
  };
  return (
    <div>
      <SubTitle>Software Update</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-neutral-400 to-neutral-600 grid place-items-center text-white shrink-0">
            <AppleLogo size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">Your Mac is up to date</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{MAC.osName} {MAC.osVersion}{checkedAt ? ` · Last checked today at ${checkedAt}` : ""}</div>
          </div>
          <button onClick={check} disabled={checking} className="px-3 py-1.5 rounded-lg bg-black/[0.06] dark:bg-white/10 text-xs font-medium shrink-0 flex items-center gap-1.5 disabled:opacity-60">
            {checking && <RefreshCw size={12} className="animate-spin" />}{checking ? "Checking…" : "Check Now"}
          </button>
        </Row>
      </Card>
      <Card className="mt-4">
        <CToggle label="Automatically keep my Mac up to date" defaultOn />
      </Card>
      <Note>This is a web demo, so software updates are simulated — no download required.</Note>
    </div>
  );
}

const STORAGE_SEGMENTS = [
  { name: "System", gb: 68, color: "#8e8e93" },
  { name: "Applications", gb: 92, color: "#0a84ff" },
  { name: "Documents", gb: 124, color: "#ffd60a" },
  { name: "Other", gb: 38, color: "#48484a" },
];
const STORAGE_TOTAL = 512;

function StorageView() {
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  return (
    <div>
      <SubTitle>Storage</SubTitle>
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-medium">{MAC.startupDisk}</span>
        <Muted>{used} GB of {STORAGE_TOTAL} GB used</Muted>
      </div>
      <div className="flex h-6 rounded-md overflow-hidden ring-1 ring-black/10 dark:ring-white/10">
        {STORAGE_SEGMENTS.map((s) => (
          <div key={s.name} style={{ width: `${(s.gb / STORAGE_TOTAL) * 100}%`, background: s.color }} />
        ))}
        <div className="flex-1 bg-black/[0.04] dark:bg-white/[0.06]" />
      </div>
      <Card className="mt-4">
        {STORAGE_SEGMENTS.map((s) => (
          <Row key={s.name}>
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="flex-1">{s.name}</span>
            <Muted>{s.gb} GB</Muted>
          </Row>
        ))}
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/20 dark:ring-white/25" />
          <span className="flex-1">Available</span>
          <Muted>{free} GB</Muted>
        </Row>
      </Card>
      <Note>Storage figures are dummy data for this demo.</Note>
    </div>
  );
}

function AppleCareView() {
  return (
    <div>
      <SubTitle>AppleCare &amp; Warranty</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-red-400 to-red-600 grid place-items-center text-white shrink-0">
            <Heart size={22} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">AppleCare+ for Mac</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">Coverage for accidental damage and hardware service</div>
          </div>
          <span className="text-green-600 dark:text-green-400 text-xs font-semibold shrink-0">ACTIVE</span>
        </Row>
        <Row><span className="w-32 shrink-0"><Muted>Coverage</Muted></span><span>Active (dummy)</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>Device</Muted></span><span>{MAC.name} ({MAC.sub})</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>Serial number</Muted></span><span>{MAC.serial}</span></Row>
      </Card>
      <Note>Warranty details are dummy data for this demo.</Note>
    </div>
  );
}

function AirDropView() {
  const [receiving, setReceiving] = useState("contacts");
  return (
    <div>
      <SubTitle>AirDrop &amp; Continuity</SubTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>AirDrop</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">Allow nearby Apple devices to discover this Mac</div>
          </div>
          <Segmented value={receiving} onChange={setReceiving} options={[
            { value: "off", label: "Off" },
            { value: "contacts", label: "Contacts Only" },
            { value: "everyone", label: "Everyone" },
          ]} />
        </Row>
      </Card>
      <SectionLabel>Continuity</SectionLabel>
      <Card>
        <CToggle label="Allow Handoff between this Mac and your iCloud devices" defaultOn />
        <CToggle label="AirPlay Receiver" sub="Other devices can stream to this Mac" />
      </Card>
    </div>
  );
}

function AutoFillView() {
  return (
    <div>
      <SubTitle>AutoFill &amp; Passwords</SubTitle>
      <Card>
        <CToggle label="User names and passwords" defaultOn />
        <CToggle label="Credit cards" defaultOn />
        <CToggle label="Contact info" />
      </Card>
      <Card className="mt-4">
        <ChevRow label="Passwords" right="12 items" />
        <ChevRow label="Verification codes" right="Set Up" />
      </Card>
      <Note>Passwords are never stored in this demo — these switches are decorative.</Note>
    </div>
  );
}

function DateTimeView() {
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const t = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div>
      <SubTitle>Date &amp; Time</SubTitle>
      <Card>
        <Row><span className="flex-1"><Muted>Date</Muted></span><span>{now.format("dddd, MMMM D, YYYY")}</span></Row>
        <Row><span className="flex-1"><Muted>Time</Muted></span><span className="tabular-nums">{now.format("h:mm:ss A")}</span></Row>
        <Row><span className="flex-1"><Muted>Time zone</Muted></span><span>Jakarta, Indonesia (WIB)</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label="Set date and time automatically" defaultOn />
      </Card>
    </div>
  );
}

function LanguageView() {
  return (
    <div>
      <SubTitle>Language &amp; Region</SubTitle>
      <SectionLabel>Preferred Languages</SectionLabel>
      <Card>
        <Row><span className="flex-1">English (US)</span><Muted>Primary</Muted></Row>
        <Row><span className="flex-1">Bahasa Indonesia</span><Muted>—</Muted></Row>
      </Card>
      <SectionLabel>Region</SectionLabel>
      <Card>
        <Row><span className="flex-1"><Muted>Region</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1"><Muted>First day of week</Muted></span><span>Monday</span></Row>
        <Row><span className="flex-1"><Muted>Measurement system</Muted></span><span>Metric</span></Row>
      </Card>
    </div>
  );
}

/* ================= Apple Account ================= */

/* Small neutral icon tile used by the account cards (light-gray in light
   mode, like the real Apple Account pane). */
const GrayTile = ({ Icon }) => (
  <span className="w-[22px] h-[22px] rounded-[6px] bg-neutral-200 dark:bg-white/10 grid place-items-center text-neutral-500 dark:text-white/70">
    <Icon size={13} />
  </span>
);

function AccountRow({ tile, label, onClick }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[40px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
      <span className="w-[22px] flex justify-center shrink-0">{tile}</span>
      <span className="flex-1">{label}</span>
      <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
    </button>
  );
}

function AppleAccountPane({ go }) {
  const to = (view) => () => go({ pane: "account", view });
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-3 pb-5">
        <Avatar size={110} />
        <h2 className="text-[20px] font-bold mt-3 leading-tight">{ME.name}</h2>
        <p className="text-[13px] text-neutral-500 dark:text-white/55 mt-0.5">{ACCOUNT_EMAIL}</p>
      </div>
      <Card>
        <AccountRow tile={<GrayTile Icon={IdCard} />} label="Personal Information" onClick={to("personal")} />
        <AccountRow tile={<GrayTile Icon={KeyRound} />} label="Sign-In & Security" onClick={to("security")} />
        <AccountRow tile={<GrayTile Icon={CreditCard} />} label="Payment & Shipping" onClick={to("payment")} />
      </Card>
      <Card className="mt-4">
        <AccountRow tile={<Cloud size={22} className="text-sky-500" fill="rgba(125,211,252,0.45)" />} label="iCloud" onClick={to("icloud")} />
        <AccountRow tile={<Users size={20} className="text-[#6e6ee8]" />} label="Family" onClick={to("family")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-gradient-to-b from-[#1ac8fb] to-[#1d62f0] grid place-items-center text-white text-[13px] font-bold">A</span>} label="Media & Purchases" onClick={to("media")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20"><AppleLogo size={13} /></span>} label="Sign in with Apple" onClick={to("signinapple")} />
      </Card>
      <SectionLabel>Devices</SectionLabel>
      <Card>
        <button onClick={to("device")} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
          <span className="w-9 h-9 rounded-lg bg-neutral-200 dark:bg-white/10 grid place-items-center text-neutral-500 dark:text-white/70 shrink-0"><Laptop size={19} /></span>
          <span className="flex-1 min-w-0">
            <span className="block font-medium leading-tight">Rizqi&rsquo;s MacBook Pro</span>
            <span className="block text-xs text-neutral-500 dark:text-white/50 leading-tight">This Mac</span>
          </span>
          <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
        </button>
      </Card>
    </div>
  );
}

function AccountSub({ view }) {
  switch (view) {
    case "personal": return <AccountPersonalView />;
    case "security": return <AccountSecurityView />;
    case "payment": return <AccountPaymentView />;
    case "icloud": return <AccountICloudView />;
    case "family": return <AccountFamilyView />;
    case "media": return <AccountMediaView />;
    case "signinapple": return <AccountSignInAppleView />;
    case "device": return <AccountDeviceView />;
    default: return null;
  }
}

function AccountPersonalView() {
  const rows = [
    ["Name", ME.name],
    ["Email", ACCOUNT_EMAIL],
    ["Date of Birth", "Not set"],
    ["Country/Region", "Indonesia"],
  ];
  return (
    <div>
      <SubTitle>Personal Information</SubTitle>
      <Card>
        {rows.map(([k, v]) => (
          <Row key={k}><span className="w-32 shrink-0"><Muted>{k}</Muted></span><span>{v}</span></Row>
        ))}
      </Card>
      <Note>Your name and contact information for your Apple Account.</Note>
    </div>
  );
}

function AccountSecurityView() {
  return (
    <div>
      <SubTitle>Sign-In &amp; Security</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>Email</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>Password</Muted></span><span>••••••••</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label="Two-Factor Authentication" sub="On — a verification code is required when you sign in on a new device" defaultOn />
      </Card>
      <Note>These details are decorative in this demo — nothing is stored or checked.</Note>
    </div>
  );
}

function AccountPaymentView() {
  return (
    <div>
      <SubTitle>Payment &amp; Shipping</SubTitle>
      <Card>
        <Row><span className="flex-1">Payment Method</span><Muted>None</Muted></Row>
        <Row><span className="flex-1">Shipping Address</span><Muted>Indonesia</Muted></Row>
      </Card>
      <Note>No payment method is stored in this demo.</Note>
    </div>
  );
}

function AccountICloudView() {
  return (
    <div>
      <SubTitle>iCloud</SubTitle>
      <Card>
        <Row>
          <Cloud size={18} className="text-sky-500 shrink-0" fill="rgba(125,211,252,0.45)" />
          <span className="flex-1 font-medium">iCloud Storage</span>
          <Muted>32.4 GB of 50 GB used</Muted>
        </Row>
        <Row>
          <div className="flex h-2.5 w-full rounded-full overflow-hidden gap-[2px]">
            <span className="bg-sky-400" style={{ width: "38%" }} />
            <span className="bg-amber-400" style={{ width: "18%" }} />
            <span className="bg-emerald-400" style={{ width: "9%" }} />
            <span className="bg-neutral-200 dark:bg-white/10 flex-1" />
          </div>
        </Row>
      </Card>
      <SectionLabel>Apps using iCloud</SectionLabel>
      <Card>
        <CToggle label="iCloud Drive" defaultOn />
        <CToggle label="Photos" defaultOn />
        <CToggle label="Mail" defaultOn />
        <CToggle label="Messages" />
      </Card>
    </div>
  );
}

function AccountFamilyView() {
  return (
    <div>
      <SubTitle>Family</SubTitle>
      <Card>
        <Row>
          <Avatar size={30} />
          <span className="flex-1">{ME.name}</span>
          <Muted>Organizer</Muted>
        </Row>
      </Card>
      <Note>You are the organizer of this family. Family Sharing is not set up in this demo.</Note>
    </div>
  );
}

function AccountMediaView() {
  return (
    <div>
      <SubTitle>Media &amp; Purchases</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>Apple Account</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>Country/Region</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1">Free Downloads</span><Muted>Require Password</Muted></Row>
      </Card>
      <Note>Settings for the App Store, Apple Music, Apple TV and other media services.</Note>
    </div>
  );
}

function AccountSignInAppleView() {
  return (
    <div>
      <SubTitle>Sign in with Apple</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20 shrink-0"><AppleLogo size={13} /></span>
          <span className="flex-1">You aren&rsquo;t using Sign in with Apple with any apps or websites.</span>
        </Row>
      </Card>
    </div>
  );
}

function AccountDeviceView() {
  const rows = [
    ["Model", `${MAC.name} (${MAC.sub})`],
    ["Chip", MAC.chip],
    ["Memory", MAC.memory],
    ["Serial number", MAC.serial],
    ["macOS", `${MAC.osName} ${MAC.osVersion}`],
  ];
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-1 pb-4">
        <MacBookArt width={130} />
        <h2 className="text-lg font-bold mt-3">Rizqi&rsquo;s MacBook Pro</h2>
        <p className="text-xs text-neutral-500 dark:text-white/50 mt-0.5">This Mac</p>
      </div>
      <Card>
        {rows.map(([k, v]) => (
          <Row key={k}><span className="w-32 shrink-0"><Muted>{k}</Muted></span><span>{v}</span></Row>
        ))}
      </Card>
    </div>
  );
}

/* ================= Sidebar panes ================= */

function PaneContent({ id }) {
  switch (id) {
    case "wifi": return <WifiPane />;
    case "bluetooth": return <BluetoothPane />;
    case "network": return <NetworkPane />;
    case "battery": return <BatteryPane />;
    case "accessibility": return <AccessibilityPane />;
    case "appearance": return <AppearancePane />;
    case "desktopdock": return <DesktopDockPane />;
    case "displays": return <DisplaysPane />;
    case "menubar": return <MenuBarPane />;
    case "spotlight": return <SpotlightPane />;
    case "wallpaper": return <WallpaperPane />;
    case "notifications": return <NotificationsPane />;
    case "sound": return <SoundPane />;
    case "focus": return <FocusPane />;
    case "screentime": return <ScreenTimePane />;
    case "lockscreen": return <LockScreenPane />;
    case "privacy": return <PrivacyPane />;
    case "keyboard": return <KeyboardPane />;
    case "trackpad": return <TrackpadPane />;
    default: return null;
  }
}

const NETWORKS = [
  { name: "Home Network", locked: true },
  { name: "Coffee Shop 5G", locked: true },
  { name: "iPhone (Rizqi)", locked: true },
  { name: "Airport Free WiFi", locked: false },
];

function WifiPane() {
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>Wi-Fi</PaneTitle>
      <Card>
        <Row><span className="flex-1">Wi-Fi</span><Toggle on={wifi} onClick={() => set({ wifi: !wifi })} /></Row>
        {wifi && (
          <Row>
            <span className="flex-1"><Muted>Status</Muted></span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500" />Connected</span>
          </Row>
        )}
      </Card>
      {wifi ? (
        <>
          <SectionLabel>Known Networks</SectionLabel>
          <Card>
            {NETWORKS.map((n) => {
              const conn = wifiNetwork === n.name;
              return (
                <button key={n.name} onClick={() => set({ wifiNetwork: n.name })}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
                  <span className="w-4 shrink-0">{conn && <Check size={14} style={{ color: "var(--accent, #0A84FF)" }} />}</span>
                  <Wifi size={14} className="opacity-60 shrink-0" />
                  <span className="flex-1">{n.name}</span>
                  {conn && <span className="text-xs font-medium" style={{ color: "var(--accent, #0A84FF)" }}>Connected</span>}
                  {n.locked && <Lock size={12} className="opacity-40 shrink-0" />}
                </button>
              );
            })}
          </Card>
        </>
      ) : <Note>Wi-Fi is off. Turn it on to see available networks.</Note>}
      <Card className="mt-4">
        <CToggle label="Ask to join networks" sub="Known networks will be joined automatically" defaultOn />
      </Card>
      <Note>The toggle also drives the menu-bar icon and Control Center.</Note>
    </div>
  );
}

function BluetoothPane() {
  const bluetooth = useStore((s) => s.bluetooth);
  const set = useStore((s) => s.set);
  const [devices, setDevices] = useState([
    { name: "Magic Keyboard", connected: true },
    { name: "AirPods Pro", connected: true },
    { name: "Magic Mouse", connected: false },
  ]);
  const flip = (name) => setDevices((d) => d.map((x) => (x.name === name ? { ...x, connected: !x.connected } : x)));
  return (
    <div>
      <PaneTitle>Bluetooth</PaneTitle>
      <Card>
        <Row><span className="flex-1">Bluetooth</span><Toggle on={bluetooth} onClick={() => set({ bluetooth: !bluetooth })} /></Row>
        {bluetooth && <Row><span className="flex-1"><Muted>Now discoverable as</Muted></span><span>“{MAC.name}”</span></Row>}
      </Card>
      <SectionLabel>My Devices</SectionLabel>
      <Card>
        {devices.map((d) => (
          <button key={d.name} disabled={!bluetooth} onClick={() => flip(d.name)}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors disabled:opacity-50 disabled:hover:bg-transparent">
            <Bluetooth size={14} className="opacity-60 shrink-0" />
            <span className="flex-1">{d.name}</span>
            <Muted>{bluetooth ? (d.connected ? "Connected" : "Not Connected") : "—"}</Muted>
          </button>
        ))}
      </Card>
      <Note>Click a device to connect or disconnect it. The Bluetooth menu-bar icon only appears while Bluetooth is on.</Note>
    </div>
  );
}

function NetworkPane() {
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  return (
    <div>
      <PaneTitle>Network</PaneTitle>
      <Card>
        <Row>
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${wifi ? "bg-green-500" : "bg-neutral-400"}`} />
          <span className="flex-1">Wi-Fi</span>
          <Muted>{wifi ? wifiNetwork : "Not Connected"}</Muted>
        </Row>
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-400" />
          <span className="flex-1">Ethernet</span>
          <Muted>Not Connected</Muted>
        </Row>
        <ChevRow label="Firewall" right="Off" />
      </Card>
      <Card className="mt-4">
        <CToggle label="Limit IP address tracking" sub="Limit IP address tracking by hiding your IP address from known trackers" defaultOn />
      </Card>
    </div>
  );
}

function useBattery() {
  const [b, setB] = useState(null);
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.getBattery) return;
    let bat = null;
    const upd = () => { if (bat) setB({ level: Math.round(bat.level * 100), charging: bat.charging }); };
    navigator.getBattery().then((x) => {
      bat = x; upd();
      x.addEventListener("levelchange", upd);
      x.addEventListener("chargingchange", upd);
    }).catch(() => {});
    return () => { if (bat) { bat.removeEventListener("levelchange", upd); bat.removeEventListener("chargingchange", upd); } };
  }, []);
  return b;
}

function BatteryPane() {
  const b = useBattery();
  const level = b ? b.level : 100;
  const charging = b ? b.charging : false;
  return (
    <div>
      <PaneTitle>Battery</PaneTitle>
      <Card>
        <Row className="py-3.5">
          {charging ? <BatteryCharging size={22} className="text-green-500 shrink-0" /> : <BatteryFull size={22} className="opacity-70 shrink-0" />}
          <span className="text-2xl font-semibold tabular-nums">{level}%</span>
          <span className="flex-1" />
          <Muted>{charging ? "Charging" : "On battery power"}</Muted>
        </Row>
        <Row>
          <div className="flex-1 h-2.5 rounded-full bg-black/[0.08] dark:bg-white/10 overflow-hidden">
            <div className={`h-full rounded-full ${level <= 20 ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${level}%` }} />
          </div>
        </Row>
        <Row><span className="flex-1"><Muted>Power Source</Muted></span><span>{charging ? "Power Adapter" : "Battery"}</span></Row>
      </Card>
      <SectionLabel>Battery Health</SectionLabel>
      <Card>
        <Row><span className="flex-1">Maximum Capacity</span><span>100%</span></Row>
        <Row><span className="flex-1">Condition</span><span className="text-green-600 dark:text-green-400">Normal</span></Row>
        <Row><span className="flex-1">Cycle Count</span><Muted>12 (demo)</Muted></Row>
      </Card>
      <Note>The level above is this device's real battery, read with the Battery API — the same reading the menu bar shows.</Note>
    </div>
  );
}

function AccessibilityPane() {
  return (
    <div>
      <PaneTitle>Accessibility</PaneTitle>
      <SectionLabel>Vision</SectionLabel>
      <Card>
        <CToggle label="VoiceOver" sub="Have your Mac speak what's on the screen" />
        <CToggle label="Zoom" sub="Use keyboard shortcuts and gestures to zoom" />
      </Card>
      <SectionLabel>Display</SectionLabel>
      <Card>
        <CToggle label="Reduce Motion" sub="Reduce the motion of the user interface" />
        <CToggle label="Increase Contrast" sub="Increase contrast and reduce transparency" />
        <CToggle label="Differentiate without colour" />
      </Card>
      <Note>These switches are decorative in this demo.</Note>
    </div>
  );
}

/* macOS-style popup button + dropdown (highlight colour, folder colour,
   sidebar icon size). Options carry a `value`; closes on pick or on a
   click anywhere else (transparent fixed catcher). */
function Popup({ button, options, onPick, width = "w-52" }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block shrink-0">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-md bg-black/[0.05] dark:bg-white/10 hover:bg-black/[0.09] dark:hover:bg-white/[0.15] pl-2 pr-1.5 py-1 text-[13px] transition-colors">
        {button}
        <ChevronsUpDown size={13} className="opacity-50 shrink-0" />
      </button>
      {open && (
        <>
          <span className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <span className={`absolute right-0 top-full mt-1 z-50 ${width} block rounded-xl bg-white/95 dark:bg-neutral-800/95 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15 p-1`}>
            {options.map((o) => (
              <button key={o.key} onClick={() => { onPick(o.value); setOpen(false); }}
                className="flex w-full items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[13px] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]">
                <span className="w-4 shrink-0">{o.checked && <Check size={13} />}</span>
                {o.dot && <span className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10" style={{ background: o.dot }} />}
                <span className="flex-1">{o.label}</span>
              </button>
            ))}
          </span>
        </>
      )}
    </span>
  );
}

/* Mini window mock used by the Auto / Light / Dark previews. */
function AppearanceMock({ mode, selected }) {
  const win = (darkWin) => (
    <div className={`w-full h-full ${darkWin ? "bg-neutral-800" : "bg-white"}`}>
      <div className={`h-[13px] flex items-center gap-[3px] px-1.5 ${darkWin ? "bg-neutral-700" : "bg-neutral-100"}`}>
        <span className="w-[5px] h-[5px] rounded-full bg-[#ff5f57]" />
        <span className="w-[5px] h-[5px] rounded-full bg-[#febc2e]" />
        <span className="w-[5px] h-[5px] rounded-full bg-[#28c840]" />
      </div>
      <div className="flex" style={{ height: "calc(100% - 13px)" }}>
        <div className={`w-[30%] ${darkWin ? "bg-neutral-700/70" : "bg-[#bcd8f5]"}`} />
        <div className="flex-1 p-1.5 space-y-1">
          <div className={`h-1.5 rounded-full w-4/5 ${darkWin ? "bg-white/30" : "bg-black/20"}`} />
          <div className={`h-1.5 rounded-full w-3/5 ${darkWin ? "bg-white/20" : "bg-black/10"}`} />
          <div className={`h-1.5 rounded-full w-2/3 ${darkWin ? "bg-white/15" : "bg-black/[0.07]"}`} />
        </div>
      </div>
    </div>
  );
  return (
    <div className="relative w-[86px] h-[56px] rounded-lg overflow-hidden"
      style={{ boxShadow: selected ? "0 0 0 2px var(--accent, #0A84FF)" : "0 0 0 1px rgba(0,0,0,0.15)" }}>
      {win(mode === "dark")}
      {mode === "auto" && (
        <div className="absolute inset-0" style={{ clipPath: "polygon(58% 0, 100% 0, 100% 100%, 32% 100%)" }}>{win(true)}</div>
      )}
    </div>
  );
}

/* Tiny widget mock for the "Icon & widget style" choices. */
function WidgetStyleMock({ styleId, accent, selected }) {
  const base = {
    default: "bg-white/85 text-neutral-600",
    dark: "bg-neutral-800 text-white",
    clear: "bg-sky-300/60 text-white",
    tinted: "text-white",
  }[styleId];
  const style = {
    boxShadow: selected ? "0 0 0 2px var(--accent, #0A84FF)" : "0 0 0 1px rgba(0,0,0,0.12)",
    ...(styleId === "tinted" ? { background: `color-mix(in srgb, ${accent} 45%, #ffffff)` } : {}),
  };
  return (
    <div className={`w-11 h-11 rounded-[11px] flex flex-col items-center justify-center gap-[3px] ${base}`} style={style}>
      <Sun size={15} />
      <span className="block w-5 h-[3px] rounded-full bg-current opacity-50" />
      <span className="block w-3.5 h-[3px] rounded-full bg-current opacity-30" />
    </div>
  );
}

const MULTICOLOR_BG = "conic-gradient(#FF3B30, #FF9500, #FFCC00, #28CD41, #0A84FF, #AF52DE, #FF3B30)";
const SIDEBAR_SIZE_LABELS = { small: "Small", medium: "Medium", large: "Large" };

function AppearancePane() {
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const accent = accentHex(prefs.accent);
  const accentLabel = prefs.accent === "multicolor" ? "Multicolor" : accentName(prefs.accent);
  const highlightHex = prefs.highlight === "accent" ? accent : prefs.highlight;
  const highlightLabel = prefs.highlight === "accent" ? "Accent Color" : accentName(prefs.highlight);
  const folderLabel = prefs.folderColor === "automatic" ? "Automatic" : accentName(prefs.folderColor);
  const colorOpts = (current) => ACCENT_COLORS.filter((c) => c.id !== "multicolor")
    .map((c) => ({ key: c.id, label: c.name, dot: c.hex, value: c.hex, checked: current === c.hex }));

  return (
    <div>
      <PaneTitle>Appearance</PaneTitle>
      <Card>
        <Row className="py-3">
          <span className="flex-1">Appearance</span>
          <div className="flex gap-4">
            {[["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(([mode, label]) => (
              <button key={mode} onClick={() => setPref({ appearanceMode: mode })} className="flex flex-col items-center gap-1.5">
                <AppearanceMock mode={mode} selected={prefs.appearanceMode === mode} />
                <span className={`text-xs ${prefs.appearanceMode === mode ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
      </Card>

      <SectionLabel>Theme</SectionLabel>
      <Card>
        <Row className="py-3">
          <span className="flex-1">Color</span>
          <div className="flex flex-col items-start gap-1">
            <div className="flex gap-1.5">
              {ACCENT_COLORS.map((c) => {
                const val = c.id === "multicolor" ? "multicolor" : c.hex;
                const sel = prefs.accent === val;
                return (
                  <button key={c.id} title={c.name} aria-label={`Accent colour: ${c.name}`} onClick={() => setPref({ accent: val })}
                    className="w-[26px] h-[26px] rounded-full grid place-items-center transition-transform hover:scale-110"
                    style={sel ? { boxShadow: "0 0 0 2px #aeaeb2" } : undefined}>
                    <span className="w-5 h-5 rounded-full ring-1 ring-black/10 block"
                      style={{ background: c.id === "multicolor" ? MULTICOLOR_BG : c.hex }} />
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-white/50 pl-[5px]">{accentLabel}</div>
          </div>
        </Row>
        <Row>
          <span className="flex-1">Text highlight color</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: highlightHex }} /><span>{highlightLabel}</span></>}
            options={[
              { key: "accent", label: "Accent Color", dot: accent, value: "accent", checked: prefs.highlight === "accent" },
              ...colorOpts(prefs.highlight),
            ]}
            onPick={(v) => setPref({ highlight: v })}
          />
        </Row>
        <Row className="py-3">
          <span className="flex-1">Icon &amp; widget style</span>
          <div className="flex gap-3">
            {[["default", "Default"], ["dark", "Dark"], ["clear", "Clear"], ["tinted", "Tinted"]].map(([id, label]) => (
              <button key={id} onClick={() => setPref({ widgetStyle: id })} className="flex flex-col items-center gap-1">
                <WidgetStyleMock styleId={id} accent={accent} selected={prefs.widgetStyle === id} />
                <span className={`text-[10px] ${prefs.widgetStyle === id ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
        <Row>
          <span className="flex-1">Folder color</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: prefs.folderColor === "automatic" ? "#5EB1EF" : prefs.folderColor }} /><span>{folderLabel}</span></>}
            options={[
              { key: "automatic", label: "Automatic", dot: "#5EB1EF", value: "automatic", checked: prefs.folderColor === "automatic" },
              ...colorOpts(prefs.folderColor),
            ]}
            onPick={(v) => setPref({ folderColor: v })}
          />
        </Row>
      </Card>

      <SectionLabel>Windows</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">Sidebar icon size</span>
          <Popup
            button={<span>{SIDEBAR_SIZE_LABELS[prefs.sidebarSize]}</span>}
            options={["small", "medium", "large"].map((v) => ({ key: v, label: SIDEBAR_SIZE_LABELS[v], value: v, checked: prefs.sidebarSize === v }))}
            onPick={(v) => setPref({ sidebarSize: v })}
            width="w-40"
          />
        </Row>
        <Row>
          <span className="flex-1">Tint window background with wallpaper color</span>
          <Toggle on={prefs.tintWindows} onClick={() => setPref({ tintWindows: !prefs.tintWindows })} />
        </Row>
        <Row>
          <span className="flex-1">Menu Bar Border</span>
          <Toggle on={prefs.menuBarBorder} onClick={() => setPref({ menuBarBorder: !prefs.menuBarBorder })} />
        </Row>
        <Row className="pb-1"><span>Show scroll bars</span></Row>
        {[["auto", "Automatically based on mouse or trackpad"], ["scrolling", "When scrolling"], ["always", "Always"]].map(([v, label]) => (
          <button key={v} onClick={() => setPref({ scrollBars: v })}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 min-h-[34px] text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors">
            <span className={`w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 ${prefs.scrollBars === v ? "" : "ring-1 ring-black/30 dark:ring-white/35"}`}
              style={prefs.scrollBars === v ? { background: "var(--accent, #0A84FF)" } : undefined}>
              {prefs.scrollBars === v && <span className="w-2 h-2 rounded-full bg-white" />}
            </span>
            <span>{label}</span>
          </button>
        ))}
      </Card>
      <Note>Auto appearance follows your device&apos;s own light/dark setting. The accent colour restyles selections, switches and highlights across this Mac; the widget style restyles the desktop widgets.</Note>
    </div>
  );
}

function DesktopDockPane() {
  const [mag, setMag] = useState("on");
  return (
    <div>
      <PaneTitle>Desktop &amp; Dock</PaneTitle>
      <Card>
        <CToggle label="Show recent applications in Dock" defaultOn />
        <CToggle label="Animate opening applications" defaultOn />
        <Row>
          <span className="flex-1">Magnification</span>
          <Segmented value={mag} onChange={setMag} options={[{ value: "off", label: "Off" }, { value: "on", label: "On" }]} />
        </Row>
        <Row><span className="flex-1">Minimise windows using</span><Muted>Genie effect</Muted></Row>
        <Row><span className="flex-1">Position on screen</span><Muted>Bottom</Muted></Row>
      </Card>
      <Note>The Dock in this demo magnifies as your cursor moves across it, just like a real Mac.</Note>
    </div>
  );
}

function DisplaysPane() {
  const brightness = useStore((s) => s.brightness);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>Displays</PaneTitle>
      <Card>
        <Row>
          <Sun size={15} className="opacity-50 shrink-0" />
          <span className="w-20 shrink-0">Brightness</span>
          <input type="range" min={25} max={100} value={brightness} onChange={(e) => set({ brightness: Number(e.target.value) })}
            className="flex-1 accent-neutral-500" aria-label="Brightness" />
        </Row>
        <CToggle label="True Tone" sub="Automatically adapt display colours to ambient light" defaultOn />
        <Row><span className="flex-1"><Muted>Resolution</Muted></span><span>2560 × 1664 (Default)</span></Row>
        <Row><span className="flex-1"><Muted>Refresh rate</Muted></span><span>ProMotion</span></Row>
      </Card>
      <Note>The brightness slider is live — it drives the same setting as Control Center.</Note>
    </div>
  );
}

function MenuBarPane() {
  const [autoHide, setAutoHide] = useState("never");
  return (
    <div>
      <PaneTitle>Menu Bar</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">Automatically hide and show the menu bar</span>
          <Segmented value={autoHide} onChange={setAutoHide} options={[
            { value: "never", label: "Never" },
            { value: "fullscreen", label: "In Full Screen" },
            { value: "always", label: "Always" },
          ]} />
        </Row>
        <CToggle label="Show Control Center in menu bar" defaultOn />
      </Card>
      <Note>These switches are decorative in this demo — the menu bar stays put.</Note>
    </div>
  );
}

function SpotlightPane() {
  return (
    <div>
      <PaneTitle>Spotlight</PaneTitle>
      <p className="text-xs text-neutral-500 dark:text-white/55 mb-3 -mt-2">Spotlight can search for the categories below. Uncheck a category to exclude it from results.</p>
      <Card>
        <CCheck label="Applications" />
        <CCheck label="Calculator" />
        <CCheck label="Contacts" />
        <CCheck label="Documents" />
        <CCheck label="Folders" />
        <CCheck label="Music" />
        <CCheck label="System Settings" />
      </Card>
      <Note>Category switches are decorative in this demo — ⌘K / Ctrl-K still finds everything.</Note>
    </div>
  );
}

function WallpaperPane() {
  const wallpaper = useStore((s) => s.wallpaper);
  const dark = useStore((s) => s.dark);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>Wallpaper</PaneTitle>
      <div className="grid grid-cols-2 gap-3">
        {WALLPAPERS.map((w) => (
          <button key={w.id} onClick={() => set({ wallpaper: w.id })}
            className={`rounded-xl overflow-hidden ring-2 text-left bg-white dark:bg-white/[0.05] ${wallpaper === w.id ? "ring-blue-500" : "ring-transparent"}`}>
            <div className="h-24" style={{ background: dark && w.cssDark ? w.cssDark : w.css }} />
            <div className="p-2">
              <div className="text-[13px] font-medium">{w.name}</div>
              {w.cssDark && <div className="text-[11px] text-neutral-500 dark:text-white/50">Dynamic — changes with Light/Dark appearance</div>}
            </div>
          </button>
        ))}
      </div>
      <Note>Tip: you can also pick wallpapers from Photos, or right-click a picture in Finder → Set as Wallpaper.</Note>
    </div>
  );
}

function NotificationsPane() {
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const allow = prefs.notifAllow || {};
  /* The four apps that actually post to Notification Center — their
     switches are live (persisted prefs.notifAllow, read by Desktop's
     NotificationCenter): off means the app's group never appears there.
     Icons are the apps' real MacTahoe icons (same files AppIcon uses). */
  const apps = [
    { id: "calendar", title: "Calendar", icon: "/icons/calendar.svg", sub: "Alerts and badges" },
    { id: "mail", title: "Mail", icon: "/icons/mail.svg", sub: "Banners, sounds and badges" },
    { id: "messages", title: "Messages", icon: "/icons/messages.svg", sub: "Banners, sounds and badges" },
    { id: "photos", title: "Photos", icon: "/icons/photos.svg", sub: "Banners and badges" },
  ];
  const toggleApp = (id) => setPref({ notifAllow: { ...allow, [id]: allow[id] === false } });
  return (
    <div>
      <PaneTitle>Notifications</PaneTitle>
      <Card>
        <CToggle label="Allow notifications when the display is sleeping" defaultOn />
        <CToggle label="Allow notifications when mirroring or sharing the display" />
      </Card>
      <SectionLabel>Application Notifications</SectionLabel>
      <Card>
        {apps.map((a) => (
          <Row key={a.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.icon} alt="" draggable={false} className="w-7 h-7 shrink-0" />
            <div className="flex-1 min-w-0">
              <div>{a.title}</div>
              <div className="text-xs text-neutral-500 dark:text-white/50">{a.sub}</div>
            </div>
            <Toggle on={allow[a.id] !== false} onClick={() => toggleApp(a.id)} />
          </Row>
        ))}
        <CToggle label="Reminders" sub="Badges only" />
      </Card>
      <Note>The Calendar, Mail, Messages and Photos switches are live — turn one off and its notifications disappear from Notification Center (click the time in the menu bar to check). They stay off across restarts, like a real Mac.</Note>
    </div>
  );
}

function SoundPane() {
  const [out, setOut] = useState(60);
  const [alert, setAlert] = useState(40);
  return (
    <div>
      <PaneTitle>Sound</PaneTitle>
      <Card>
        <Row>
          <span className="w-32 shrink-0">Output volume</span>
          <Volume2 size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={out} onChange={(e) => setOut(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label="Output volume" />
        </Row>
        <Row>
          <span className="w-32 shrink-0">Alert volume</span>
          <Bell size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={alert} onChange={(e) => setAlert(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label="Alert volume" />
        </Row>
        <Row><span className="flex-1"><Muted>Output device</Muted></span><span>MacBook Pro Speakers</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label="Play user interface sound effects" defaultOn />
        <CToggle label="Play feedback when volume is changed" />
      </Card>
    </div>
  );
}

function FocusPane() {
  const focus = useStore((s) => s.focus);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>Focus</PaneTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>Do Not Disturb</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">Silence notifications and light up Focus in Control Center</div>
          </div>
          <Toggle on={focus} onClick={() => set({ focus: !focus })} />
        </Row>
        <CToggle label="Share across devices" sub="Focus is shared across your Apple devices signed in to the same account" defaultOn />
      </Card>
      <Note>The Do Not Disturb switch is live — it's the same Focus state Control Center uses.</Note>
    </div>
  );
}

function ScreenTimePane() {
  return (
    <div>
      <PaneTitle>Screen Time</PaneTitle>
      <Card>
        <CToggle label="Screen Time" sub="See how much time you spend in apps and websites" defaultOn />
        <Row><span className="flex-1"><Muted>Today's usage (demo)</Muted></span><span>3h 42m</span></Row>
      </Card>
      <Card className="mt-4">
        <ChevRow label="App Limits" right="2 limits" />
        <ChevRow label="Downtime" right="Off" />
        <ChevRow label="Communication Limits" />
      </Card>
    </div>
  );
}

function LockScreenPane() {
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  return (
    <div>
      <PaneTitle>Lock Screen</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">Require password after sleep or screen saver begins</span>
          <Segmented value={prefs.lockRequireAfterSleep} onChange={(v) => setPref({ lockRequireAfterSleep: v })} options={[
            { value: "immediately", label: "Immediately" },
            { value: "5min", label: "After 5 minutes" },
            { value: "1hr", label: "After 1 hour" },
            { value: "never", label: "Never" },
          ]} />
        </Row>
        <Row>
          <span className="flex-1">Show password hints</span>
          <Toggle on={prefs.lockShowHints} onClick={() => setPref({ lockShowHints: !prefs.lockShowHints })} />
        </Row>
        <Row>
          <span className="flex-1">Show user name and photo on lock screen</span>
          <Toggle on={prefs.lockShowUser} onClick={() => setPref({ lockShowUser: !prefs.lockShowUser })} />
        </Row>
      </Card>
      <Note>“Require password” applies to waking from Sleep — with “Never”, or before the chosen time has passed, waking returns straight to the desktop. Lock the screen any time from the Apple menu → Lock Screen; that always asks for a password.</Note>
    </div>
  );
}

function PrivacyPane() {
  const [source, setSource] = useState("identified");
  return (
    <div>
      <PaneTitle>Privacy &amp; Security</PaneTitle>
      <SectionLabel>Privacy</SectionLabel>
      <Card>
        <ChevRow label="Location Services" right="3 apps" />
        <ChevRow label="Contacts" right="2 apps" />
        <ChevRow label="Calendars" right="1 app" />
        <ChevRow label="Full Disk Access" right="1 app" />
      </Card>
      <SectionLabel>Security</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">Allow applications downloaded from</span>
          <Segmented value={source} onChange={setSource} options={[
            { value: "appstore", label: "App Store" },
            { value: "identified", label: "App Store &amp; Known Developers" },
          ]} />
        </Row>
        <CToggle label="Allow accessories to connect" sub="Ask when a new accessory connects" defaultOn />
      </Card>
      <Note>Nothing here leaves your browser — this portfolio runs entirely on your device.</Note>
    </div>
  );
}

function KeyboardPane() {
  const [repeat, setRepeat] = useState(70);
  const [delay, setDelay] = useState(50);
  return (
    <div>
      <PaneTitle>Keyboard</PaneTitle>
      <Card>
        <Row>
          <span className="w-36 shrink-0">Key repeat rate</span>
          <input type="range" min={0} max={100} value={repeat} onChange={(e) => setRepeat(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label="Key repeat rate" />
        </Row>
        <Row>
          <span className="w-36 shrink-0">Delay until repeat</span>
          <input type="range" min={0} max={100} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label="Delay until repeat" />
        </Row>
        <CToggle label="Adjust keyboard brightness in low light" defaultOn />
        <CToggle label="Use F1, F2, etc. keys as standard function keys" />
      </Card>
    </div>
  );
}

function TrackpadPane() {
  const [speed, setSpeed] = useState(55);
  return (
    <div>
      <PaneTitle>Trackpad</PaneTitle>
      <Card>
        <CToggle label="Tap to click" sub="Tap with one finger to click" defaultOn />
        <CToggle label="Look up &amp; data detectors" sub="Force Click with one finger" defaultOn />
        <Row>
          <span className="w-36 shrink-0">Tracking speed</span>
          <MousePointer size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label="Tracking speed" />
        </Row>
        <CToggle label="Force Click and haptic feedback" defaultOn />
      </Card>
    </div>
  );
}
