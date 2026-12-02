"use client";
import { useEffect, useState } from "react";
import {
  Play, Plus, Search, ExternalLink, ChevronLeft, ChevronRight, ChevronDown, X, RotateCw, Share, Lock, Globe, PanelLeft, Copy,
} from "lucide-react";
import { ME, SOCIALS, PROJECTS } from "@/constants/data";
import AppleLogo from "../../AppleLogo";
import { open } from "../shared";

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

export function Safari() {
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
