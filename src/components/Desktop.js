"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import dayjs from "dayjs";
import clsx from "clsx";
import {
  Wifi, WifiOff, Bluetooth, Moon, Search, Sun, Volume2, Airplay,
  X, Minus, Plus, CalendarDays,
  CircleUserRound, Lock, Zap, Power,
  Play, Pause, SkipBack, SkipForward, Radio, Globe, Calculator, Clock, Contrast,
  Volume1, Camera, Timer, AudioWaveform, StickyNote,
} from "lucide-react";
import AppleLogo from "./AppleLogo";
import Avatar from "./Avatar";
import TrackArt from "./TrackArt";
import { Toggle } from "./Settings";
import { useStore } from "@/store/useStore";
import { APPS, appById, AppContent, AppIcon, INITIAL_MAIL, INITIAL_CONVS, PHOTO_ITEMS, fileIcon, storeAppById } from "./apps";
import { ME, PROJECTS, SOCIALS, WALLPAPERS, TRACKS, accentHex } from "@/constants/data";
import { HOME_PATH } from "@/constants/fs";
import { useNgoroWeather, wmoInfo } from "@/lib/weather";
import { useT, useLang, tNow } from "@/lib/i18n";
import { ensurePlayer } from "@/lib/player";

/* Reactive media query (client-only; false during prerender). */
function useMedia(q) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const fn = () => setM(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, [q]);
  return m;
}

/* Reactive viewport size (client-only; a sane default until mount). */
function useViewport() {
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const fn = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    fn();
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return vp;
}

/* ---------------- Mission Control layout ----------------
   One layout computation shared by the Win components (which transform
   themselves into their cell) and the MissionControl overlay (which
   draws the labels at the same coordinates). Window order is the store
   array order (creation order) — stable even if z-order changes while
   the overview is open. Each window keeps its natural rect; the layout
   returns the translate/scale that centres it, shrunk to fit, in its
   grid cell (transform-origin: centre, matching GSAP's default). */
const MC_TOP = 124;    // below the menu bar + Spaces strip
const MC_BOTTOM = 92;  // above the Dock zone
const MC_SIDE = 44;
function mcRect(w, vw, vh) {
  return w.maximized ? { x: 0, y: 28, w: vw, h: vh - 28 } : { x: w.x, y: w.y, w: w.w, h: w.h };
}
function mcLayout(windows, vw, vh) {
  const map = new Map();
  const n = windows.length;
  if (!n) return map;
  const availW = Math.max(200, vw - MC_SIDE * 2);
  const availH = Math.max(160, vh - MC_TOP - MC_BOTTOM);
  const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * (availW / availH)))));
  const rows = Math.ceil(n / cols);
  const cw = availW / cols, ch = availH / rows;
  windows.forEach((w, i) => {
    const rect = mcRect(w, vw, vh);
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i - row * cols;
    /* Centre a short last row, like macOS does. */
    const rowOff = ((cols - inRow) * cw) / 2;
    const cx = MC_SIDE + rowOff + cw * (col + 0.5);
    const cy = MC_TOP + ch * (row + 0.5);
    const scale = Math.max(0.05, Math.min((cw - 44) / rect.w, (ch - 58) / rect.h, 1));
    map.set(w.uid, {
      rect, cx, cy, scale,
      dx: cx - (rect.x + rect.w / 2),
      dy: cy - (rect.y + rect.h / 2),
    });
  });
  return map;
}
/* Opening Mission Control closes every other overlay, like macOS. */
const MC_OPEN = { missionControl: true, launchpad: false, spotlight: false, controlCenter: false, notifCenter: false, mbMenu: null, contextMenu: null, forceQuitOpen: false };

/* ---------------- Window ---------------- */
function Win({ w }) {
  const { focusApp, closeApp, minimizeApp, toggleMax, moveWindow, resizeWindow, dark, aboutAppId } = useStore();
  /* "Tint window background with wallpaper color" (Settings → Appearance):
     a fixed violet tint from the Monterey palette, mixed over the normal
     window background. The About windows keep their solid card colour. */
  const tintWindows = useStore((s) => s.prefs.tintWindows);
  const tintStyle = tintWindows && w.appId !== "aboutmac" && w.appId !== "aboutapp"
    ? { backgroundColor: dark ? "color-mix(in srgb, #5b4bc4 18%, rgba(24,24,28,0.94))" : "color-mix(in srgb, #7a5af8 9%, rgba(255,255,255,0.94))" }
    : null;
  const ref = useRef(null);
  /* Mission Control: while the overview is open this window renders as a
     scaled thumbnail of itself. The transform is GSAP-driven (x/y/scale)
     so the window's state geometry is never mutated — exiting animates
     the same element back to identity and everything is exactly where
     it was. Minimized windows join the overview too (see below). */
  const missionControl = useStore((s) => s.missionControl);
  const allWindows = useStore((s) => s.windows);
  const vp = useViewport();
  const wasMcRef = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (missionControl) {
      wasMcRef.current = true;
      const lay = mcLayout(allWindows, vp.w, vp.h).get(w.uid);
      if (lay) gsap.to(el, { x: lay.dx, y: lay.dy, scale: lay.scale, duration: 0.5, ease: "power3.inOut" });
    } else if (wasMcRef.current) {
      wasMcRef.current = false;
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.45, ease: "power3.inOut" });
    }
  }, [missionControl, allWindows, vp, w.uid]);
  const app = appById(w.appId);
  /* The generic About panel speaks for its target app: while it's focused
     the menu bar shows the target app's name, not "About". */
  const focusTitle = w.appId === "aboutapp" ? (appById(aboutAppId)?.title || app.title) : app.title;
  const mobile = useMedia("(max-width: 640px)");
  useEffect(() => { if (ref.current) gsap.fromTo(ref.current, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power2.out" }); }, []);
  const startDrag = (e) => {
    if (w.maximized || e.target.closest("button")) return;
    focusApp(w.uid, focusTitle);
    const sx = e.clientX - w.x, sy = e.clientY - w.y;
    const mv = (ev) => {
      let nx = ev.clientX - sx, ny = ev.clientY - sy;
      if (mobile) {
        /* Keep the title bar reachable: at least ~84px of the window
           stays on-screen horizontally, and the bar never leaves the
           lower part of the screen either. */
        nx = Math.max(-(w.w - 84), Math.min(nx, window.innerWidth - 84));
        ny = Math.max(28, Math.min(ny, window.innerHeight - 110));
      } else {
        nx = Math.max(0, nx); ny = Math.max(28, ny);
      }
      moveWindow(w.uid, nx, ny);
    };
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const startResize = (e) => {
    e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, sw = w.w, sh = w.h;
    const mv = (ev) => resizeWindow(w.uid, sw + ev.clientX - sx, sh + ev.clientY - sy);
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  if (w.minimized && !missionControl) return null;
  let style;
  if (missionControl) {
    /* Overview: the section takes its NATURAL rect (the layout math and
       the GSAP transform are computed from it) — no maximized/mobile
       clamping while thumbnailed. */
    const r = mcRect(w, vp.w, vp.h);
    style = { left: r.x, top: r.y, width: r.w, height: r.h, zIndex: w.z, ...(w.maximized ? { borderRadius: 0 } : {}) };
  } else if (w.maximized) {
    style = { left: 0, top: 28, width: "100%", height: "calc(100% - 28px)", zIndex: w.z, borderRadius: 0 };
  } else if (mobile) {
    /* Phone fit (≤640px only; desktop rendering is untouched): clamp the
       window into the viewport with small margins — width ≤ 100vw − 16,
       height leaves room for the menu bar (28) and the Dock zone (~88) —
       and pull its position on-screen so the title bar stays reachable. */
    const vw = window.innerWidth, vh = window.innerHeight;
    const availH = Math.max(220, vh - 28 - 88);
    const width = Math.min(w.w, vw - 16);
    const height = Math.min(w.h, availH);
    const x = Math.max(8, Math.min(w.x, vw - width - 8));
    const y = Math.max(32, Math.min(w.y, Math.max(32, vh - 140)));
    style = { left: x, top: y, width, height, zIndex: w.z, maxWidth: "100vw", maxHeight: "calc(100dvh - 28px - 88px)" };
  } else {
    style = { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z };
  }
  return (
    <section ref={ref} onPointerDown={() => focusApp(w.uid, focusTitle)} style={{ ...style, ...tintStyle }}
      className={clsx("absolute flex flex-col overflow-hidden shadow-2xl shadow-black/40 ring-1 ring-black/20 backdrop-blur-2xl",
        (w.appId === "aboutmac" || w.appId === "aboutapp")
          ? (dark ? "bg-[#1e1e1e] text-neutral-100" : "bg-[#ececec] text-neutral-800")
          : w.appId === "settings"
            ? (dark ? "bg-[#1e1e1e] text-neutral-100" : "bg-[#f5f5f7] text-neutral-800")
            : (dark ? "bg-neutral-900/90 text-neutral-100" : "bg-white/90 text-neutral-800"),
        !w.maximized && (w.appId === "finder" ? "rounded-[20px]" : "rounded-xl"))}>
      <header onPointerDown={startDrag} onDoubleClick={() => { if (!app.fixed) toggleMax(w.uid); }}
        className={clsx("h-10 shrink-0 flex items-center px-3 gap-2 select-none cursor-grab active:cursor-grabbing",
          (app.hideTitle || w.appId === "settings") ? "bg-transparent" : (dark ? "bg-white/5" : "bg-black/[0.04]"))}>
        <div className="flex gap-2 group">
          <button aria-label={tNow("common.close")} onClick={() => closeApp(w.uid)} className="w-3.5 h-3.5 rounded-full bg-[#ff5f57] grid place-items-center text-black/60"><X size={9} className="opacity-0 group-hover:opacity-100" /></button>
          <button aria-label={tNow("common.minimize")} onClick={() => minimizeApp(w.uid)} className="w-3.5 h-3.5 rounded-full bg-[#febc2e] grid place-items-center text-black/60"><Minus size={9} className="opacity-0 group-hover:opacity-100" /></button>
          <button aria-label={tNow("common.maximize")} onClick={() => { if (!app.fixed) toggleMax(w.uid); }} className={`w-3.5 h-3.5 rounded-full bg-[#28c840] grid place-items-center text-black/60 ${app.fixed ? "opacity-40" : ""}`}><Plus size={9} className="opacity-0 group-hover:opacity-100" /></button>
        </div>
        {app.hideTitle
          ? <div className="flex-1" />
          : (<div className="flex-1 text-center text-[13px] font-medium flex items-center justify-center gap-1.5">
              <AppIcon app={app} className="w-4 h-4" />{app.title}
            </div>)}
        <div className="w-14" />
      </header>
      <div className="flex-1 overflow-auto relative"><AppContent appId={w.appId} /></div>
      {!w.maximized && !app.fixed && <div onPointerDown={startResize} className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize" />}
      {/* Mission Control: a capture layer over the thumbnail — every
          control inside is inert, and a click selects the window (exits
          the overview and focuses it, un-minimizing if needed). */}
      {missionControl && (
        <div role="button" aria-label={tNow("win.showApp", { app: app.title })} className="absolute inset-0 z-50 cursor-pointer"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); useStore.getState().set({ missionControl: false }); focusApp(w.uid, focusTitle); }} />
      )}
    </section>
  );
}

/* ---------------- Dock ----------------
   Real macOS magnification: each icon's size is a smooth function of the
   cursor's distance to its (rest-state) centre — hovered icon peaks at
   1.45×, neighbours fall off with a smoothstep curve. Sizes are
   written straight to the DOM inside requestAnimationFrame (no React
   re-render per mousemove); slot centres are cached on pointer-enter
   while everything is at rest size, which keeps the maths stable.
   The bar itself is locked to its rest height (BASE + vertical
   padding): magnification widens the Dock sideways only — icons stay
   bottom-anchored and rise above the glass instead of pushing the bar
   taller (Rizqi's preference over stock macOS behaviour).
   On phones the base icon shrinks and the Dock scrolls horizontally. */
function Dock() {
  const t = useT();
  const { windows, openApp, trashItems } = useStore();
  const mobile = useMedia("(max-width: 640px)");
  const BASE = mobile ? 34 : 44;
  const MAX = 1.45, RANGE = mobile ? 84 : 118;
  const dockApps = APPS.filter((a) => ["finder", "safari", "mail", "photos", "music", "terminal", "notes", "calendar", "weather", "maps", "settings"].includes(a.id));
  const itemRefs = useRef([]);
  const centersRef = useRef(null);
  const rafRef = useRef(0);
  const setItemRef = (i) => (el) => { itemRefs.current[i] = el; };

  const measure = () => {
    centersRef.current = itemRefs.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  };
  const applySizes = (clientX) => {
    const centers = centersRef.current || [];
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      let scale = 1;
      if (clientX !== null && centers[i]) {
        const d = Math.min(1, Math.abs(clientX - centers[i]) / RANGE);
        const t = 1 - d;
        scale = 1 + (MAX - 1) * (t * t * (3 - 2 * t));
      }
      const px = `${Math.round(BASE * scale)}px`;
      el.style.width = px; el.style.height = px;
    });
  };
  const onMove = (e) => {
    if (e.pointerType === "touch") return; /* let touch scroll the dock */
    if (!centersRef.current) measure();
    const x = e.clientX;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => applySizes(x));
  };
  const onLeave = () => {
    cancelAnimationFrame(rafRef.current);
    centersRef.current = null;
    applySizes(null);
  };
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
  /* When the breakpoint flips, drop cached centres and reset sizes. */
  useEffect(() => { centersRef.current = null; applySizes(null); }, [mobile]); // eslint-disable-line react-hooks/exhaustive-deps

  const itemCls = "relative shrink-0 transition-[width,height] duration-100 ease-out";
  const itemStyle = { width: BASE, height: BASE };
  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[9990] flex items-end gap-1.5 px-2.5 py-2 rounded-[22px] bg-white/25 dark:bg-black/30 backdrop-blur-2xl ring-1 ring-white/30 shadow-xl max-w-[calc(100vw-12px)] overflow-x-auto sm:overflow-visible no-scrollbar"
      style={{ height: BASE + 16 }}
      onPointerMove={onMove} onPointerLeave={onLeave} onPointerCancel={onLeave}>
      <button ref={setItemRef(0)} title="Launchpad" onClick={() => useStore.getState().set({ launchpad: true, notifCenter: false, missionControl: false })}
        className={itemCls} style={itemStyle}>
        <img src="/icons/launchpad.svg" alt="Launchpad" draggable={false} className="w-full h-full drop-shadow" /></button>
      {dockApps.map((a, i) => {
        const running = windows.some((w) => w.appId === a.id);
        return (
          <button key={a.id} ref={setItemRef(i + 1)} title={a.title} onClick={() => openApp(a.id, a)}
            className={itemCls} style={itemStyle}>
            <AppIcon app={a} className="w-full h-full drop-shadow" />
            {running && <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/90" />}
          </button>
        );
      })}
      <div className="w-px self-stretch bg-white/30 mx-0.5 shrink-0" />
      <button ref={setItemRef(dockApps.length + 1)} title={t("dock.trash")} onClick={() => openApp("trash", appById("trash"))}
        className={itemCls} style={itemStyle}>
        <img src={trashItems.length ? "/icons/trash-full.svg" : "/icons/trash.svg"} alt={t("dock.trash")} draggable={false} className="w-full h-full drop-shadow" /></button>
    </div>
  );
}

/* ---------------- Widgets ----------------
   Tahoe glass widget set (top-left): analog Clock + month Calendar
   squares, a wide Weather widget, and two optional extras (Date card,
   digital Clock card) that ship hidden. Style comes from Settings →
   Appearance → "Icon & widget style" (prefs.widgetStyle): Default
   follows light/dark, Dark is always dark glass, Clear is the bright
   translucent glass from Rizqi's reference, Tinted mixes the accent in.
   Right-clicking a widget offers Remove / Edit Widgets; visibility is
   persisted in prefs.widgets. */
function AnalogClock({ now }) {
  const sec = now.second(), min = now.minute(), hr = now.hour() % 12;
  const sDeg = sec * 6, mDeg = (min + sec / 60) * 6, hDeg = (hr + min / 60) * 30;
  return (
    <svg viewBox="0 0 100 100" className="w-[124px] h-[124px]" role="img" aria-label={tNow("widget.clockAria", { time: now.format("h:mm A") })}>
      <circle cx="50" cy="50" r="48" fill="rgba(255,255,255,0.05)" stroke="currentColor" strokeOpacity="0.25" />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={50 + 37 * Math.sin(a)} y={50 - 37 * Math.cos(a) + 3.5} textAnchor="middle"
            fontSize="10.5" fontWeight={n % 3 === 0 ? 700 : 500} fill="currentColor" opacity={n % 3 === 0 ? 1 : 0.8}>{n}</text>
        );
      })}
      <g transform={`rotate(${hDeg} 50 50)`}><line x1="50" y1="54" x2="50" y2="27" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /></g>
      <g transform={`rotate(${mDeg} 50 50)`}><line x1="50" y1="54" x2="50" y2="17" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" /></g>
      <g transform={`rotate(${sDeg} 50 50)`}><line x1="50" y1="57" x2="50" y2="14" stroke="#FF9500" strokeWidth="1.3" strokeLinecap="round" /></g>
      <circle cx="50" cy="50" r="2.6" fill="currentColor" />
      <circle cx="50" cy="50" r="1.2" fill="#FF9500" />
    </svg>
  );
}

function CalendarWidget({ now, onGlass }) {
  const firstDow = now.startOf("month").day();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: now.daysInMonth() }, (_, i) => i + 1)];
  return (
    <div className="w-full h-full flex flex-col p-[10px]">
      <div className="text-[11px] font-bold uppercase tracking-[0.08em] leading-[15px]">{now.format("MMMM")}</div>
      <div className="grid grid-cols-7 mt-[3px] text-center">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="text-[8.5px] font-semibold opacity-50 h-[13px]">{now.day(i).format("dd")[0]}</div>)}
      </div>
      <div className="grid grid-cols-7 text-center flex-1 items-center">
        {cells.map((d, i) => (
          <div key={i} className="flex items-center justify-center h-4">
            {d && (d === now.date()
              ? <span className={`w-4 h-4 rounded-full grid place-items-center text-[9.5px] font-bold ${onGlass ? "bg-white text-neutral-900" : "text-white"}`}
                  style={onGlass ? undefined : { background: "var(--accent)" }}>{d}</span>
              : <span className="text-[9.5px] opacity-90">{d}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

const WIDGET_DEFS = [
  { id: "clock", nameKey: "widget.def.clock" },
  { id: "calendar", nameKey: "widget.def.calendar" },
  { id: "weather", nameKey: "widget.def.weather" },
  { id: "date", nameKey: "widget.def.date" },
  { id: "clockDigital", nameKey: "widget.def.clockDigital" },
];

function WeatherWidget({ glass, glassStyle, onCtx }) {
  const t = useT();
  /* Live Ngoro weather — shared hook (also drives the Weather app). */
  const wx = useNgoroWeather();
  const info = wmoInfo(wx.code);
  const MainIcon = info.Icon;
  return (
    <div onContextMenu={onCtx} className={`${glass} w-[312px] p-4`} style={glassStyle}>
      <div className="flex justify-between items-start">
        <div>
          <div className="font-medium text-[15px] leading-tight">Ngoro, Jombang</div>
          <div className="text-[38px] font-light leading-[1.05]">{wx.temp}°</div>
        </div>
        <div className="text-right">
          <MainIcon size={20} className="ml-auto" />
          <div className="text-xs mt-1">{t(info.labelKey)}</div>
          <div className="text-xs opacity-80">H:{wx.hi}° L:{wx.lo}°</div>
        </div>
      </div>
      <div className="h-px bg-current opacity-15 my-2.5" />
      <div className="flex justify-between">
        {wx.hourly.map(([t, temp, code]) => {
          const hr = t === "Now" ? null : Number(t.slice(0, 2));
          const label = hr === null ? tNow("common.now") : `${hr % 12 === 0 ? 12 : hr % 12} ${hr >= 12 ? "PM" : "AM"}`;
          const HIcon = wmoInfo(code).Icon;
          return (
            <div key={t} className="flex flex-col items-center">
              <span className="text-[10px] opacity-75">{label}</span>
              <HIcon size={14} className="my-1" />
              <span className="text-xs font-medium">{temp}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Widgets() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const dark = useStore((s) => s.dark);
  const setPref = useStore((s) => s.setPref);
  const [now, setNow] = useState(() => dayjs());
  const [menu, setMenu] = useState(null); // {x, y, id}
  const [editOpen, setEditOpen] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);

  const vis = prefs.widgets || {};
  const setVis = (id, v) => setPref({ widgets: { ...vis, [id]: v } });
  const onGlass = prefs.widgetStyle !== "default" || dark;
  const glassCls = {
    default: dark ? "bg-black/40 text-white ring-white/15" : "bg-white/70 text-neutral-800 ring-black/[0.06]",
    dark: "bg-black/45 text-white ring-white/15",
    clear: "bg-white/10 text-white ring-white/25 backdrop-saturate-[1.8]",
    tinted: "text-white ring-white/20",
  }[prefs.widgetStyle] || "";
  const glassStyle = prefs.widgetStyle === "tinted"
    ? { background: "color-mix(in srgb, var(--accent) 30%, rgba(255,255,255,0.06))" } : undefined;
  const glass = `rounded-[26px] backdrop-blur-2xl shadow-lg ring-1 ${glassCls}`;
  const onCtx = (id) => (e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY, id }); };

  return (
    <div className="absolute left-4 top-12 z-0 hidden sm:flex flex-col gap-3 select-none">
      {(vis.clock || vis.calendar) && (
        <div className="flex gap-3">
          {vis.clock && (
            <div onContextMenu={onCtx("clock")} className={`${glass} w-[150px] h-[150px] grid place-items-center`} style={glassStyle}>
              <AnalogClock now={now} />
            </div>
          )}
          {vis.calendar && (
            <div onContextMenu={onCtx("calendar")} className={`${glass} w-[150px] h-[150px]`} style={glassStyle}>
              <CalendarWidget now={now} onGlass={onGlass} />
            </div>
          )}
        </div>
      )}

      {vis.weather && <WeatherWidget glass={glass} glassStyle={glassStyle} onCtx={onCtx("weather")} />}

      {vis.date && (
        <div onContextMenu={onCtx("date")} className={`${glass} w-[312px] p-4`} style={glassStyle}>
          <div className={`text-xs font-semibold uppercase ${onGlass ? "text-white/85" : "text-rose-500"}`}>{now.format("dddd")}</div>
          <div className="text-4xl font-light">{now.format("D")}</div>
          <div className="text-sm opacity-70">{now.format("MMMM YYYY")} · {t("widget.noEvents")}</div>
        </div>
      )}

      {vis.clockDigital && (
        <div onContextMenu={onCtx("clockDigital")} className={`${glass} w-[312px] p-4`} style={glassStyle}>
          <div className="text-3xl font-light tabular-nums">{now.format("HH:mm")}<span className="text-lg opacity-60">:{now.format("ss")}</span></div>
          <div className="text-xs opacity-70 flex items-center gap-1 mt-0.5"><CalendarDays size={12} /> Ngoro · WIB (UTC+7)</div>
        </div>
      )}

      {/* Widget context menu (macOS style, same chrome as the menu-bar
          dropdowns): Remove Widget / Edit Widgets... */}
      {menu && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu(null); }} />
          <div className="fixed z-[9999] w-52 rounded-xl bg-white/85 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-1.5 text-sm text-neutral-800 dark:text-white"
            style={{ left: Math.min(menu.x, window.innerWidth - 220), top: Math.min(menu.y, window.innerHeight - 110) }}>
            <button onClick={() => { setVis(menu.id, false); setMenu(null); }}
              className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("widget.remove")}</button>
            <button onClick={() => { setEditOpen(true); setMenu(null); }}
              className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("widget.edit")}</button>
          </div>
        </>
      )}

      {/* Edit Widgets panel: every widget (including removed ones) with a
          switch, so anything can be brought back. */}
      {editOpen && (
        <div className="fixed inset-0 z-[9997] bg-black/25 backdrop-blur-[2px] grid place-items-center" onClick={() => setEditOpen(false)}>
          <div className="w-[300px] rounded-2xl bg-white/90 dark:bg-neutral-900/95 backdrop-blur-2xl shadow-2xl p-4 text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
            <div className="font-semibold text-[15px]">{t("widget.editTitle")}</div>
            <p className="text-xs opacity-60 mt-0.5 mb-2">{t("widget.editSub")}</p>
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {WIDGET_DEFS.map((wd) => (
                <div key={wd.id} className="flex items-center py-2.5">
                  <span className="flex-1 text-sm">{t(wd.nameKey)}</span>
                  <Toggle on={!!vis[wd.id]} onClick={() => setVis(wd.id, !vis[wd.id])} />
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-3">
              <button onClick={() => setEditOpen(false)} className="px-3.5 py-1.5 text-sm rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15">{t("common.done")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Overlays ---------------- */
/* Mission Control's Launchpad tile icon — drawn, not an app icon: a mini
   desktop with window rectangles, echoing Apple's own glyph. */
function MissionControlIcon({ className = "" }) {
  return (
    <span className={`relative block overflow-hidden rounded-[16px] bg-gradient-to-b from-[#6ea8e4] via-[#a9c9ee] to-[#ead9ef] ring-1 ring-black/10 ${className}`} aria-hidden="true">
      <span className="absolute left-[8%] top-[11%] w-[52%] h-[45%] rounded-[3px] bg-white/95 shadow-sm" />
      <span className="absolute right-[8%] top-[24%] w-[43%] h-[38%] rounded-[3px] bg-white/75 shadow-sm" />
      <span className="absolute left-[24%] bottom-[10%] w-[48%] h-[36%] rounded-[3px] bg-white/90 shadow-sm" />
    </span>
  );
}

function Launchpad() {
  const t = useT();
  const { set, openApp } = useStore();
  const [q, setQ] = useState("");
  const list = APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id) && a.title.toLowerCase().includes(q.toLowerCase()));
  /* Apps "installed" from the App Store get Launchpad tiles too (after
     the built-ins). They are NOT in APPS — clicking one opens the App
     Store on that app's product page via a one-shot request. */
  const storeInstalled = useStore((s) => s.storeState.installed);
  const storeTiles = storeInstalled.map((id) => storeAppById(id))
    .filter((a) => a && a.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="absolute inset-0 z-[9995] bg-black/30 backdrop-blur-2xl flex flex-col items-center pt-16" onClick={() => set({ launchpad: false })}>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onClick={(e) => e.stopPropagation()} placeholder={t("common.search")}
        className="w-64 text-center bg-white/20 text-white placeholder-white/60 rounded-lg py-1.5 outline-none ring-1 ring-white/30 mb-10" />
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-8 gap-y-7 px-8" onClick={(e) => e.stopPropagation()}>
        {/* Mission Control is an ACTION tile, not an app: it fires the
            overview overlay and never enters APPS, the Dock, the window
            system, APP_INFO or persisted state. */}
        {"mission control".includes(q.toLowerCase()) && (
          <button onClick={() => set(MC_OPEN)} className="flex flex-col items-center gap-1.5 w-16">
            <MissionControlIcon className="w-14 h-14 drop-shadow-lg" />
            <span className="text-white text-xs drop-shadow text-center leading-tight">{t("mc.title")}</span>
          </button>
        )}
        {list.map((a) => (
          <button key={a.id} onClick={() => openApp(a.id, a)} className="flex flex-col items-center gap-1.5 w-16">
            <AppIcon app={a} className="w-14 h-14 drop-shadow-lg" />
            <span className="text-white text-xs drop-shadow">{a.title}</span>
          </button>
        ))}
        {storeTiles.map((a) => (
          <button key={`store-${a.id}`}
            onClick={() => { set({ appStoreRequest: { id: a.id, nonce: Date.now() } }); openApp("appstore", appById("appstore")); }}
            className="flex flex-col items-center gap-1.5 w-16">
            <img src={a.icon} alt="" draggable={false}
              className="w-14 h-14 rounded-[13px] object-cover drop-shadow-lg ring-1 ring-white/25 select-none" />
            <span className="text-white text-xs drop-shadow text-center leading-tight">{a.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
/* ---- Spotlight deep search ------------------------------------------
   Spotlight searches the portfolio's REAL data, not just apps: the live
   virtual FS (both volumes), the Photos library and the persisted Notes,
   indexed from store state at query time — a folder created in Finder a
   second ago is findable immediately. Results are grouped macOS-style
   (Top Hit, then categories, ≤5 per category) and every row DOES the
   right thing via the one-shot request fields (finderRequest /
   photosRequest / notesRequest) the target apps consume. */
/* Score a candidate name against the query: exact 3, prefix 2, substring 1. */
const spotScore = (name, ql) => {
  if (!ql) return 0;
  const n = (name || "").toLowerCase();
  if (n === ql) return 3;
  if (n.startsWith(ql)) return 2;
  if (n.includes(ql)) return 1;
  return 0;
};
/* Flatten a virtual-FS tree into searchable entries (folders + files).
   Skips the Macintosh HD Library/System subtrees (system internals
   Spotlight wouldn't surface) and the .app bundles (already covered by
   the Applications group). The Trash lives outside the trees (its own
   store slice), so it is never indexed. */
function spotFiles(rootNode, root) {
  const out = [];
  const rec = (node, path) => {
    (node.kids || []).forEach((k) => {
      if (root === "fs" && path.length === 0 && (k.n === "Library" || k.n === "System")) return;
      const p = [...path, k.n];
      if (k.kind !== "Application") out.push({ node: k, path: p, root });
      if (k.t === "dir") rec(k, p);
    });
  };
  rec(rootNode, []);
  return out;
}

function Spotlight() {
  const t = useT();
  const lang = useLang();
  const { set, openApp } = useStore();
  const fsRoot = useStore((s) => s.fsRoot);
  const icloudRoot = useStore((s) => s.icloudRoot);
  const notes = useStore((s) => s.notes);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const panelRef = useRef(null);
  const ql = q.trim().toLowerCase();

  const { groups, rows } = useMemo(() => {
    const mkApp = (a) => ({
      key: `app-${a.id}`, title: a.title, sub: tNow("spot.applicationSub"),
      icon: <AppIcon app={a} className="w-7 h-7 shrink-0" />,
      open: () => openApp(a.id, a),
    });
    const mkProj = (p) => ({
      key: `proj-${p.id}`, title: p.name, sub: tNow("spot.projectSub"),
      icon: <span className={clsx("w-7 h-7 rounded-md bg-gradient-to-br grid place-items-center text-white text-xs font-bold shrink-0", p.color)}>{p.name[0]}</span>,
      open: () => openApp("safari", appById("safari")),
    });
    const mkFile = ({ node, path, root }) => {
      const parent = path.slice(0, -1);
      const loc = parent.length ? parent[parent.length - 1] : root === "icloud" ? tNow("common.icloudDrive") : tNow("common.macintoshHD");
      return {
        key: `file-${root}-${path.join("/")}`, title: node.n, sub: loc,
        icon: fileIcon(node, "w-7 h-7 shrink-0"),
        open: () => {
          if (node.t === "dir") set({ finderRequest: { root, path, nonce: Date.now() } });
          else set({ finderRequest: { root, path: parent, select: node.n, nonce: Date.now() } });
          openApp("finder", appById("finder"));
        },
      };
    };
    const mkPhoto = (p) => ({
      key: `photo-${p.id}`, title: p.name, sub: p.album,
      icon: p.src
        ? <img src={p.src} alt="" draggable={false} className="w-7 h-7 rounded-md object-cover shrink-0" />
        : <span className="w-7 h-7 rounded-md shrink-0 shadow-inner" style={{ background: p.css }} />,
      open: () => { set({ photosRequest: { id: p.id, nonce: Date.now() } }); openApp("photos", appById("photos")); },
    });
    const mkNote = (n, title) => ({
      key: `note-${n.id}`, title, sub: n.folder,
      icon: <span className="w-7 h-7 rounded-md bg-gradient-to-b from-yellow-300 to-amber-400 grid place-items-center shrink-0"><StickyNote size={15} className="text-white" /></span>,
      open: () => { set({ notesRequest: { id: n.id, nonce: Date.now() } }); openApp("notes", appById("notes")); },
    });

    if (!ql) {
      /* Empty query: exactly the old behaviour — every app + project,
         ungrouped, no Top Hit. */
      const all = [
        ...APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id)).map(mkApp),
        ...PROJECTS.map(mkProj),
      ];
      return { groups: [{ label: null, rows: all }], rows: all };
    }

    const byScore = (x, y) => y.sc - x.sc || x.name.localeCompare(y.name);
    const apps = APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id))
      .map((a) => ({ name: a.title, sc: spotScore(a.title, ql), row: mkApp(a) })).filter((x) => x.sc > 0).sort(byScore);
    const projs = PROJECTS
      .map((p) => ({ name: p.name, sc: spotScore(p.name, ql), row: mkProj(p) })).filter((x) => x.sc > 0).sort(byScore);
    const files = [...spotFiles(fsRoot, "fs"), ...spotFiles(icloudRoot, "icloud")]
      .map((e) => ({ name: e.node.n, sc: spotScore(e.node.n, ql), row: mkFile(e) })).filter((x) => x.sc > 0).sort(byScore);
    const photos = PHOTO_ITEMS
      .map((p) => ({
        name: p.name, row: mkPhoto(p),
        sc: Math.max(spotScore(p.file, ql), spotScore(p.name, ql), p.album.toLowerCase().includes(ql) ? 1 : 0),
      })).filter((x) => x.sc > 0).sort(byScore);
    const noteTitle = (n) => (n.body || "").split("\n")[0] || tNow("spot.newNote");
    /* Title matches rank above body-only matches (0.5). */
    const noteRows = notes
      .map((n) => {
        const t = noteTitle(n);
        const ts = spotScore(t, ql);
        return { name: t, row: mkNote(n, t), sc: ts > 0 ? ts : (n.body || "").toLowerCase().includes(ql) ? 0.5 : 0 };
      }).filter((x) => x.sc > 0).sort(byScore);

    const cats = [
      { label: tNow("common.applications"), items: apps },
      { label: tNow("spot.projects"), items: projs },
      { label: tNow("spot.files"), items: files },
      { label: tNow("spot.photos"), items: photos },
      { label: tNow("spot.notes"), items: noteRows },
    ];
    /* Top Hit: the highest score anywhere; ties go to the earliest
       category, so apps keep priority on exact name matches. The Top
       Hit is not repeated in its own category below. */
    let top = null;
    for (const c of cats) if (c.items.length && (!top || c.items[0].sc > top.sc)) top = { sc: c.items[0].sc, row: c.items[0].row, cat: c };
    const out = [];
    if (top) {
      top.cat.items = top.cat.items.filter((x) => x.row !== top.row);
      out.push({ label: tNow("spot.topHit"), rows: [top.row] });
    }
    for (const c of cats) {
      const rs = c.items.slice(0, 5).map((x) => x.row);
      if (rs.length) out.push({ label: c.label, rows: rs });
    }
    return { groups: out, rows: out.flatMap((g) => g.rows) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ql, fsRoot, icloudRoot, notes, lang]);

  const act = Math.min(active, Math.max(0, rows.length - 1));
  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => {
    panelRef.current?.querySelector(`[data-srow="${act}"]`)?.scrollIntoView({ block: "nearest" });
  }, [act]);

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { rows[act]?.open(); }
  };

  return (
    <div className="absolute inset-0 z-[9996]" onClick={() => set({ spotlight: false })}>
      <div ref={panelRef} className="mx-auto mt-32 w-[min(560px,90vw)] rounded-2xl overflow-hidden bg-white/85 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10 dark:border-white/10">
          <Search className="opacity-50" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("spot.placeholder")}
            className="flex-1 bg-transparent outline-none text-lg" onKeyDown={onKey} /></div>
        <div className="max-h-72 overflow-auto p-2">
          {rows.length === 0 && <div className="p-4 text-sm opacity-60">{t("spot.noResults", { q })}</div>}
          {groups.map((g) => (
            <div key={g.label || "all"}>
              {g.label && <div className="px-3 pt-2 pb-1 text-[11px] font-semibold opacity-50">{g.label}</div>}
              {g.rows.map((r) => {
                const i = rows.indexOf(r);
                return (
                  <button key={r.key} data-srow={i} onMouseEnter={() => setActive(i)} onClick={() => r.open()}
                    className={clsx("flex items-center gap-3 w-full px-3 py-2 rounded-lg text-left", i === act && "bg-[var(--accent)] text-white")}>
                    {r.icon}<span className="truncate">{r.title}</span>
                    <span className={clsx("ml-auto pl-3 text-xs shrink-0", i === act ? "opacity-80" : "opacity-60")}>{r.sub}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
/* Control Center — macOS Tahoe floating tiles, geometry taken LITERALLY
   from Rizqi's dimension blueprint: total width 236 (113 + 9.2 + 113),
   every gap 9.2px. Wi-Fi / Focus / Dark Mode / Voice Memo capsules are
   113×52 (rounded-full); ALL round toggles (Bluetooth, AirDrop, Stage
   Manager, Mirroring, utility row) are 52 Ø; Now Playing is exactly
   113×113 with 40×40 artwork; Display / Sound are full-width 236×52
   capsules holding a single slider row (track ≈181×6, thumb 28×18);
   Edit Controls last, small and centered. */
function ControlCenter() {
  const t = useT();
  const lang = useLang();
  const s = useStore();
  const [volume, setVolume] = useState(60);
  const [mirroring, setMirroring] = useState(false);
  const [flash, setFlash] = useState(false);
  const track = TRACKS[s.npIndex % TRACKS.length];
  const trackSecs = (Number(track.dur.split(":")[0]) * 60 + Number(track.dur.split(":")[1])) || 1;
  const openAndClose = (id) => { s.openApp(id, appById(id)); s.set({ controlCenter: false }); };
  const screenshot = () => { setFlash(true); setTimeout(() => setFlash(false), 320); };

  /* Tahoe: there is NO outer panel — every tile floats on the desktop,
     frosted individually (translucent fill + blur + soft shadow). */
  const tile = "rounded-[22px] backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10";
  /* Capsule variant: radius = half the height, like the Wi-Fi / Focus /
     Dark Mode / Voice Memo pills in the reference. */
  const capsule = "rounded-full backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10";
  /* Big round toggle like the Bluetooth / AirDrop circles in Tahoe:
     filled solid system blue (#0A84FF) with a white glyph when on —
     like real macOS/iOS Control Center — translucent gray when off.
     Fixed 52×52 — the same diameter as every other round toggle. */
  const BigCircle = ({ on, onClick, icon: I, label }) => (
    <button onClick={onClick} aria-label={label} title={label}
      className={clsx("w-[52px] h-[52px] shrink-0 rounded-full grid place-items-center shadow-lg ring-1 transition-colors",
        on ? "bg-[#0A84FF] ring-white/40 text-white" : "bg-neutral-400/30 dark:bg-white/[0.07] ring-white/30 text-neutral-500 dark:text-neutral-400")}>
      <I size={20} strokeWidth={1.8} />
    </button>
  );
  /* Small circle with a white glyph (Stage Manager / Mirroring row and
     the bottom utility row): solid #0A84FF when on, translucent gray
     otherwise. Diameter = the Focus pill height. */
  const SmallCircle = ({ on, onClick, icon: I, label }) => (
    <button onClick={onClick} aria-label={label} title={label}
      className={clsx("w-[52px] h-[52px] shrink-0 rounded-full grid place-items-center shadow-lg ring-1 backdrop-blur-2xl transition-colors",
        on ? "bg-[#0A84FF] ring-white/40 text-white" : "bg-neutral-500/35 ring-white/30 text-white hover:bg-neutral-500/45")}>
      <I size={18} strokeWidth={1.8} />
    </button>
  );

  return (
    <div className="absolute right-2 top-9 z-[9997] w-[236px] flex flex-col gap-[9.2px] text-neutral-900 dark:text-white" onClick={stop}>
      {flash && <div className="fixed inset-0 z-[10000] bg-white pointer-events-none" />}

      {/* Rows 1–2 (blueprint): left column 113 wide — Wi-Fi capsule
          113×52, then the two 52px circles (52 + 9.2 + 52 ≈ 113);
          Now Playing exactly 113×113 beside it */}
      <div className="flex gap-[9.2px]">
        <div className="w-[113px] shrink-0 flex flex-col gap-[9.2px]">
          <button onClick={() => s.set({ wifi: !s.wifi })}
            className={clsx(capsule, "w-full h-[52px] flex items-center gap-[6px] pl-[5px] pr-1.5 text-left transition-opacity", !s.wifi && "opacity-60")}>
            <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center shrink-0 shadow-sm", s.wifi ? "bg-[#0A84FF] text-white" : "bg-neutral-300 text-neutral-500")}>
              {s.wifi ? <Wifi size={16} /> : <WifiOff size={16} />}
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold leading-[1.1] truncate">Wi-Fi</span>
              <span className="block text-[8.5px] opacity-60 leading-[1.15] truncate">{s.wifi ? s.wifiNetwork : t("cc.off")}</span>
            </span>
          </button>
          <div className="flex justify-between">
            <BigCircle on={s.bluetooth} onClick={() => s.set({ bluetooth: !s.bluetooth })} icon={Bluetooth} label={t("cc.bluetooth")} />
            <BigCircle on={s.airdrop} onClick={() => s.set({ airdrop: !s.airdrop })} icon={Radio} label={t("cc.airdrop")} />
          </div>
        </div>

        {/* Now Playing: exactly 113×113 — 40×40 artwork on top,
            title/artist, transport controls pinned to the bottom */}
        <div className={clsx(tile, "rounded-[24px] w-[113px] h-[113px] shrink-0 min-w-0 py-2.5 pl-2.5 pr-1 flex flex-col")}>
          <TrackArt index={s.npIndex % TRACKS.length} className="w-10 h-10 rounded-[10px] shrink-0 shadow-sm" />
          <div className="mt-1.5 text-[10.5px] font-semibold leading-tight truncate">{track.title}</div>
          <div className="text-[9px] opacity-60 leading-tight truncate">{track.artist}</div>
          {/* Progress of the shared playback position (same npElapsed the
              Music app's seek bar shows) — inside the same 113×113 tile. */}
          <div className="mt-auto mb-1.5 h-1 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden" role="progressbar" aria-label={t("cc.playbackProgress")} aria-valuemin={0} aria-valuemax={trackSecs} aria-valuenow={Math.round(s.npElapsed)}>
            <div className="h-full rounded-full bg-neutral-700 dark:bg-white/85" style={{ width: `${Math.min(100, (s.npElapsed / trackSecs) * 100)}%` }} />
          </div>
          <div className="flex items-center justify-between px-0.5">
            <button aria-label={t("cc.prevTrack")} onClick={() => s.npStep(-1)} className="hover:opacity-60"><SkipBack size={14} fill="currentColor" /></button>
            <button aria-label={s.npPlaying ? t("cc.pause") : t("cc.play")} onClick={() => s.npToggle()} className="hover:opacity-60">
              {s.npPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            </button>
            <button aria-label={t("cc.nextTrack")} onClick={() => s.npStep(1)} className="hover:opacity-60"><SkipForward size={14} fill="currentColor" /></button>
          </div>
        </div>
      </div>

      {/* Row 3 (blueprint): Focus capsule 113×52; beside it a 113×52
          group holding the two 52px Stage Manager / Mirroring circles */}
      <div className="flex gap-[9.2px]">
        <button onClick={() => s.set({ focus: !s.focus })} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[7px] pl-[5px] pr-2 text-left")}>
          <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center text-white shrink-0", s.focus ? "bg-[#5E5CE6]" : "bg-neutral-400/80")}><Moon size={15} /></span>
          <span className="text-[11px] font-semibold truncate">{t("cc.focus")}</span>
        </button>
        <div className="w-[113px] shrink-0 flex justify-between">
          {/* Language switch (Rizqi's choice, 2026-12-02): the circle
              immediately right of Focus — formerly the cosmetic Stage
              Manager toggle — now flips the persisted UI language
              en ↔ id, live everywhere. Lit blue while Indonesian is
              active, gray in English. Same 52px geometry as before. */}
          <SmallCircle on={lang === "id"} onClick={() => s.setPref({ lang: lang === "id" ? "en" : "id" })} icon={Globe} label={t("cc.language")} />
          <SmallCircle on={mirroring} onClick={() => setMirroring(!mirroring)} icon={Airplay} label={t("cc.screenMirroring")} />
        </div>
      </div>

      {/* Row 4 (blueprint): Display — full-width 236×52 capsule, one
          row only: small sun, slider (track ≈181×6), big sun */}
      <div className={clsx(capsule, "w-full h-[52px] px-2.5 flex items-center gap-0.5")}>
        <Sun size={13} className="opacity-50 shrink-0" />
        <input type="range" min="40" max="100" value={s.brightness} onChange={(e) => s.set({ brightness: Number(e.target.value) })} className="cc-slider flex-1 min-w-0" aria-label={t("cc.brightness")} />
        <Sun size={18} className="opacity-70 shrink-0" />
      </div>

      {/* Row 5 (blueprint): Sound — full-width 236×52 capsule, one
          row only: low volume, slider, high volume */}
      <div className={clsx(capsule, "w-full h-[52px] px-2.5 flex items-center gap-0.5")}>
        <Volume1 size={14} className="opacity-60 shrink-0" />
        <input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="cc-slider flex-1 min-w-0" aria-label={t("cc.volume")} />
        <Volume2 size={17} className="opacity-70 shrink-0" />
      </div>

      {/* Row 6 (blueprint): Dark Mode + Voice Memo capsules, 113×52 each */}
      <div className="flex gap-[9.2px]">
        <button onClick={() => s.setPref({ appearanceMode: s.dark ? "light" : "dark" })} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[7px] pl-[5px] pr-2 text-left")}>
          <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center text-white shrink-0", s.dark ? "bg-neutral-900 ring-1 ring-white/30" : "bg-neutral-400/70")}><Contrast size={15} /></span>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold leading-[1.1] truncate">{t("cc.darkMode")}</span>
            <span className="block text-[9px] opacity-60 leading-[1.1]">{s.dark ? t("cc.on") : t("cc.off")}</span>
          </span>
        </button>
        <button onClick={() => openAndClose("music")} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[4px] pl-[5px] pr-1 text-left")}>
          <span className="w-[30px] h-[30px] rounded-full grid place-items-center bg-neutral-400/70 text-white shrink-0"><AudioWaveform size={14} /></span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold leading-[1.1] tracking-[-0.01em] truncate">{t("cc.voiceMemo")}</span>
          </span>
        </button>
      </div>

      {/* Row 7: four utility circles spread across the full width */}
      <div className="flex items-center justify-between">
        <SmallCircle onClick={() => openAndClose("clock")} icon={Timer} label={t("cc.timer")} />
        <SmallCircle onClick={() => openAndClose("calculator")} icon={Calculator} label={t("cc.calculator")} />
        <SmallCircle onClick={screenshot} icon={Camera} label={t("cc.screenshot")} />
      </div>

      {/* Edit Controls: small centered pill */}
      <div className="flex justify-center">
        <span className="h-[26px] px-3 rounded-full backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10 flex items-center text-[10px] select-none">{t("cc.editControls")}</span>
      </div>
    </div>
  );
}

/* ---------------- Notification Center ----------------
   Opens from the menu-bar clock, like a real Mac: a frosted Tahoe panel
   floating off the right edge (same glass language as the Control Center
   tiles / Photos sidebar card), widgets on top, then notifications
   grouped by app. Notification content is derived from data the
   portfolio already has — the persisted Calendar events, the Mail seed
   inbox, the Messages seed threads, and Rizqi's real Photos albums — so
   it always agrees with what the apps themselves show. Clicking a card
   opens its app; Clear (hover, per group) dismisses the group for the
   session only (store.ncCleared, never persisted). */
/* "15:00" → "3:00 PM" (calendar events store HH:mm strings). */
function fmtTime12(t) {
  if (!t) return "";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return String(t);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
/* Relative day label for a YYYY-MM-DD date, macOS-NC style. */
function mailWhen(iso) {
  const d = dayjs().startOf("day").diff(dayjs(iso).startOf("day"), "day");
  if (d <= 0) return tNow("common.today");
  if (d === 1) return tNow("nc.daysAgo1");
  if (d < 7) return tNow("nc.daysAgo", { d });
  return dayjs(iso).format("MMM D");
}

function NotificationCenter() {
  const t = useT();
  const s = useStore();
  const ref = useRef(null);
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current, { x: 56, opacity: 0 }, { x: 0, opacity: 1, duration: 0.32, ease: "power3.out" });
  }, []);
  const openFromNotif = (id) => { s.openApp(id, appById(id)); s.set({ notifCenter: false }); };
  const clearGroup = (appId) => s.set({ ncCleared: [...s.ncCleared, appId] });

  /* ---- Groups, built from the portfolio's real data ---- */
  const groups = [];
  /* Calendar: today's events, else the next upcoming one. */
  const todayKey = now.format("YYYY-MM-DD");
  const todays = s.calendarEvents[todayKey] || [];
  const calItems = [];
  if (todays.length) {
    todays.forEach((ev) => calItems.push({ title: ev.title, body: t("nc.todayAt", { cal: ev.cal, time: fmtTime12(ev.time) }), when: fmtTime12(ev.time) }));
  } else {
    const nextKey = Object.keys(s.calendarEvents).filter((k) => k > todayKey && (s.calendarEvents[k] || []).length).sort()[0];
    if (nextKey) {
      const ev = s.calendarEvents[nextKey][0];
      const when = dayjs(nextKey).diff(dayjs(todayKey), "day") === 1 ? t("common.tomorrow") : dayjs(nextKey).format("ddd");
      calItems.push({ title: ev.title, body: t("nc.dayAt", { cal: ev.cal, when, time: fmtTime12(ev.time) }), when });
    }
  }
  if (calItems.length) groups.push({ appId: "calendar", items: calItems });
  /* Mail: the top two inbox messages from the Mail app's seed data. */
  const mailItems = INITIAL_MAIL.inbox.slice(0, 2).map((m) => ({
    title: m.subject,
    body: (m.body.split("\n").find((l) => l.trim()) || m.from),
    when: mailWhen(m.date),
  }));
  if (mailItems.length) groups.push({ appId: "mail", items: mailItems });
  /* Messages: the latest snippet of the two most recent seed threads. */
  const msgItems = INITIAL_CONVS.slice(0, 2).map((c, i) => ({
    title: c.name,
    body: c.msgs[c.msgs.length - 1]?.t || "",
    when: t("nc.hoursAgo", { h: i === 0 ? 1 : 3 }),
  })).filter((n) => n.body);
  if (msgItems.length) groups.push({ appId: "messages", items: msgItems });
  /* Photos: a "Memories" card from Rizqi's biggest real-photo album. */
  const albumCounts = {};
  PHOTO_ITEMS.forEach((p) => { if (p.src) albumCounts[p.album] = (albumCounts[p.album] || 0) + 1; });
  const topAlbum = Object.entries(albumCounts).sort((a, b) => b[1] - a[1])[0];
  if (topAlbum) groups.push({ appId: "photos", items: [{ title: t("nc.memories"), body: t("nc.photosBody", { album: topAlbum[0], count: topAlbum[1] }), when: t("nc.hoursAgo", { h: 2 }) }] });

  /* Settings → Notifications (persisted prefs.notifAllow) gates whole
     groups on top of the session-only Clear (ncCleared): an app whose
     "Allow notifications" switch is off never appears here. */
  const notifAllow = s.prefs.notifAllow || {};
  const visible = groups.filter((g) => notifAllow[g.appId] !== false && !s.ncCleared.includes(g.appId));
  const tile = "rounded-[22px] bg-white/55 dark:bg-white/[0.08] ring-1 ring-black/[0.04] dark:ring-white/[0.06] shadow backdrop-blur-2xl";

  return (
    <div ref={ref} onClick={stop}
      className="absolute right-2 top-9 z-[9996] w-[min(344px,calc(100vw-16px))] max-h-[calc(100vh-48px)] overflow-y-auto no-scrollbar rounded-[26px] bg-white/60 dark:bg-neutral-900/60 backdrop-blur-2xl ring-1 ring-black/[0.06] dark:ring-white/10 shadow-2xl p-3 text-neutral-800 dark:text-white">
      {/* Widgets — the desktop widget components in compact form; the
          weather tile reads the shared useNgoroWeather() hook via
          WeatherWidget, so it agrees with the desktop + Weather app. */}
      <div className="flex gap-2.5">
        <div className={`${tile} flex-1 h-[150px] grid place-items-center overflow-hidden`}>
          <AnalogClock now={now} />
        </div>
        <div className={`${tile} flex-1 h-[150px] overflow-hidden`}>
          <CalendarWidget now={now} onGlass={s.dark} />
        </div>
      </div>
      <div className="mt-2.5">
        <WeatherWidget glass={tile} onCtx={(e) => e.preventDefault()} />
      </div>

      {/* Notifications, grouped by app */}
      {visible.length > 0 && <div className="mt-4 mb-1 px-1 text-[15px] font-semibold">{t("nc.title")}</div>}
      {visible.map((g) => {
        const app = appById(g.appId);
        return (
          <div key={g.appId} className="group/g relative mt-2">
            {/* Hover Clear — dismisses the whole group for the session */}
            <button onClick={() => clearGroup(g.appId)} aria-label={t("nc.clearAria", { app: app.title })}
              className="absolute -top-1.5 right-1 z-10 flex items-center gap-1 rounded-full bg-neutral-700/70 dark:bg-white/25 text-white text-[11px] font-medium pl-2 pr-2.5 py-[3px] backdrop-blur-md opacity-0 group-hover/g:opacity-100 transition-opacity">
              <X size={11} /> {t("nc.clear")}
            </button>
            <div className="space-y-2">
              {g.items.map((n, i) => (
                <button key={i} onClick={() => openFromNotif(g.appId)}
                  className="block w-full text-left rounded-[20px] bg-white/55 dark:bg-white/[0.08] ring-1 ring-black/[0.04] dark:ring-white/[0.06] shadow px-3 py-2.5 backdrop-blur-2xl hover:bg-white/75 dark:hover:bg-white/[0.13] transition-colors">
                  <div className="flex items-center gap-1.5">
                    <AppIcon app={app} className="w-4 h-4 shrink-0" />
                    <span className="flex-1 text-[11px] font-medium uppercase tracking-wide opacity-55">{app.title}</span>
                    <span className="text-[11px] opacity-50 shrink-0">{n.when}</span>
                  </div>
                  <div className="text-[13px] font-semibold leading-snug mt-1 truncate">{n.title}</div>
                  <div className="text-[12.5px] leading-snug opacity-80 line-clamp-2">{n.body}</div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {visible.length === 0 && <div className="py-8 text-center text-[13px] opacity-50">{t("nc.none")}</div>}
    </div>
  );
}

/* ---------------- Mission Control ----------------
   The overview shell: a dim over the desktop (clicking it exits without
   changing focus), the Spaces strip up top — one "Desktop" space, drawn
   with the current wallpaper, plus the decorative "+" macOS shows for
   adding a space — and the app icon + name label under every thumbnail.
   The thumbnails themselves are the real window elements, transformed
   by the Win components using the same mcLayout() math, so this shell
   never touches window state. Everything here is pointer-events-none
   except the dim catcher; window selection happens through the capture
   layer inside each Win. */
function MissionControl({ wp, dark }) {
  const s = useStore();
  const vp = useViewport();
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
  }, []);
  const layout = mcLayout(s.windows, vp.w, vp.h);
  const bg = dark && wp.cssDark ? wp.cssDark : wp.css;
  return (
    <div ref={ref} className="absolute inset-0 z-[5]">
      <div className="absolute inset-0 bg-black/45" onClick={() => s.set({ missionControl: false })} />
      {/* Spaces strip */}
      <div className="absolute inset-x-0 top-7 flex flex-col items-center pt-2 pointer-events-none">
        <div className="w-[104px] h-[58px] rounded-lg ring-2 ring-white/80 shadow-lg overflow-hidden" style={{ background: bg }} />
        <div className="mt-1 text-[11px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{tNow("common.desktop")}</div>
        <span className="absolute right-4 top-2 w-6 h-6 grid place-items-center rounded-full text-white/70 text-lg leading-none" aria-hidden="true">+</span>
      </div>
      {/* Thumbnail labels (icon + app name), Tahoe style */}
      {s.windows.map((w) => {
        const lay = layout.get(w.uid);
        if (!lay) return null;
        const app = appById(w.appId);
        const title = w.appId === "aboutapp" ? (appById(s.aboutAppId)?.title || app.title) : app.title;
        return (
          <div key={w.uid} className="absolute flex items-center gap-1.5 pointer-events-none"
            style={{ left: lay.cx, top: lay.cy + (lay.rect.h * lay.scale) / 2 + 9, transform: "translateX(-50%)" }}>
            <AppIcon app={app} className="w-5 h-5 drop-shadow" />
            <span className="text-[13px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] whitespace-nowrap">{title}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Menu bar ----------------
   Composition (items, order, dropdown contents) follows the reference
   portfolio's navbar: Apple menu, active-app menu, Projects / Contact /
   Resume menus on the left; Bluetooth, Wi-Fi, Spotlight, user profile,
   Control Center, battery and clock on the right. One dropdown at a time,
   tracked in the store as mbMenu. */
const MB_PANEL = "absolute top-[30px] z-[9999] w-64 rounded-xl bg-white/80 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-1.5 text-sm text-neutral-800 dark:text-white";
const stop = (e) => e.stopPropagation();
function MbSep() { return <div className="my-1 h-px bg-black/10 dark:bg-white/10" />; }
function MbLabel({ children }) {
  return <div className="px-3 pt-1.5 pb-0.5 text-[11px] font-semibold uppercase tracking-wide opacity-40">{children}</div>;
}
function MbItem({ label, meta, onClick, disabled }) {
  return (
    <button disabled={disabled} onClick={onClick}
      className={clsx("flex w-full items-center text-left px-3 py-1.5 rounded-md", disabled ? "opacity-40 cursor-default" : "hover:bg-blue-500 hover:text-white")}>
      <span className="flex-1">{label}</span>
      {meta && <span className="text-xs opacity-50 ml-3 shrink-0">{meta}</span>}
    </button>
  );
}
function MbToggle({ on, onClick }) {
  return (
    <button onClick={onClick} aria-label={tNow("menu.toggle")}
      className={clsx("w-9 h-5 rounded-full p-0.5 transition-colors shrink-0", on ? "bg-blue-500" : "bg-neutral-300 dark:bg-neutral-600")}>
      <span className={clsx("block w-4 h-4 bg-white rounded-full shadow transition-transform", on && "translate-x-4")} />
    </button>
  );
}
function MbHead({ title, on, onToggle }) {
  return (
    <div className="flex items-center px-3 py-1.5">
      <span className="flex-1 font-semibold">{title}</span>
      <MbToggle on={on} onClick={onToggle} />
    </div>
  );
}

/* Control Center menu-bar glyph — Apple's real symbol: two stacked
   toggle pills. Top pill is an outline ring with a filled knob at the
   left (the knob is wider than the ring's channel, so it merges into
   the ring, as in the SF Symbol); bottom pill is solid with the knob
   knocked out at the right — a true transparent cutout via mask, so
   the menu bar shows through the hole. Drawn in currentColor. */
function ControlCenterIcon() {
  return (
    <svg viewBox="0 0 36 28" className="block w-[18px] h-[14px]" aria-hidden="true" focusable="false">
      <mask id="ccg-knob-cut">
        <rect x="0" y="0" width="36" height="28" fill="white" />
        <circle cx="29" cy="22.5" r="4.6" fill="black" />
      </mask>
      <rect x="1.6" y="1.6" width="32.8" height="7.8" rx="3.9" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <circle cx="7" cy="5.5" r="4.6" fill="currentColor" />
      <rect x="0" y="17" width="36" height="11" rx="5.5" fill="currentColor" mask="url(#ccg-knob-cut)" />
    </svg>
  );
}

function MenuBar({ battery, charging, clock }) {
  const t = useT();
  const s = useStore();
  const mobileBar = useMedia("(max-width: 640px)");
  const [btDevices, setBtDevices] = useState([
    { name: "Magic Keyboard", connected: true },
    { name: "AirPods Pro", connected: true },
    { name: "Magic Mouse", connected: false },
  ]);
  const level = battery !== null ? battery : 100;
  const close = () => s.set({ mbMenu: null });
  const toggle = (name) => (e) => { e.stopPropagation(); s.set({ mbMenu: s.mbMenu === name ? null : name, controlCenter: false, notifCenter: false, missionControl: false, contextMenu: null }); };
  const openSettings = (pane) => { s.set({ settingsPane: pane || "general" }); s.openApp("settings", appById("settings")); close(); };
  /* Like real macOS Tahoe, "About This Mac" opens System Settings at
     General → About (the classic standalone window is retired). */
  const openAbout = () => openSettings("about");
  const open = (id) => { s.openApp(id, appById(id)); close(); };
  const sleep = () => { close(); s.goSleep(); };
  const lock = () => { close(); s.set({ powerState: "locked" }); };
  const activeId = (APPS.find((a) => a.title === s.activeApp) || {}).id;
  /* "About ⟨App⟩" in the app-name menu opens the per-app About panel for
     the ACTIVE app (real macOS behavior) — About This Mac lives only in
     the Apple menu (openAbout above). The panel window speaks for its
     target app, so the menu bar keeps showing the target's name. */
  const openAboutApp = () => {
    const target = appById(activeId) || appById("finder");
    s.set({ aboutAppId: target.id });
    s.openApp("aboutapp", { ...appById("aboutapp"), title: target.title });
    close();
  };
  const hideApp = () => { s.set({ windows: s.windows.map((w) => (w.appId === activeId ? { ...w, minimized: true } : w)) }); close(); };
  const hideOthers = () => { s.set({ windows: s.windows.map((w) => (w.appId === activeId ? w : { ...w, minimized: true })) }); close(); };
  const quitApp = () => { s.windows.filter((w) => w.appId === activeId).forEach((w) => s.closeApp(w.uid)); close(); };
  /* Menu Bar Border pref (default OFF) = the macOS Tahoe look. OFF renders
     the bar FULLY CLEAR: no background tint, no backdrop blur, no shadow —
     the wallpaper shows straight through and only the glyphs float on it.
     With no dark glass behind them, the glyphs follow the appearance like
     a real clear Tahoe bar: near-black in light mode, white in dark mode
     (hover/active pills and the battery glyph follow suit). ON restores
     the frosted bar exactly as it was: bg-black/25 + backdrop-blur-xl +
     shadow-sm divider, white glyphs in both modes. */
  const borderOn = !!s.prefs.menuBarBorder;
  const clearLight = !borderOn && !s.dark; // clear bar over the light wallpaper
  const pillOn = clearLight ? "bg-black/15" : "bg-white/25";
  const pillHover = clearLight ? "hover:bg-black/10" : "hover:bg-white/15";
  const btnCls = (name) => clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", s.mbMenu === name ? pillOn : pillHover);
  const networks = [
    { name: "Home Network", locked: true },
    { name: "Coffee Shop 5G", locked: true },
    { name: "iPhone (Rizqi)", locked: true },
    { name: "Airport Free WiFi", locked: false },
  ];
  return (
    <div className={clsx("absolute top-0 inset-x-0 h-7 z-[9998] flex items-center px-2 sm:px-3 gap-0.5 sm:gap-1 text-[13px]",
      borderOn ? "text-white bg-black/25 backdrop-blur-xl shadow-sm" : (s.dark ? "text-white" : "text-neutral-900"))}>
      {/* Apple menu */}
      <div className="relative flex items-center">
        {/* Optical correction: the logo glyph's ink centroid sits ~1.3px below
            its box centre (heavy body, thin leaf), so the centred box still
            reads as "too low" next to the text/icons. Nudge the glyph up so
            its visual centre lands on the bar's centre line (probe-verified). */}
        <button onClick={toggle("apple")} aria-label={t("menu.appleMenu")} className={clsx("flex items-center px-2 py-0.5 rounded-md transition-colors", s.mbMenu === "apple" ? pillOn : pillHover)}><AppleLogo size={15} style={{ transform: "translateY(-1.3px)" }} /></button>
        {s.mbMenu === "apple" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.aboutThisMac")} onClick={openAbout} />
            <MbItem label={t("menu.systemSettings")} onClick={() => openSettings()} />
            <MbItem label={t("menu.appStore")} onClick={() => open("appstore")} />
            <MbSep />
            <MbItem label={t("menu.recentItems")} meta="›" disabled />
            <MbItem label={t("menu.forceQuit")} meta="⌥⌘⎋" onClick={() => { close(); s.set({ forceQuitOpen: true }); }} />
            <MbSep />
            <MbItem label={t("menu.sleep")} onClick={sleep} />
            <MbItem label={t("menu.restart")} onClick={() => window.location.reload()} />
            <MbItem label={t("menu.shutDown")} onClick={() => { close(); s.set({ powerState: "off" }); }} />
            <MbSep />
            <MbItem label={t("menu.lockScreen")} meta="⌃⌘Q" onClick={lock} />
            <MbItem label={t("menu.logOut", { name: ME.name })} meta="⇧⌘Q" onClick={lock} />
          </div>
        )}
      </div>

      {/* Active app menu */}
      <div className="relative flex items-center">
        <button onClick={toggle("app")} className={clsx("font-semibold", btnCls("app"))}>{s.activeApp}</button>
        {s.mbMenu === "app" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.aboutApp", { app: s.activeApp })} onClick={openAboutApp} />
            <MbItem label={t("menu.preferences")} meta="⌘," onClick={() => openSettings()} />
            <MbSep />
            <MbItem label={t("menu.hideApp", { app: s.activeApp })} meta="⌘H" onClick={hideApp} />
            <MbItem label={t("menu.hideOthers")} meta="⌥⌘H" onClick={hideOthers} />
            <MbItem label={t("menu.quitApp", { app: s.activeApp })} meta="⌘Q" onClick={quitApp} />
          </div>
        )}
      </div>

      {/* Projects menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("projects")} className={btnCls("projects")}>{t("menu.projects")}</button>
        {s.mbMenu === "projects" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openProjectsFinder")} onClick={() => open("finder")} />
            <MbItem label={t("menu.viewProjectsSafari")} onClick={() => open("safari")} />
            <MbSep />
            <MbItem label={t("menu.githubProfile")} onClick={() => open("safari")} />
            <MbItem label={t("menu.launchpadOverview")} onClick={() => { close(); s.set({ launchpad: true }); }} />
          </div>
        )}
      </div>

      {/* Contact menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("contact")} className={btnCls("contact")}>{t("menu.contact")}</button>
        {s.mbMenu === "contact" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openContacts")} onClick={() => open("contacts")} />
            <MbItem label={t("menu.sendEmail")} onClick={() => open("mail")} />
            <MbSep />
            {SOCIALS.map((so) => <MbItem key={so.name} label={so.name} meta={so.handle} onClick={() => open("safari")} />)}
          </div>
        )}
      </div>

      {/* Resume menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("resume")} className={btnCls("resume")}>{t("menu.resume")}</button>
        {s.mbMenu === "resume" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openResume")} onClick={() => open("resume")} />
            <MbItem label={t("menu.printPdf")} onClick={() => { open("resume"); setTimeout(() => window.print(), 700); }} />
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Bluetooth — icon exists only while Bluetooth is on */}
      {s.bluetooth && (
        <div className="relative flex items-center">
          <button onClick={toggle("bluetooth")} aria-label={t("cc.bluetooth")} className={btnCls("bluetooth")}><Bluetooth size={14} /></button>
          {s.mbMenu === "bluetooth" && (
            <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
              <MbHead title={t("cc.bluetooth")} on={s.bluetooth} onToggle={() => s.set({ bluetooth: !s.bluetooth })} />
              <MbSep />
              <MbLabel>{t("menu.myDevices")}</MbLabel>
              {btDevices.map((d, i) => (
                <button key={d.name} onClick={() => setBtDevices(btDevices.map((x, j) => (j === i ? { ...x, connected: !x.connected } : x)))}
                  className="flex w-full items-center px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white text-left">
                  <span className="flex-1">{d.name}</span>
                  <span className="text-xs opacity-50">{d.connected ? t("menu.connected") : t("menu.notConnected")}</span>
                </button>
              ))}
              <MbSep />
              <MbItem label={t("menu.bluetoothSettings")} onClick={() => openSettings("Bluetooth")} />
            </div>
          )}
        </div>
      )}

      {/* Wi-Fi */}
      <div className="relative flex items-center">
        <button onClick={toggle("wifi")} aria-label="Wi-Fi" className={btnCls("wifi")}>{s.wifi ? <Wifi size={14} /> : <WifiOff size={14} />}</button>
        {s.mbMenu === "wifi" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <MbHead title="Wi-Fi" on={s.wifi} onToggle={() => s.set({ wifi: !s.wifi })} />
            <MbSep />
            {s.wifi ? (<>
              <MbLabel>{t("menu.availableNetworks")}</MbLabel>
              {networks.map((n) => (
                <button key={n.name} onClick={() => s.set({ wifiNetwork: n.name })}
                  className="flex w-full items-center gap-2 px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white text-left">
                  <Wifi size={13} className="opacity-70 shrink-0" />
                  <span className="flex-1">{n.name}</span>
                  {s.wifiNetwork === n.name && <span className="text-xs opacity-60">{t("menu.connected")}</span>}
                  {n.locked && <Lock size={11} className="opacity-50 shrink-0" />}
                </button>
              ))}
            </>) : (
              <div className="px-3 py-3 text-center opacity-60">{t("menu.wifiDisabled")}</div>
            )}
            <MbSep />
            <MbItem label={t("menu.wifiSettings")} onClick={() => openSettings("Wi-Fi")} />
          </div>
        )}
      </div>

      {/* Spotlight */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ spotlight: true, mbMenu: null, controlCenter: false, notifCenter: false, missionControl: false }); }} aria-label="Spotlight" title="Spotlight"
        className={clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", pillHover)}><Search size={14} /></button>

      {/* User profile — hidden on phones so the clock fits the bar */}
      <div className="relative hidden sm:flex items-center">
        <button onClick={toggle("user")} aria-label={t("menu.userProfile")} className={btnCls("user")}><CircleUserRound size={15} /></button>
        {s.mbMenu === "user" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar size={40} />
              <div className="min-w-0">
                <div className="font-semibold leading-tight">{ME.name}</div>
                <div className="text-xs opacity-55 leading-tight">{ME.title}</div>
              </div>
            </div>
            <div className="px-3 py-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">iCloud</span>
                <span className="text-[11px] opacity-55">{t("menu.storageUsed", { used: "32.4", total: 50 })}</span>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden mt-1.5 gap-[2px]">
                <span className="bg-sky-400" style={{ width: "38%" }} />
                <span className="bg-amber-400" style={{ width: "18%" }} />
                <span className="bg-emerald-400" style={{ width: "9%" }} />
                <span className="bg-neutral-300 dark:bg-neutral-600 flex-1" />
              </div>
            </div>
            <MbSep />
            <MbItem label={t("menu.systemSettings")} onClick={() => openSettings()} />
            <MbItem label={t("menu.lockScreen")} onClick={lock} />
            <MbItem label={t("menu.logOut", { name: ME.name })} onClick={lock} />
          </div>
        )}
      </div>

      {/* Control Center */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ controlCenter: !s.controlCenter, mbMenu: null, notifCenter: false, missionControl: false }); }} aria-label={t("menu.controlCenter")}
        className={clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", s.controlCenter ? pillOn : pillHover)}>
        <ControlCenterIcon />
      </button>

      {/* Battery */}
      <div className="relative flex items-center">
        <button onClick={toggle("battery")} aria-label={t("menu.battery")} className={clsx("flex items-center gap-1.5 px-2 py-0.5 rounded-md transition-colors", s.mbMenu === "battery" ? pillOn : pillHover)}>
          <span className="text-xs tabular-nums hidden sm:inline">{level}%</span>
          {charging && <Zap size={10} fill="currentColor" />}
          <span className="relative inline-block w-[25px] h-[12px] shrink-0">
            <span className={clsx("absolute inset-0 rounded-[4px] border", clearLight ? "border-black/50" : "border-white/60")} />
            <span className={clsx("absolute left-[2px] top-[2px] bottom-[2px] rounded-[2px]", level <= 20 ? "bg-red-400" : (clearLight ? "bg-neutral-900" : "bg-white"))} style={{ width: `calc((100% - 4px) * ${level / 100})` }} />
            <span className={clsx("absolute -right-[4px] top-1/2 -translate-y-1/2 w-[2px] h-[5px] rounded-r-sm", clearLight ? "bg-black/50" : "bg-white/60")} />
          </span>
        </button>
        {s.mbMenu === "battery" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <div className="px-3 py-1.5 font-semibold">{t("menu.battery")}</div>
            <MbSep />
            <div className="px-3 py-1.5 flex"><span className="flex-1 opacity-60">{t("menu.powerSource")}</span><span>{charging ? t("menu.powerAdapter") : t("menu.batteryPower")}</span></div>
            <div className="px-3 py-1.5 flex"><span className="flex-1 opacity-60">{t("menu.currentCharge")}</span><span>{level}%</span></div>
            <MbSep />
            <MbItem label={t("menu.batterySettings")} onClick={() => openSettings("Battery")} />
          </div>
        )}
      </div>

      {/* Date/time — clicking toggles Notification Center, like a real
          Mac. Padding mirrors the old span (pl-1.5, text ending at the
          bar's right padding via -mr-2) so the clock doesn't move. */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ notifCenter: !s.notifCenter, controlCenter: false, mbMenu: null, contextMenu: null, missionControl: false }); }}
        aria-label={t("menu.notifCenter")} aria-pressed={s.notifCenter}
        className={clsx("tabular-nums pl-1.5 pr-2 -mr-2 py-0.5 rounded-md whitespace-nowrap transition-colors", s.notifCenter ? pillOn : pillHover)}>
        {clock.format(mobileBar ? "h:mm A" : "ddd MMM D  h:mm A")}
      </button>
    </div>
  );
}

/* ---------------- Force Quit dialog ---------------- */
function ForceQuit() {
  const t = useT();
  const s = useStore();
  const apps = [...new Map(s.windows.map((w) => [w.appId, appById(w.appId)])).values()];
  const quit = (appId) => s.windows.filter((w) => w.appId === appId).forEach((w) => s.closeApp(w.uid));
  return (
    <div className="absolute inset-0 z-[9999] bg-black/40 backdrop-blur-[2px] grid place-items-center" onClick={() => s.set({ forceQuitOpen: false })}>
      <div className="w-[min(340px,92vw)] rounded-2xl bg-white/90 dark:bg-neutral-900/95 backdrop-blur-2xl shadow-2xl p-4 text-neutral-800 dark:text-white" onClick={stop}>
        <div className="font-semibold text-[15px]">{t("fq.title")}</div>
        <p className="text-xs opacity-60 mt-0.5 mb-3">{t("fq.sub")}</p>
        <div className="rounded-xl ring-1 ring-black/10 dark:ring-white/10 divide-y divide-black/5 dark:divide-white/5 max-h-56 overflow-y-auto">
          {apps.length === 0 && <div className="px-3 py-4 text-sm opacity-60 text-center">{t("fq.none")}</div>}
          {apps.map((a) => (
            <div key={a.id} className="flex items-center gap-2.5 px-3 py-2 bg-white/50 dark:bg-white/5">
              <AppIcon app={a} className="w-6 h-6 shrink-0" />
              <span className="flex-1 text-sm">{a.title}</span>
              <button onClick={() => quit(a.id)} className="text-xs font-medium px-2.5 py-1 rounded-md bg-red-500 text-white hover:bg-red-600">{t("fq.forceQuit")}</button>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-3">
          <button onClick={() => s.set({ forceQuitOpen: false })} className="px-3.5 py-1.5 text-sm rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15">{t("common.cancel")}</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Lock screen (macOS Tahoe style) ----------------
   Shown for powerState "locked" (after boot as the login window, Lock
   Screen / Log Out, and on wake from Sleep). The background is the user's
   CURRENT wallpaper, sharp — the
   desktop underneath is untouched, so unlocking returns to it exactly. */
function LockScreen({ wp, dark, battery, charging, clock }) {
  const t = useT();
  const s = useStore();
  const [pw, setPw] = useState("");
  /* Settings → Lock Screen: with "Show password hints" off, the hint is
     not shown automatically — the "?" button reveals it for this lock. */
  const [hintRevealed, setHintRevealed] = useState(false);
  const showUser = s.prefs.lockShowUser;
  const hintVisible = s.prefs.lockShowHints || hintRevealed;
  const rootRef = useRef(null);
  const groupRef = useRef(null);
  const inputRef = useRef(null);
  const hintRef = useRef(null);
  const level = battery !== null ? battery : 100;
  const bg = dark && wp.cssDark ? wp.cssDark : wp.css;

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    /* Boot lock (power-on login window): appear fully opaque — fading in
       from transparent would let the desktop ghost through right after the
       boot screen. Manual locks keep the fade. Consume the flag either way
       is unnecessary: only boot() sets it, and only this mount reads it. */
    if (s.bootLock) { s.set({ bootLock: false }); return; }
    if (rootRef.current) gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
  }, []);

  const focusField = () => inputRef.current?.focus();
  const submit = (e) => {
    e.preventDefault();
    if (pw.length === 0) {
      /* Wrong-password shake (empty submit), like the real thing. */
      if (groupRef.current) gsap.fromTo(groupRef.current, { x: 0 },
        { duration: 0.45, ease: "power1.inOut", keyframes: [{ x: -11 }, { x: 11 }, { x: -8 }, { x: 8 }, { x: -5 }, { x: 0 }] });
      focusField();
      return;
    }
    /* Any password unlocks: length ≥ 1, value never trimmed — even a
       single space counts. Fade out, desktop state fully preserved. */
    gsap.to(rootRef.current, {
      opacity: 0, duration: 0.35, ease: "power1.out",
      onComplete: () => s.set({ powerState: null }),
    });
  };

  return (
    <div ref={rootRef} className="absolute inset-0 z-[10000] text-white overflow-hidden"
      style={{ background: bg }} onClick={focusField}>
      {/* Top-right status: battery level, Wi-Fi, power (→ Sleep) */}
      <div className="absolute top-0 right-0 flex items-center gap-3.5 px-5 py-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
        <span className="relative inline-block w-[25px] h-[12px] shrink-0" aria-label={t("lock.batteryAria", { level })}>
          <span className="absolute inset-0 rounded-[4px] border border-white/70" />
          <span className={clsx("absolute left-[2px] top-[2px] bottom-[2px] rounded-[2px]", level <= 20 ? "bg-red-400" : "bg-white")} style={{ width: `calc((100% - 4px) * ${level / 100})` }} />
          <span className="absolute -right-[4px] top-1/2 -translate-y-1/2 w-[2px] h-[5px] rounded-r-sm bg-white/70" />
        </span>
        {charging && <Zap size={11} fill="currentColor" className="-ml-2.5" />}
        <Wifi size={16} />
        <button aria-label={t("menu.sleep")} onClick={(e) => { e.stopPropagation(); s.goSleep(); }}
          className="grid place-items-center hover:opacity-75 transition-opacity">
          <Power size={15} />
        </button>
      </div>

      {/* Date + huge clock, top centre */}
      <div className="absolute inset-x-0 top-[8%] flex flex-col items-center pointer-events-none">
        <div className="text-[22px] leading-tight font-semibold text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]">{clock.format("ddd MMM D")}</div>
        <div className="font-bold text-white/90 leading-none tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)] tabular-nums"
          style={{ fontSize: "clamp(76px, 8.5vw, 132px)" }}>{clock.format("h:mm")}</div>
      </div>

      {/* Bottom-centre login cluster */}
      <div className="absolute inset-x-0 bottom-[6.5%] flex flex-col items-center">
        <div className="text-[13px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] mb-4">{ME.tagline}</div>
        <div ref={groupRef} className="flex flex-col items-center">
          {showUser && (
            <>
              <button aria-label={ME.name} onClick={(e) => { e.stopPropagation(); focusField(); }} className="rounded-full shadow-lg">
                <Avatar size={56} />
              </button>
              <div className="text-[15px] font-semibold mt-2.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">{ME.name}</div>
            </>
          )}
          <form onSubmit={submit} className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} type="password" value={pw} onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") setPw(""); }}
              placeholder={t("lock.enterPassword")} aria-label={t("lock.enterPassword")} autoComplete="off"
              className="w-[204px] rounded-full bg-white/25 backdrop-blur-md px-4 py-[7px] text-[13px] text-white placeholder-white/75 shadow-inner outline-none ring-1 ring-white/20 focus:ring-white/50" />
            <button type="button" aria-label={t("lock.passwordHint")}
              onClick={() => {
                focusField();
                setHintRevealed(true);
                /* Re-emphasise the hint line below with a quick pulse. */
                if (hintRef.current) gsap.fromTo(hintRef.current, { scale: 1 }, { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.inOut" });
              }}
              className="w-[26px] h-[26px] rounded-full bg-white/25 backdrop-blur-md ring-1 ring-white/20 grid place-items-center text-[13px] font-medium hover:bg-white/35 transition-colors">?</button>
          </form>
          {hintVisible && (
            <div ref={hintRef} className="text-[11px] leading-snug text-center text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] mt-3 max-w-[280px]">
              {t("lock.hint")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Power overlays (Sleep / Lock / Shut Down) ---------------- */
function PowerOverlay({ wp, dark, battery, charging, clock }) {
  const s = useStore();
  if (!s.powerState) return null;
  if (s.powerState === "off") return (
    <div className="absolute inset-0 z-[10000] bg-black grid place-items-center">
      <button onClick={() => window.location.reload()} aria-label={tNow("lock.powerOn")}
        className="w-14 h-14 rounded-full ring-1 ring-white/25 text-white/40 hover:text-white hover:ring-white/60 grid place-items-center transition">
        <Power size={22} />
      </button>
    </div>
  );
  if (s.powerState === "locked") return <LockScreen wp={wp} dark={dark} battery={battery} charging={charging} clock={clock} />;
  /* sleep: black screen; click or any key wakes — to the lock screen or
     straight to the desktop, per Settings → Lock Screen → Require
     password (see wakeFromSleep in the store) */
  return <div className="absolute inset-0 z-[10000] bg-black cursor-pointer" onClick={() => s.wakeFromSleep()} />;
}

/* ---------------- Desktop ---------------- */
export default function Desktop() {
  const s = useStore();
  const hydrate = useStore((st) => st.hydrate);
  const [clock, setClock] = useState(dayjs());
  const [battery, setBattery] = useState(null);
  const [charging, setCharging] = useState(false);
  useEffect(() => { hydrate(); }, [hydrate]);
  /* Shared music engine: reacts to the store's playback state so Control
     Center / Music playback works even with no Music window mounted. */
  useEffect(() => { ensurePlayer(); }, []);
  /* Effective appearance: prefs.appearanceMode drives the store's `dark`
     flag — Auto follows the OS preference (with a live change listener),
     Light/Dark pin it. Everything else in the app keeps reading `dark`. */
  /* Language: the persisted prefs.lang drives dayjs's global locale so
     every formatted date (menu-bar clock, lock screen, Calendar widget,
     Notification Center) follows the UI language. The "id" locale itself
     is imported once in src/lib/i18n.js. */
  const lang = useLang();
  useEffect(() => { dayjs.locale(lang === "id" ? "id" : "en"); }, [lang]);
  const appearanceMode = useStore((st) => st.prefs.appearanceMode);
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = () => setSystemDark(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  useEffect(() => {
    const eff = appearanceMode === "auto" ? systemDark : appearanceMode === "dark";
    if (eff !== useStore.getState().dark) useStore.getState().set({ dark: eff });
  }, [appearanceMode, systemDark]);
  useEffect(() => { const t = setInterval(() => setClock(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (navigator.getBattery) navigator.getBattery().then((b) => { const upd = () => { setBattery(Math.round(b.level * 100)); setCharging(b.charging); }; upd(); b.addEventListener("levelchange", upd); b.addEventListener("chargingchange", upd); }).catch(() => {}); }, []);
  useEffect(() => {
    const h = (e) => {
      if (useStore.getState().powerState === "sleep") { useStore.getState().wakeFromSleep(); return; }
      /* While locked, keys belong to the password field — global shortcuts
         (⌘K Spotlight, Escape-closes-overlays) stay inert behind the lock. */
      if (useStore.getState().powerState === "locked") return;
      /* Mission Control: F3 or Control+↑ toggles the overview (the same
         keys a real Mac uses). While it's up, keys are inert except the
         toggles themselves and Escape, which exits without changing
         focus. (Never reached while locked/sleeping — handled above.) */
      const mc = useStore.getState().missionControl;
      if (e.key === "F3" || (e.ctrlKey && e.key === "ArrowUp")) {
        e.preventDefault();
        s.set(mc ? { missionControl: false } : MC_OPEN);
        return;
      }
      if (mc) { if (e.key === "Escape") s.set({ missionControl: false }); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); s.set({ spotlight: !useStore.getState().spotlight, notifCenter: false, missionControl: false }); }
      if (e.key === "Escape") s.set({ spotlight: false, launchpad: false, controlCenter: false, notifCenter: false, mbMenu: null, forceQuitOpen: false, contextMenu: null });
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [s]);
  useEffect(() => { if (!s.booted) { const t = setTimeout(() => s.boot(), 1800); return () => clearTimeout(t); } }, [s.booted]);
  useEffect(() => { document.documentElement.dataset.appearance = s.dark ? "dark" : "light"; document.documentElement.classList.toggle("dark", s.dark); }, [s.dark]);

  if (!s.booted) return (
    <div className="h-screen bg-black text-white flex flex-col items-center justify-center gap-8">
      <AppleLogo size={88} className="text-white" /><div className="w-52 h-1.5 rounded-full bg-white/25 overflow-hidden"><div className="h-full w-2/3 bg-white rounded-full animate-pulse" /></div>
    </div>
  );

  /* Wallpaper state is a WALLPAPERS id, or an image path ("/photos/…")
     when set from a real photo in the Photos app. */
  const wp = s.wallpaper && s.wallpaper.startsWith("/")
    ? { css: `url('${s.wallpaper}') center / cover no-repeat` }
    : WALLPAPERS.find((w) => w.id === s.wallpaper) || WALLPAPERS[0];
  const accent = accentHex(s.prefs.accent);
  const highlight = s.prefs.highlight === "accent" ? accent : s.prefs.highlight;
  return (
    <main className={clsx("h-screen w-screen overflow-hidden relative select-none", s.dark && "dark", s.prefs.scrollBars === "always" && "scrollbars-always")}
      style={{ background: s.dark && wp.cssDark ? wp.cssDark : wp.css, filter: `brightness(${s.brightness}%)`, "--accent": accent, "--highlight": highlight }}
      onContextMenu={(e) => { e.preventDefault(); if (!s.missionControl) s.set({ contextMenu: { x: e.clientX, y: e.clientY } }); }}
      onClick={() => { if (s.contextMenu) s.set({ contextMenu: null }); if (s.mbMenu) s.set({ mbMenu: null }); if (s.notifCenter) s.set({ notifCenter: false }); }}>

      <MenuBar battery={battery} charging={charging} clock={clock} />

      <Widgets />

      {/* Desktop icons — "About Me" behaves like a real file icon: it opens
          Finder on the Desktop folder with About Me.txt opened (Quick Look),
          via a one-shot finderRequest the Finder component consumes. */}
      <div className="absolute right-4 top-12 z-0 flex flex-col gap-5 items-center">
        {[["finder", "About Me"], ["safari", "rizqi.dev"], ["resume", "Resume.pdf"]].map(([id, label]) => { const a = appById(id);
          const activate = () => {
            if (id === "finder") s.set({ finderRequest: { root: "fs", path: [...HOME_PATH, "Desktop"], openFile: "About Me.txt", nonce: Date.now() } });
            s.openApp(id, a);
          };
          return (
          <button key={id} onDoubleClick={activate} onClick={activate} className="flex flex-col items-center gap-1 w-[76px]">
            <AppIcon app={a} className="w-11 h-11 drop-shadow" />
            <span className="text-white text-[11px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] text-center leading-tight">{label}</span></button>); })}
      </div>

      {s.windows.map((w) => <Win key={w.uid} w={w} />)}
      <Dock />
      {s.launchpad && <Launchpad />}
      {s.spotlight && <Spotlight />}
      {s.controlCenter && <ControlCenter />}
      {s.notifCenter && <NotificationCenter />}
      {s.missionControl && <MissionControl wp={wp} dark={s.dark} />}
      {s.forceQuitOpen && <ForceQuit />}
      <PowerOverlay wp={wp} dark={s.dark} battery={battery} charging={charging} clock={clock} />

      {/* Context menu */}
      {s.contextMenu && (
        <div className="absolute z-[9999] w-60 rounded-xl bg-white/85 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl p-1.5 text-sm text-neutral-800 dark:text-white"
          style={{ left: Math.min(s.contextMenu.x, window.innerWidth - 250), top: s.contextMenu.y }} onClick={(e) => e.stopPropagation()}>
          <div className="px-3 py-1.5 text-xs opacity-50">{tNow("ctx.changeWallpaper")}</div>
          {WALLPAPERS.map((w) => <button key={w.id} onClick={() => { s.set({ wallpaper: w.id, contextMenu: null }); }} className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white">{w.name}</button>)}
          <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
          <button onClick={() => { s.setPref({ appearanceMode: s.dark ? "light" : "dark" }); s.set({ contextMenu: null }); }} className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white">{tNow("ctx.toggleDark")}</button>
          <button onClick={() => { s.openApp("terminal", appById("terminal")); s.set({ contextMenu: null }); }} className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white">{tNow("ctx.openTerminal")}</button>
        </div>
      )}

      {/* Mobile hint */}
      <div className="sm:hidden absolute bottom-20 inset-x-0 text-center text-white/90 text-xs drop-shadow pointer-events-none">{tNow("mob.hint")}</div>
    </main>
  );
}
