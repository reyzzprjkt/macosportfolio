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
import { useT, useLang, translate } from "@/lib/i18n";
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
  { id: "wifi", label: "Wi-Fi", labelKey: "set.sb.wifi", color: "#0a84ff", Icon: Wifi },
  { id: "bluetooth", label: "Bluetooth", labelKey: "set.sb.bluetooth", color: "#0a84ff", Icon: Bluetooth },
  { id: "network", label: "Network", labelKey: "set.sb.network", color: "#0e7490", Icon: Globe },
  { id: "battery", label: "Battery", labelKey: "set.sb.battery", color: "#30d158", Icon: BatteryFull },
  "gap",
  { id: "general", label: "General", labelKey: "set.sb.general", color: "#8e8e93", Icon: Gear },
  { id: "accessibility", label: "Accessibility", labelKey: "set.sb.accessibility", color: "#0a84ff", Icon: Accessibility },
  { id: "appearance", label: "Appearance", labelKey: "set.sb.appearance", color: "#3a3a3c", Icon: Contrast },
  { id: "desktopdock", label: "Desktop & Dock", labelKey: "set.sb.desktopdock", color: "#636366", Icon: PanelBottom },
  { id: "displays", label: "Displays", labelKey: "set.sb.displays", color: "#0a84ff", Icon: Monitor },
  { id: "menubar", label: "Menu Bar", labelKey: "set.sb.menubar", color: "#48484a", Icon: PanelTop },
  { id: "spotlight", label: "Spotlight", labelKey: "set.sb.spotlight", color: "#4a6fa5", Icon: Search },
  { id: "wallpaper", label: "Wallpaper", labelKey: "set.sb.wallpaper", color: "#0e9594", Icon: Image },
  "gap",
  { id: "notifications", label: "Notifications", labelKey: "set.sb.notifications", color: "#ff3b30", Icon: Bell },
  { id: "sound", label: "Sound", labelKey: "set.sb.sound", color: "#fa2d48", Icon: Volume2 },
  { id: "focus", label: "Focus", labelKey: "set.sb.focus", color: "#5e5ce6", Icon: Moon },
  { id: "screentime", label: "Screen Time", labelKey: "set.sb.screentime", color: "#5e5ce6", Icon: Hourglass },
  "gap",
  { id: "lockscreen", label: "Lock Screen", labelKey: "set.sb.lockscreen", color: "#636366", Icon: Lock },
  { id: "privacy", label: "Privacy & Security", labelKey: "set.sb.privacy", color: "#6e7f8d", Icon: Hand },
  "gap",
  { id: "keyboard", label: "Keyboard", labelKey: "set.sb.keyboard", color: "#8e8e93", Icon: Keyboard },
  { id: "trackpad", label: "Trackpad", labelKey: "set.sb.trackpad", color: "#8e8e93", Icon: MousePointer },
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
  const t = useT();
  const lang = useLang();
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
    ? SIDEBAR.filter((it) => it !== "gap" && (it.label.toLowerCase().includes(query.trim().toLowerCase()) || translate(lang, it.labelKey).toLowerCase().includes(query.trim().toLowerCase())))
    : SIDEBAR;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <aside className="w-[215px] shrink-0 flex flex-col m-2.5 max-[640px]:m-1.5 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl">
        <div className="px-3 pt-3 pb-1 shrink-0">
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
            <Search size={12} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("common.search")} className="bg-transparent outline-none w-full text-[13px]" />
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
                <div className={`text-[11px] leading-tight ${cur.pane === "account" ? "text-white/75" : "text-neutral-500 dark:text-white/50"}`}>{t("set.account")}</div>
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
                <span className="truncate">{t(it.labelKey)}</span>
              </button>
            ))}
          {searching && visible.length === 0 && <p className="text-xs text-neutral-500 dark:text-white/50 px-2 py-3">{t("set.noResults", { q: query })}</p>}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-1 px-3 pt-2.5 shrink-0">
          <button disabled={hi === 0} onClick={() => setHi(hi - 1)} aria-label={t("common.back")}
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronLeft size={16} />
          </button>
          <button disabled={hi >= hist.length - 1} onClick={() => setHi(hi + 1)} aria-label={t("common.forward")}
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronRight size={16} />
          </button>
          {cur.pane === "account" && (cur.view === "main" || !cur.view) && (
            <span className="font-semibold text-[15px] ml-2">{t("set.account")}</span>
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
  { id: "about", labelKey: "set.gen.about", color: "#8e8e93", Icon: Info },
  { id: "software", labelKey: "set.gen.software", color: "#8e8e93", Icon: RefreshCw },
  { id: "storage", labelKey: "set.gen.storage", color: "#8e8e93", Icon: HardDrive },
  { id: "applecare", labelKey: "set.gen.applecare", color: "#ff3b30", Icon: Heart },
  { id: "airdrop", labelKey: "set.gen.airdrop", color: "#0a84ff", Icon: Airplay },
  { id: "autofill", labelKey: "set.gen.autofill", color: "#8e8e93", Icon: KeyRound },
  { id: "datetime", labelKey: "set.gen.datetime", color: "#0a84ff", Icon: CalendarClock },
  { id: "language", labelKey: "set.gen.language", color: "#0a84ff", Icon: Languages },
];

function GeneralList({ go }) {
  const t = useT();
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-2 pb-5">
        <span className="w-[54px] h-[54px] rounded-[13px] bg-gradient-to-b from-neutral-400 to-neutral-500 grid place-items-center text-white shadow">
          <Gear size={30} />
        </span>
        <h2 className="text-xl font-semibold mt-2.5">{t("set.sb.general")}</h2>
        <p className="text-xs text-neutral-500 dark:text-white/55 max-w-[350px] mt-1 leading-relaxed">
          {t("set.general.blurb")}
        </p>
      </div>
      <Card>
        {GENERAL_ROWS.map((r) => (
          <button key={r.id} onClick={() => go({ pane: "general", view: r.id })}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
            <span className="w-5 h-5 rounded-[5px] grid place-items-center text-white shrink-0" style={{ background: r.color }}>
              <r.Icon size={12} />
            </span>
            <span className="flex-1">{t(r.labelKey)}</span>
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
  const t = useT();
  const resetDemoData = useStore((s) => s.resetDemoData);
  const [resetDone, setResetDone] = useState(false);
  const [report, setReport] = useState(false);
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  const specs = [
    [t("set.about.name"), `${MAC.owner}'s ${MAC.name}`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.graphics"), "20-core GPU"],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.serial"), MAC.serial],
  ];
  const reportRows = [
    [t("set.about.modelName"), `${MAC.name} (${MAC.sub})`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.totalCores"), "12 (8 Performance and 4 Efficiency)"],
    [t("set.about.graphics"), MAC.graphics],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.startupDisk"), MAC.startupDisk],
    [t("set.about.serialSystem"), MAC.serial],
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
          <span className={`shrink-0 ${label}`}>{t("set.about.coverage")}</span>
          <span className="flex-1 text-right">AppleCare+</span>
          <AboutPill onClick={() => go && go({ pane: "general", view: "applecare" })}>{t("set.about.details")}</AboutPill>
        </div>
      </div>

      <div className="mt-5">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>macOS</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <TahoeGlyph />
          <span className="flex-1">{MAC.osName}</span>
          <span className={label}>{t("set.about.version", { v: MAC.osVersion })}</span>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>{t("set.about.displays")}</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <Monitor size={18} className="shrink-0 text-neutral-500 dark:text-white/55" />
          <span className="flex-1">{t("set.about.builtin")}</span>
          <span className={label}>14-inch (3024 × 1964)</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "displays", view: null })}>{t("set.about.displaySettings")}</AboutPill>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>{t("set.gen.storage")}</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/harddisk.svg" alt="" draggable={false} className="w-[18px] h-[18px] shrink-0" />
          <span className="flex-1">{MAC.startupDisk}</span>
          <span className={label}>{t("set.about.availableOf", { free, total: STORAGE_TOTAL })}</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "general", view: "storage" })}>{t("set.about.storageSettings")}</AboutPill>
        </div>
      </div>

      <div className="flex justify-center mt-6">
        <AboutPill onClick={() => setReport(!report)}>{t("set.about.systemReport")}</AboutPill>
      </div>
      {report && (
        <Card className="mt-4 px-4 py-3">
          <div className="font-semibold text-[13px] mb-1.5">{t("set.about.hardwareOverview")}</div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07] text-[12.5px]">
            {reportRows.map(([k, v]) => (
              <div key={k} className="flex gap-3 py-[5px]">
                <span className={`w-[150px] shrink-0 text-right font-medium ${label}`}>{k}:</span>
                <span className="flex-1">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-2.5">
            <AboutPill onClick={() => setReport(false)}>{t("common.close")}</AboutPill>
          </div>
        </Card>
      )}

      <Note>
        {t("set.about.creditPre")}{" "}
        <a href="https://github.com/vinceliuice/MacTahoe-icon-theme" target="_blank" rel="noreferrer" className="underline">MacTahoe icon theme</a>{" "}
        {t("set.about.creditPost")}
      </Note>
      <Card className="mt-4">
        <Row>
          <div className="flex-1 min-w-0">
            <div className="font-medium">{t("set.about.demoTitle")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{t("set.about.demoBody")}</div>
          </div>
          <button onClick={() => { resetDemoData(); setResetDone(true); }} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs shrink-0">{t("set.about.resetBtn")}</button>
        </Row>
      </Card>
      {resetDone && <p className="text-xs text-green-600 dark:text-green-400 mt-2">{t("set.about.resetDone")}</p>}
    </div>
  );
}

function SoftwareUpdateView() {
  const t = useT();
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const check = () => {
    if (checking) return;
    setChecking(true);
    setTimeout(() => { setChecking(false); setCheckedAt(dayjs().format("h:mm A")); }, 1200);
  };
  return (
    <div>
      <SubTitle>{t("set.gen.software")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-neutral-400 to-neutral-600 grid place-items-center text-white shrink-0">
            <AppleLogo size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">{t("set.sw.upToDate")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{MAC.osName} {MAC.osVersion}{checkedAt ? t("set.sw.lastChecked", { time: checkedAt }) : ""}</div>
          </div>
          <button onClick={check} disabled={checking} className="px-3 py-1.5 rounded-lg bg-black/[0.06] dark:bg-white/10 text-xs font-medium shrink-0 flex items-center gap-1.5 disabled:opacity-60">
            {checking && <RefreshCw size={12} className="animate-spin" />}{checking ? t("set.sw.checking") : t("set.sw.checkNow")}
          </button>
        </Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.sw.auto")} defaultOn />
      </Card>
      <Note>{t("set.sw.note")}</Note>
    </div>
  );
}

const STORAGE_SEGMENTS = [
  { nameKey: "set.storage.system", gb: 68, color: "#8e8e93" },
  { nameKey: "common.applications", gb: 92, color: "#0a84ff" },
  { nameKey: "common.documents", gb: 124, color: "#ffd60a" },
  { nameKey: "set.storage.other", gb: 38, color: "#48484a" },
];
const STORAGE_TOTAL = 512;

function StorageView() {
  const t = useT();
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  return (
    <div>
      <SubTitle>{t("set.gen.storage")}</SubTitle>
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-medium">{MAC.startupDisk}</span>
        <Muted>{t("set.storage.usedOf", { used, total: STORAGE_TOTAL })}</Muted>
      </div>
      <div className="flex h-6 rounded-md overflow-hidden ring-1 ring-black/10 dark:ring-white/10">
        {STORAGE_SEGMENTS.map((s) => (
          <div key={s.nameKey} style={{ width: `${(s.gb / STORAGE_TOTAL) * 100}%`, background: s.color }} />
        ))}
        <div className="flex-1 bg-black/[0.04] dark:bg-white/[0.06]" />
      </div>
      <Card className="mt-4">
        {STORAGE_SEGMENTS.map((s) => (
          <Row key={s.nameKey}>
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="flex-1">{t(s.nameKey)}</span>
            <Muted>{s.gb} GB</Muted>
          </Row>
        ))}
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/20 dark:ring-white/25" />
          <span className="flex-1">{t("set.storage.available")}</span>
          <Muted>{free} GB</Muted>
        </Row>
      </Card>
      <Note>{t("set.storage.note")}</Note>
    </div>
  );
}

function AppleCareView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.gen.applecare")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-red-400 to-red-600 grid place-items-center text-white shrink-0">
            <Heart size={22} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">AppleCare+ for Mac</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{t("set.care.sub")}</div>
          </div>
          <span className="text-green-600 dark:text-green-400 text-xs font-semibold shrink-0">{t("set.active")}</span>
        </Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.care.coverage")}</Muted></span><span>{t("set.care.coverageVal")}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.care.device")}</Muted></span><span>{MAC.name} ({MAC.sub})</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.about.serial")}</Muted></span><span>{MAC.serial}</span></Row>
      </Card>
      <Note>{t("set.care.note")}</Note>
    </div>
  );
}

function AirDropView() {
  const t = useT();
  const [receiving, setReceiving] = useState("contacts");
  return (
    <div>
      <SubTitle>{t("set.gen.airdrop")}</SubTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>AirDrop</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">{t("set.airdrop.sub")}</div>
          </div>
          <Segmented value={receiving} onChange={setReceiving} options={[
            { value: "off", label: t("set.off") },
            { value: "contacts", label: t("set.airdrop.contactsOnly") },
            { value: "everyone", label: t("set.airdrop.everyone") },
          ]} />
        </Row>
      </Card>
      <SectionLabel>{t("set.continuity")}</SectionLabel>
      <Card>
        <CToggle label={t("set.airdrop.handoff")} defaultOn />
        <CToggle label={t("set.airdrop.receiver")} sub={t("set.airdrop.receiverSub")} />
      </Card>
    </div>
  );
}

function AutoFillView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.gen.autofill")}</SubTitle>
      <Card>
        <CToggle label={t("set.autofill.userPass")} defaultOn />
        <CToggle label={t("set.autofill.cards")} defaultOn />
        <CToggle label={t("set.autofill.contact")} />
      </Card>
      <Card className="mt-4">
        <ChevRow label={t("set.autofill.passwords")} right={t("set.items", { count: 12 })} />
        <ChevRow label={t("set.autofill.codes")} right={t("set.setUp")} />
      </Card>
      <Note>{t("set.autofill.note")}</Note>
    </div>
  );
}

function DateTimeView() {
  const t = useT();
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const iv = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(iv);
  }, []);
  return (
    <div>
      <SubTitle>{t("set.gen.datetime")}</SubTitle>
      <Card>
        <Row><span className="flex-1"><Muted>{t("set.dt.date")}</Muted></span><span>{now.format("dddd, MMMM D, YYYY")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.dt.time")}</Muted></span><span className="tabular-nums">{now.format("h:mm:ss A")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.dt.zone")}</Muted></span><span>Jakarta, Indonesia (WIB)</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.dt.auto")} defaultOn />
      </Card>
    </div>
  );
}

/* Language & Region — FUNCTIONAL: the two rows are radio choices wired
   to the persisted prefs.lang pref. Picking one re-renders the whole UI
   in that language immediately (every component reads strings through
   useT) and the choice survives reloads via the prefs slice. */
function LanguageView() {
  const t = useT();
  const lang = useLang();
  const setPref = useStore((s) => s.setPref);
  const langs = [
    { id: "en", name: "English (US)" },
    { id: "id", name: "Bahasa Indonesia" },
  ];
  return (
    <div>
      <SubTitle>{t("set.gen.language")}</SubTitle>
      <SectionLabel>{t("set.lang.preferred")}</SectionLabel>
      <Card>
        {langs.map((l) => {
          const active = lang === l.id;
          return (
            <button key={l.id} onClick={() => setPref({ lang: l.id })} aria-pressed={active}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
              <span className={`w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 ${active ? "" : "ring-1 ring-black/30 dark:ring-white/35"}`}
                style={active ? { background: "var(--accent, #0A84FF)" } : undefined}>
                {active && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>
              <span className="flex-1">{l.name}</span>
              {active && <Muted>{t("set.lang.primary")}</Muted>}
            </button>
          );
        })}
      </Card>
      <SectionLabel>{t("set.lang.region")}</SectionLabel>
      <Card>
        <Row><span className="flex-1"><Muted>{t("set.lang.region")}</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.lang.firstDay")}</Muted></span><span>{t("set.lang.monday")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.lang.measurement")}</Muted></span><span>{t("set.lang.metric")}</span></Row>
      </Card>
      <Note>{t("set.lang.note")}</Note>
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
  const t = useT();
  const to = (view) => () => go({ pane: "account", view });
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-3 pb-5">
        <Avatar size={110} />
        <h2 className="text-[20px] font-bold mt-3 leading-tight">{ME.name}</h2>
        <p className="text-[13px] text-neutral-500 dark:text-white/55 mt-0.5">{ACCOUNT_EMAIL}</p>
      </div>
      <Card>
        <AccountRow tile={<GrayTile Icon={IdCard} />} label={t("set.acct.personal")} onClick={to("personal")} />
        <AccountRow tile={<GrayTile Icon={KeyRound} />} label={t("set.acct.security")} onClick={to("security")} />
        <AccountRow tile={<GrayTile Icon={CreditCard} />} label={t("set.acct.payment")} onClick={to("payment")} />
      </Card>
      <Card className="mt-4">
        <AccountRow tile={<Cloud size={22} className="text-sky-500" fill="rgba(125,211,252,0.45)" />} label="iCloud" onClick={to("icloud")} />
        <AccountRow tile={<Users size={20} className="text-[#6e6ee8]" />} label={t("set.acct.family")} onClick={to("family")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-gradient-to-b from-[#1ac8fb] to-[#1d62f0] grid place-items-center text-white text-[13px] font-bold">A</span>} label={t("set.acct.media")} onClick={to("media")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20"><AppleLogo size={13} /></span>} label={t("set.acct.signinapple")} onClick={to("signinapple")} />
      </Card>
      <SectionLabel>{t("set.acct.devices")}</SectionLabel>
      <Card>
        <button onClick={to("device")} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
          <span className="w-9 h-9 rounded-lg bg-neutral-200 dark:bg-white/10 grid place-items-center text-neutral-500 dark:text-white/70 shrink-0"><Laptop size={19} /></span>
          <span className="flex-1 min-w-0">
            <span className="block font-medium leading-tight">Rizqi&rsquo;s MacBook Pro</span>
            <span className="block text-xs text-neutral-500 dark:text-white/50 leading-tight">{t("set.acct.thisMac")}</span>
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
  const t = useT();
  const rows = [
    [t("set.acct.name"), ME.name],
    [t("set.acct.email"), ACCOUNT_EMAIL],
    [t("set.acct.dob"), t("set.acct.notSet")],
    [t("set.acct.country"), "Indonesia"],
  ];
  return (
    <div>
      <SubTitle>{t("set.acct.personal")}</SubTitle>
      <Card>
        {rows.map(([k, v]) => (
          <Row key={k}><span className="w-32 shrink-0"><Muted>{k}</Muted></span><span>{v}</span></Row>
        ))}
      </Card>
      <Note>{t("set.acct.personalNote")}</Note>
    </div>
  );
}

function AccountSecurityView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.security")}</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.email")}</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.password")}</Muted></span><span>••••••••</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.acct.tfa")} sub={t("set.acct.tfaSub")} defaultOn />
      </Card>
      <Note>{t("set.acct.securityNote")}</Note>
    </div>
  );
}

function AccountPaymentView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.payment")}</SubTitle>
      <Card>
        <Row><span className="flex-1">{t("set.acct.payMethod")}</span><Muted>{t("set.none")}</Muted></Row>
        <Row><span className="flex-1">{t("set.acct.shipAddress")}</span><Muted>Indonesia</Muted></Row>
      </Card>
      <Note>{t("set.acct.paymentNote")}</Note>
    </div>
  );
}

function AccountICloudView() {
  const t = useT();
  return (
    <div>
      <SubTitle>iCloud</SubTitle>
      <Card>
        <Row>
          <Cloud size={18} className="text-sky-500 shrink-0" fill="rgba(125,211,252,0.45)" />
          <span className="flex-1 font-medium">{t("set.acct.icloudStorage")}</span>
          <Muted>{t("set.storage.usedOf", { used: "32.4", total: 50 })}</Muted>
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
      <SectionLabel>{t("set.acct.appsUsing")}</SectionLabel>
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
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.family")}</SubTitle>
      <Card>
        <Row>
          <Avatar size={30} />
          <span className="flex-1">{ME.name}</span>
          <Muted>{t("set.acct.organizer")}</Muted>
        </Row>
      </Card>
      <Note>{t("set.acct.familyNote")}</Note>
    </div>
  );
}

function AccountMediaView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.media")}</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.account")}</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.country")}</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1">{t("set.acct.freeDownloads")}</span><Muted>{t("set.acct.requirePassword")}</Muted></Row>
      </Card>
      <Note>{t("set.acct.mediaNote")}</Note>
    </div>
  );
}

function AccountSignInAppleView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.signinapple")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20 shrink-0"><AppleLogo size={13} /></span>
          <span className="flex-1">{t("set.acct.signinNote")}</span>
        </Row>
      </Card>
    </div>
  );
}

function AccountDeviceView() {
  const t = useT();
  const rows = [
    [t("set.acct.model"), `${MAC.name} (${MAC.sub})`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.serial"), MAC.serial],
    ["macOS", `${MAC.osName} ${MAC.osVersion}`],
  ];
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-1 pb-4">
        <MacBookArt width={130} />
        <h2 className="text-lg font-bold mt-3">Rizqi&rsquo;s MacBook Pro</h2>
        <p className="text-xs text-neutral-500 dark:text-white/50 mt-0.5">{t("set.acct.thisMac")}</p>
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
  const t = useT();
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.wifi")}</PaneTitle>
      <Card>
        <Row><span className="flex-1">Wi-Fi</span><Toggle on={wifi} onClick={() => set({ wifi: !wifi })} /></Row>
        {wifi && (
          <Row>
            <span className="flex-1"><Muted>{t("set.wifi.status")}</Muted></span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500" />{t("set.wifi.connected")}</span>
          </Row>
        )}
      </Card>
      {wifi ? (
        <>
          <SectionLabel>{t("set.wifi.known")}</SectionLabel>
          <Card>
            {NETWORKS.map((n) => {
              const conn = wifiNetwork === n.name;
              return (
                <button key={n.name} onClick={() => set({ wifiNetwork: n.name })}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
                  <span className="w-4 shrink-0">{conn && <Check size={14} style={{ color: "var(--accent, #0A84FF)" }} />}</span>
                  <Wifi size={14} className="opacity-60 shrink-0" />
                  <span className="flex-1">{n.name}</span>
                  {conn && <span className="text-xs font-medium" style={{ color: "var(--accent, #0A84FF)" }}>{t("set.wifi.connected")}</span>}
                  {n.locked && <Lock size={12} className="opacity-40 shrink-0" />}
                </button>
              );
            })}
          </Card>
        </>
      ) : <Note>{t("set.wifi.offNote")}</Note>}
      <Card className="mt-4">
        <CToggle label={t("set.wifi.askJoin")} sub={t("set.wifi.askJoinSub")} defaultOn />
      </Card>
      <Note>{t("set.wifi.note")}</Note>
    </div>
  );
}

function BluetoothPane() {
  const t = useT();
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
      <PaneTitle>{t("set.sb.bluetooth")}</PaneTitle>
      <Card>
        <Row><span className="flex-1">Bluetooth</span><Toggle on={bluetooth} onClick={() => set({ bluetooth: !bluetooth })} /></Row>
        {bluetooth && <Row><span className="flex-1"><Muted>{t("set.bt.discoverable")}</Muted></span><span>“{MAC.name}”</span></Row>}
      </Card>
      <SectionLabel>{t("set.bt.myDevices")}</SectionLabel>
      <Card>
        {devices.map((d) => (
          <button key={d.name} disabled={!bluetooth} onClick={() => flip(d.name)}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors disabled:opacity-50 disabled:hover:bg-transparent">
            <Bluetooth size={14} className="opacity-60 shrink-0" />
            <span className="flex-1">{d.name}</span>
            <Muted>{bluetooth ? (d.connected ? t("set.wifi.connected") : t("set.bt.notConnected")) : "—"}</Muted>
          </button>
        ))}
      </Card>
      <Note>{t("set.bt.note")}</Note>
    </div>
  );
}

function NetworkPane() {
  const t = useT();
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  return (
    <div>
      <PaneTitle>{t("set.sb.network")}</PaneTitle>
      <Card>
        <Row>
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${wifi ? "bg-green-500" : "bg-neutral-400"}`} />
          <span className="flex-1">Wi-Fi</span>
          <Muted>{wifi ? wifiNetwork : t("set.bt.notConnected")}</Muted>
        </Row>
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-400" />
          <span className="flex-1">{t("set.net.ethernet")}</span>
          <Muted>{t("set.bt.notConnected")}</Muted>
        </Row>
        <ChevRow label={t("set.net.firewall")} right={t("set.off")} />
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.net.limitIp")} sub={t("set.net.limitIpSub")} defaultOn />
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
  const t = useT();
  const b = useBattery();
  const level = b ? b.level : 100;
  const charging = b ? b.charging : false;
  return (
    <div>
      <PaneTitle>{t("set.sb.battery")}</PaneTitle>
      <Card>
        <Row className="py-3.5">
          {charging ? <BatteryCharging size={22} className="text-green-500 shrink-0" /> : <BatteryFull size={22} className="opacity-70 shrink-0" />}
          <span className="text-2xl font-semibold tabular-nums">{level}%</span>
          <span className="flex-1" />
          <Muted>{charging ? t("set.batt.charging") : t("set.batt.onBattery")}</Muted>
        </Row>
        <Row>
          <div className="flex-1 h-2.5 rounded-full bg-black/[0.08] dark:bg-white/10 overflow-hidden">
            <div className={`h-full rounded-full ${level <= 20 ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${level}%` }} />
          </div>
        </Row>
        <Row><span className="flex-1"><Muted>{t("set.batt.powerSource")}</Muted></span><span>{charging ? t("set.batt.powerAdapter") : t("set.batt.battery")}</span></Row>
      </Card>
      <SectionLabel>{t("set.batt.health")}</SectionLabel>
      <Card>
        <Row><span className="flex-1">{t("set.batt.maxCapacity")}</span><span>100%</span></Row>
        <Row><span className="flex-1">{t("set.batt.condition")}</span><span className="text-green-600 dark:text-green-400">{t("set.batt.normal")}</span></Row>
        <Row><span className="flex-1">{t("set.batt.cycle")}</span><Muted>{t("set.batt.cycleVal")}</Muted></Row>
      </Card>
      <Note>{t("set.batt.note")}</Note>
    </div>
  );
}

function AccessibilityPane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.accessibility")}</PaneTitle>
      <SectionLabel>{t("set.acc.vision")}</SectionLabel>
      <Card>
        <CToggle label={t("set.acc.voiceover")} sub={t("set.acc.voiceoverSub")} />
        <CToggle label={t("set.acc.zoom")} sub={t("set.acc.zoomSub")} />
      </Card>
      <SectionLabel>{t("set.acc.display")}</SectionLabel>
      <Card>
        <CToggle label={t("set.acc.reduceMotion")} sub={t("set.acc.reduceMotionSub")} />
        <CToggle label={t("set.acc.contrast")} sub={t("set.acc.contrastSub")} />
        <CToggle label={t("set.acc.diffColour")} />
      </Card>
      <Note>{t("set.decorativeNote")}</Note>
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

function AppearancePane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const accent = accentHex(prefs.accent);
  const accentLabel = prefs.accent === "multicolor" ? t("set.app.multicolor") : accentName(prefs.accent);
  const highlightHex = prefs.highlight === "accent" ? accent : prefs.highlight;
  const highlightLabel = prefs.highlight === "accent" ? t("set.app.accentColor") : accentName(prefs.highlight);
  const folderLabel = prefs.folderColor === "automatic" ? t("set.app.automatic") : accentName(prefs.folderColor);
  const sidebarSizeLabels = { small: t("set.app.sizeSmall"), medium: t("set.app.sizeMedium"), large: t("set.app.sizeLarge") };
  const colorOpts = (current) => ACCENT_COLORS.filter((c) => c.id !== "multicolor")
    .map((c) => ({ key: c.id, label: c.name, dot: c.hex, value: c.hex, checked: current === c.hex }));

  return (
    <div>
      <PaneTitle>{t("set.sb.appearance")}</PaneTitle>
      <Card>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.appearance")}</span>
          <div className="flex gap-4">
            {[["auto", t("set.app.auto")], ["light", t("set.app.light")], ["dark", t("set.app.dark")]].map(([mode, label]) => (
              <button key={mode} onClick={() => setPref({ appearanceMode: mode })} className="flex flex-col items-center gap-1.5">
                <AppearanceMock mode={mode} selected={prefs.appearanceMode === mode} />
                <span className={`text-xs ${prefs.appearanceMode === mode ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
      </Card>

      <SectionLabel>{t("set.app.theme")}</SectionLabel>
      <Card>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.color")}</span>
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
          <span className="flex-1">{t("set.app.highlight")}</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: highlightHex }} /><span>{highlightLabel}</span></>}
            options={[
              { key: "accent", label: t("set.app.accentColor"), dot: accent, value: "accent", checked: prefs.highlight === "accent" },
              ...colorOpts(prefs.highlight),
            ]}
            onPick={(v) => setPref({ highlight: v })}
          />
        </Row>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.widgetStyle")}</span>
          <div className="flex gap-3">
            {[["default", t("set.app.styleDefault")], ["dark", t("set.app.dark")], ["clear", t("set.app.styleClear")], ["tinted", t("set.app.styleTinted")]].map(([id, label]) => (
              <button key={id} onClick={() => setPref({ widgetStyle: id })} className="flex flex-col items-center gap-1">
                <WidgetStyleMock styleId={id} accent={accent} selected={prefs.widgetStyle === id} />
                <span className={`text-[10px] ${prefs.widgetStyle === id ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.folderColor")}</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: prefs.folderColor === "automatic" ? "#5EB1EF" : prefs.folderColor }} /><span>{folderLabel}</span></>}
            options={[
              { key: "automatic", label: t("set.app.automatic"), dot: "#5EB1EF", value: "automatic", checked: prefs.folderColor === "automatic" },
              ...colorOpts(prefs.folderColor),
            ]}
            onPick={(v) => setPref({ folderColor: v })}
          />
        </Row>
      </Card>

      <SectionLabel>{t("set.app.windows")}</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">{t("set.app.sidebarSize")}</span>
          <Popup
            button={<span>{sidebarSizeLabels[prefs.sidebarSize]}</span>}
            options={["small", "medium", "large"].map((v) => ({ key: v, label: sidebarSizeLabels[v], value: v, checked: prefs.sidebarSize === v }))}
            onPick={(v) => setPref({ sidebarSize: v })}
            width="w-40"
          />
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.tint")}</span>
          <Toggle on={prefs.tintWindows} onClick={() => setPref({ tintWindows: !prefs.tintWindows })} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.menuBarBorder")}</span>
          <Toggle on={prefs.menuBarBorder} onClick={() => setPref({ menuBarBorder: !prefs.menuBarBorder })} />
        </Row>
        <Row className="pb-1"><span>{t("set.app.showScroll")}</span></Row>
        {[["auto", t("set.app.scrollAuto")], ["scrolling", t("set.app.scrollScrolling")], ["always", t("set.app.scrollAlways")]].map(([v, label]) => (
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
      <Note>{t("set.app.note")}</Note>
    </div>
  );
}

function DesktopDockPane() {
  const t = useT();
  const [mag, setMag] = useState("on");
  return (
    <div>
      <PaneTitle>{t("set.sb.desktopdock")}</PaneTitle>
      <Card>
        <CToggle label={t("set.dd.recent")} defaultOn />
        <CToggle label={t("set.dd.animate")} defaultOn />
        <Row>
          <span className="flex-1">{t("set.dd.magnification")}</span>
          <Segmented value={mag} onChange={setMag} options={[{ value: "off", label: t("set.off") }, { value: "on", label: t("set.on") }]} />
        </Row>
        <Row><span className="flex-1">{t("set.dd.minimise")}</span><Muted>{t("set.dd.genie")}</Muted></Row>
        <Row><span className="flex-1">{t("set.dd.position")}</span><Muted>{t("set.dd.bottom")}</Muted></Row>
      </Card>
      <Note>{t("set.dd.note")}</Note>
    </div>
  );
}

function DisplaysPane() {
  const t = useT();
  const brightness = useStore((s) => s.brightness);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.displays")}</PaneTitle>
      <Card>
        <Row>
          <Sun size={15} className="opacity-50 shrink-0" />
          <span className="w-20 shrink-0">{t("set.disp.brightness")}</span>
          <input type="range" min={25} max={100} value={brightness} onChange={(e) => set({ brightness: Number(e.target.value) })}
            className="flex-1 accent-neutral-500" aria-label={t("set.disp.brightness")} />
        </Row>
        <CToggle label={t("set.disp.trueTone")} sub={t("set.disp.trueToneSub")} defaultOn />
        <Row><span className="flex-1"><Muted>{t("set.disp.resolution")}</Muted></span><span>2560 × 1664 (Default)</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.disp.refresh")}</Muted></span><span>ProMotion</span></Row>
      </Card>
      <Note>{t("set.disp.note")}</Note>
    </div>
  );
}

function MenuBarPane() {
  const t = useT();
  const [autoHide, setAutoHide] = useState("never");
  return (
    <div>
      <PaneTitle>{t("set.sb.menubar")}</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">{t("set.mb.autoHide")}</span>
          <Segmented value={autoHide} onChange={setAutoHide} options={[
            { value: "never", label: t("set.mb.never") },
            { value: "fullscreen", label: t("set.mb.fullscreen") },
            { value: "always", label: t("set.mb.always") },
          ]} />
        </Row>
        <CToggle label={t("set.mb.showCc")} defaultOn />
      </Card>
      <Note>{t("set.mb.note")}</Note>
    </div>
  );
}

function SpotlightPane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.spotlight")}</PaneTitle>
      <p className="text-xs text-neutral-500 dark:text-white/55 mb-3 -mt-2">{t("set.spot.intro")}</p>
      <Card>
        <CCheck label={t("common.applications")} />
        <CCheck label={t("set.spot.calculator")} />
        <CCheck label={t("set.spot.contacts")} />
        <CCheck label={t("set.spot.documents")} />
        <CCheck label={t("set.spot.folders")} />
        <CCheck label={t("set.spot.music")} />
        <CCheck label={t("set.spot.systemSettings")} />
      </Card>
      <Note>{t("set.spot.note")}</Note>
    </div>
  );
}

function WallpaperPane() {
  const t = useT();
  const wallpaper = useStore((s) => s.wallpaper);
  const dark = useStore((s) => s.dark);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.wallpaper")}</PaneTitle>
      <div className="grid grid-cols-2 gap-3">
        {WALLPAPERS.map((w) => (
          <button key={w.id} onClick={() => set({ wallpaper: w.id })}
            className={`rounded-xl overflow-hidden ring-2 text-left bg-white dark:bg-white/[0.05] ${wallpaper === w.id ? "ring-blue-500" : "ring-transparent"}`}>
            <div className="h-24" style={{ background: dark && w.cssDark ? w.cssDark : w.css }} />
            <div className="p-2">
              <div className="text-[13px] font-medium">{w.name}</div>
              {w.cssDark && <div className="text-[11px] text-neutral-500 dark:text-white/50">{t("set.wp.dynamic")}</div>}
            </div>
          </button>
        ))}
      </div>
      <Note>{t("set.wp.note")}</Note>
    </div>
  );
}

function NotificationsPane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const allow = prefs.notifAllow || {};
  /* The four apps that actually post to Notification Center — their
     switches are live (persisted prefs.notifAllow, read by Desktop's
     NotificationCenter): off means the app's group never appears there.
     Icons are the apps' real MacTahoe icons (same files AppIcon uses).
     App titles stay (app names); the sub-lines are chrome. */
  const apps = [
    { id: "calendar", title: "Calendar", icon: "/icons/calendar.svg", sub: t("set.notif.calSub") },
    { id: "mail", title: "Mail", icon: "/icons/mail.svg", sub: t("set.notif.bannersSounds") },
    { id: "messages", title: "Messages", icon: "/icons/messages.svg", sub: t("set.notif.bannersSounds") },
    { id: "photos", title: "Photos", icon: "/icons/photos.svg", sub: t("set.notif.banners") },
  ];
  const toggleApp = (id) => setPref({ notifAllow: { ...allow, [id]: allow[id] === false } });
  return (
    <div>
      <PaneTitle>{t("set.sb.notifications")}</PaneTitle>
      <Card>
        <CToggle label={t("set.notif.sleeping")} defaultOn />
        <CToggle label={t("set.notif.mirroring")} />
      </Card>
      <SectionLabel>{t("set.notif.appNotifs")}</SectionLabel>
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
        <CToggle label={t("set.notif.reminders")} sub={t("set.notif.badgesOnly")} />
      </Card>
      <Note>{t("set.notif.note")}</Note>
    </div>
  );
}

function SoundPane() {
  const t = useT();
  const [out, setOut] = useState(60);
  const [alert, setAlert] = useState(40);
  return (
    <div>
      <PaneTitle>{t("set.sb.sound")}</PaneTitle>
      <Card>
        <Row>
          <span className="w-32 shrink-0">{t("set.sound.outputVol")}</span>
          <Volume2 size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={out} onChange={(e) => setOut(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.sound.outputVol")} />
        </Row>
        <Row>
          <span className="w-32 shrink-0">{t("set.sound.alertVol")}</span>
          <Bell size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={alert} onChange={(e) => setAlert(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.sound.alertVol")} />
        </Row>
        <Row><span className="flex-1"><Muted>{t("set.sound.outputDevice")}</Muted></span><span>{t("set.sound.speakers")}</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.sound.uiSounds")} defaultOn />
        <CToggle label={t("set.sound.volFeedback")} />
      </Card>
    </div>
  );
}

function FocusPane() {
  const t = useT();
  const focus = useStore((s) => s.focus);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.focus")}</PaneTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>{t("set.focus.dnd")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">{t("set.focus.dndSub")}</div>
          </div>
          <Toggle on={focus} onClick={() => set({ focus: !focus })} />
        </Row>
        <CToggle label={t("set.focus.share")} sub={t("set.focus.shareSub")} defaultOn />
      </Card>
      <Note>{t("set.focus.note")}</Note>
    </div>
  );
}

function ScreenTimePane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.screentime")}</PaneTitle>
      <Card>
        <CToggle label={t("set.sb.screentime")} sub={t("set.st.sub")} defaultOn />
        <Row><span className="flex-1"><Muted>{t("set.st.usage")}</Muted></span><span>3h 42m</span></Row>
      </Card>
      <Card className="mt-4">
        <ChevRow label={t("set.st.appLimits")} right={t("set.st.limitsVal")} />
        <ChevRow label={t("set.st.downtime")} right={t("set.off")} />
        <ChevRow label={t("set.st.commLimits")} />
      </Card>
    </div>
  );
}

function LockScreenPane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  return (
    <div>
      <PaneTitle>{t("set.sb.lockscreen")}</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">{t("set.lock.require")}</span>
          <Segmented value={prefs.lockRequireAfterSleep} onChange={(v) => setPref({ lockRequireAfterSleep: v })} options={[
            { value: "immediately", label: t("set.lock.immediately") },
            { value: "5min", label: t("set.lock.after5") },
            { value: "1hr", label: t("set.lock.after1hr") },
            { value: "never", label: t("set.lock.never") },
          ]} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.lock.hints")}</span>
          <Toggle on={prefs.lockShowHints} onClick={() => setPref({ lockShowHints: !prefs.lockShowHints })} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.lock.userPhoto")}</span>
          <Toggle on={prefs.lockShowUser} onClick={() => setPref({ lockShowUser: !prefs.lockShowUser })} />
        </Row>
      </Card>
      <Note>{t("set.lock.note")}</Note>
    </div>
  );
}

function PrivacyPane() {
  const t = useT();
  const [source, setSource] = useState("identified");
  return (
    <div>
      <PaneTitle>{t("set.sb.privacy")}</PaneTitle>
      <SectionLabel>{t("set.priv.privacy")}</SectionLabel>
      <Card>
        <ChevRow label={t("set.priv.location")} right={t("set.priv.appsCount", { count: 3 })} />
        <ChevRow label={t("set.priv.contacts")} right={t("set.priv.appsCount", { count: 2 })} />
        <ChevRow label={t("set.priv.calendars")} right={t("set.priv.appCount")} />
        <ChevRow label={t("set.priv.fullDisk")} right={t("set.priv.appCount")} />
      </Card>
      <SectionLabel>{t("set.priv.security")}</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">{t("set.priv.allowFrom")}</span>
          <Segmented value={source} onChange={setSource} options={[
            { value: "appstore", label: t("set.priv.appStore") },
            { value: "identified", label: t("set.priv.knownDevs") },
          ]} />
        </Row>
        <CToggle label={t("set.priv.accessories")} sub={t("set.priv.accessoriesSub")} defaultOn />
      </Card>
      <Note>{t("set.priv.note")}</Note>
    </div>
  );
}

function KeyboardPane() {
  const t = useT();
  const [repeat, setRepeat] = useState(70);
  const [delay, setDelay] = useState(50);
  return (
    <div>
      <PaneTitle>{t("set.sb.keyboard")}</PaneTitle>
      <Card>
        <Row>
          <span className="w-36 shrink-0">{t("set.kb.repeatRate")}</span>
          <input type="range" min={0} max={100} value={repeat} onChange={(e) => setRepeat(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.kb.repeatRate")} />
        </Row>
        <Row>
          <span className="w-36 shrink-0">{t("set.kb.delay")}</span>
          <input type="range" min={0} max={100} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.kb.delay")} />
        </Row>
        <CToggle label={t("set.kb.brightness")} defaultOn />
        <CToggle label={t("set.kb.fnKeys")} />
      </Card>
    </div>
  );
}

function TrackpadPane() {
  const t = useT();
  const [speed, setSpeed] = useState(55);
  return (
    <div>
      <PaneTitle>{t("set.sb.trackpad")}</PaneTitle>
      <Card>
        <CToggle label={t("set.tp.tap")} sub={t("set.tp.tapSub")} defaultOn />
        <CToggle label={t("set.tp.lookup")} sub={t("set.tp.lookupSub")} defaultOn />
        <Row>
          <span className="w-36 shrink-0">{t("set.tp.speed")}</span>
          <MousePointer size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.tp.speed")} />
        </Row>
        <CToggle label={t("set.tp.force")} defaultOn />
      </Card>
    </div>
  );
}
