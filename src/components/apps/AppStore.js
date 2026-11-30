"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Star } from "lucide-react";
import { useStore } from "@/store/useStore";
import Avatar from "@/components/Avatar";
import { ACCOUNT_EMAIL } from "@/constants/data";
import {
  STORE_APPS, STORE_SECTIONS, STORE_CATEGORIES, STORE_HERO, STORE_STORIES,
  STORE_BEST_NEW, storeAppById, storeAppsBySection, storeAppsByCategory,
} from "./appStoreCatalog";

/* ================= App Store =================
   A working little storefront modelled on the Mac App Store: floating
   sidebar (Discover / Arcade / Create / Work / Play / Develop /
   Categories / Updates), editorial Discover page, chart-style lists,
   live search, and a full product page per app. GET really installs:
   install + pending-update state lives in the persisted storeState
   slice, and installed apps show up in Launchpad (clicking one lands
   back here, on its product page — see appStoreRequest). */

/* Gradient-tile app icon (no image assets — glyph on a colour pair). */
export function StoreIcon({ app, size = 48, radius = 12, glyphSize }) {
  const G = app.icon.G;
  return (
    <span
      className={`bg-gradient-to-br ${app.icon.g} grid place-items-center text-white shrink-0 shadow-sm`}
      style={{ width: size, height: size, borderRadius: radius }}
      aria-hidden
    >
      <G style={{ width: glyphSize || Math.round(size * 0.52), height: glyphSize || Math.round(size * 0.52) }} strokeWidth={1.8} />
    </span>
  );
}

const Stars = ({ n, className = "w-3.5 h-3.5" }) => (
  <span className="flex text-amber-400">
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={className} fill={i <= Math.round(n) ? "currentColor" : "none"} />)}
  </span>
);

/* The GET / UPDATE / OPEN pill with a real install flow: tap → circular
   progress (~1.2s) → the store action lands and the label flips. OPEN
   (re)opens the product page — the honest thing for a fictional app. */
function GetButton({ app, onOpen }) {
  const installed = useStore((s) => s.storeState.installed.includes(app.id));
  const hasUpdate = useStore((s) => s.storeState.updates.includes(app.id));
  const storeInstall = useStore((s) => s.storeInstall);
  const storeApplyUpdate = useStore((s) => s.storeApplyUpdate);
  const [prog, setProg] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const start = (e) => {
    e.stopPropagation();
    if (prog !== null) return;
    setProg(0);
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / 1200) * 100);
      setProg(p);
      if (p >= 100) {
        clearInterval(timer.current);
        setProg(null);
        if (hasUpdate) storeApplyUpdate(app.id); else storeInstall(app.id);
      }
    }, 40);
  };

  if (prog !== null) {
    const R = 9, C = 2 * Math.PI * R;
    return (
      <span className="w-10 grid place-items-center shrink-0" aria-label="Installing">
        <svg width="22" height="22" viewBox="0 0 24 24" className="-rotate-90">
          <circle cx="12" cy="12" r={R} fill="none" strokeWidth="2.5" className="stroke-black/10 dark:stroke-white/15" />
          <circle cx="12" cy="12" r={R} fill="none" strokeWidth="2.5" strokeLinecap="round"
            className="stroke-[#0A84FF]" strokeDasharray={C} strokeDashoffset={C * (1 - prog / 100)} />
        </svg>
      </span>
    );
  }
  const cls = "px-4 py-1 rounded-full bg-black/[0.06] dark:bg-white/10 text-[#0A84FF] text-xs font-bold tracking-wide shrink-0 min-w-[52px]";
  if (hasUpdate) return <button onClick={start} className={cls}>UPDATE</button>;
  if (installed) return <button onClick={(e) => { e.stopPropagation(); onOpen && onOpen(app.id); }} className={cls}>OPEN</button>;
  return <button onClick={start} className={cls}>{app.price === "Gratis" ? "GET" : app.price}</button>;
}

/* One app row (icon · name · subtitle · GET pill), optionally ranked. */
function AppRow({ app, rank, onOpen, last }) {
  return (
    <div onClick={() => onOpen(app.id)}
      className={`flex items-center gap-3 w-full text-left py-2.5 cursor-pointer ${last ? "" : "border-b border-black/5 dark:border-white/5"}`}>
      {rank != null && <span className="w-5 text-center text-sm font-semibold opacity-50 shrink-0">{rank}</span>}
      <StoreIcon app={app} size={44} radius={10} />
      <span className="flex-1 min-w-0">
        <span className="block font-medium truncate">{app.name}</span>
        <span className="block text-xs opacity-60 truncate">{app.subtitle}</span>
      </span>
      <GetButton app={app} onOpen={onOpen} />
    </div>
  );
}

/* Editorial card (hero + stories) — gradient art panel, app glyph as art. */
function StoryCard({ eyebrow, headline, sub, g, app, big, onOpen }) {
  const G = app.icon.G;
  return (
    <button onClick={() => onOpen(app.id)}
      className={`relative overflow-hidden rounded-3xl text-left text-white bg-gradient-to-br ${g} shadow-md w-full ${big ? "h-60" : "h-40"}`}>
      <G className={`absolute -right-6 ${big ? "-bottom-10 w-56 h-56" : "-bottom-8 w-40 h-40"} text-white/20 rotate-[-10deg]`} strokeWidth={1.2} />
      <span className="absolute inset-x-0 top-0 p-5 block">
        <span className="block text-[11px] font-bold tracking-widest text-white/80">{eyebrow}</span>
        <span className={`block font-bold leading-tight mt-1 ${big ? "text-[26px] max-w-md" : "text-lg max-w-[240px]"}`}>{headline}</span>
        <span className={`block text-white/85 mt-1 ${big ? "text-sm max-w-sm" : "text-xs max-w-[220px]"}`}>{sub}</span>
      </span>
      <span className="absolute left-5 bottom-4 flex items-center gap-2 bg-black/25 backdrop-blur-md rounded-full pl-1 pr-3 py-1">
        <StoreIcon app={app} size={26} radius={7} />
        <span className="text-xs font-semibold">{app.name}</span>
        <span className="text-[11px] text-white/75">{app.category}</span>
      </span>
    </button>
  );
}

/* "Screenshots": CSS mock-UIs — window chrome over the app's gradient,
   dressed per shot flavour (editor / player / chart / game / code /
   dash / media). Zero image assets, like everything else here. */
function MockShot({ app, i }) {
  const G = app.icon.G;
  const bar = (w) => <span className="block h-2 rounded-full bg-white/30" style={{ width: w }} />;
  return (
    <div className={`relative w-[290px] h-[185px] shrink-0 rounded-xl overflow-hidden bg-gradient-to-br ${app.icon.g} shadow-sm select-none`}>
      <div className="absolute top-0 inset-x-0 h-6 bg-black/20 flex items-center gap-1.5 px-3">
        <span className="w-2 h-2 rounded-full bg-[#FF5F57]" /><span className="w-2 h-2 rounded-full bg-[#FEBC2E]" /><span className="w-2 h-2 rounded-full bg-[#28C840]" />
        <span className="ml-2 h-2.5 w-24 rounded bg-white/25" />
      </div>
      {i === 0 && (
        <div className="absolute inset-0 pt-6 flex flex-col items-center justify-center gap-2.5">
          <span className="w-16 h-16 rounded-2xl bg-white/20 grid place-items-center text-white"><G className="w-9 h-9" strokeWidth={1.6} /></span>
          <span className="text-white font-bold text-[15px] drop-shadow">{app.name}</span>
          {bar(120)}
          {app.shot === "player" && <span className="mt-1 w-10 h-10 rounded-full bg-white text-black/70 grid place-items-center text-sm pl-0.5">▶</span>}
          {app.shot === "chart" && (
            <span className="flex items-end gap-1.5 h-9 mt-1">{[40, 65, 50, 85, 70, 100].map((h, j) => <span key={j} className="w-3.5 rounded-t bg-white/50" style={{ height: `${h}%` }} />)}</span>
          )}
          {app.shot === "game" && <span className="flex gap-2 mt-1"><span className="px-2 py-0.5 rounded-full bg-black/30 text-white text-[10px] font-bold">SCORE 12 480</span><span className="px-2 py-0.5 rounded-full bg-black/30 text-white text-[10px] font-bold">♥ ♥ ♥</span></span>}
        </div>
      )}
      {i === 1 && (
        <div className="absolute inset-0 pt-6 flex">
          <div className="w-[68px] bg-black/20 p-2.5 flex flex-col gap-2">
            <span className="h-5 rounded bg-white/35" /><span className="h-5 rounded bg-white/20" /><span className="h-5 rounded bg-white/20" /><span className="h-5 rounded bg-white/20" />
          </div>
          <div className="flex-1 p-3.5 flex flex-col gap-2.5">
            {bar("70%")}{bar("90%")}{bar("55%")}
            <span className="flex-1 rounded-lg bg-white/15 grid place-items-center text-white/80"><G className="w-10 h-10" strokeWidth={1.4} /></span>
            {bar("80%")}
          </div>
        </div>
      )}
      {i === 2 && (
        <div className="absolute inset-0 pt-9 px-3.5 pb-3.5 flex flex-col gap-2.5">
          <div className="flex gap-2.5">
            {[0, 1, 2].map((j) => (
              <span key={j} className="flex-1 h-[74px] rounded-lg bg-white/15 p-2 flex flex-col gap-1.5">
                <span className="w-5 h-5 rounded bg-white/35" />{bar("80%")}{bar("55%")}
              </span>
            ))}
          </div>
          <div className="flex-1 rounded-lg bg-black/15 p-3 flex items-end gap-2">
            {[55, 80, 45, 95, 65, 75, 100, 60].map((h, j) => <span key={j} className="flex-1 rounded-t bg-white/45" style={{ height: `${h}%` }} />)}
          </div>
        </div>
      )}
    </div>
  );
}

export function AppStore() {
  const [section, setSection] = useState("discover"); // discover|arcade|create|work|play|develop|categories|updates|all|cat:<name>
  const [detailId, setDetailId] = useState(null);
  const [query, setQuery] = useState("");
  const [bulkBusy, setBulkBusy] = useState(false);
  const installed = useStore((s) => s.storeState.installed);
  const pending = useStore((s) => s.storeState.updates);
  const storeApplyAllUpdates = useStore((s) => s.storeApplyAllUpdates);
  const storeSet = useStore((s) => s.set);

  const openDetail = (id) => setDetailId(id);
  const goSection = (id) => { setSection(id); setDetailId(null); setQuery(""); };

  /* One-shot requests from Launchpad tiles: land on the app's product
     page. Consumed once per nonce, then cleared (photosRequest pattern). */
  const appStoreRequest = useStore((s) => s.appStoreRequest);
  const consumedNonce = useRef(0);
  useEffect(() => {
    if (!appStoreRequest || appStoreRequest.nonce === consumedNonce.current) return;
    consumedNonce.current = appStoreRequest.nonce;
    if (storeAppById(appStoreRequest.id)) { setQuery(""); setDetailId(appStoreRequest.id); }
    storeSet({ appStoreRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appStoreRequest]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => (!q ? [] : STORE_APPS.filter((a) =>
    [a.name, a.subtitle, a.category, a.developer].join(" ").toLowerCase().includes(q))), [q]);

  const detail = detailId ? storeAppById(detailId) : null;
  const updateAll = () => {
    if (bulkBusy || pending.length === 0) return;
    setBulkBusy(true);
    setTimeout(() => { storeApplyAllUpdates(); setBulkBusy(false); }, 1200);
  };

  /* ---------- main views ---------- */
  const renderRows = (apps, ranked) => apps.map((a, i) => (
    <AppRow key={a.id} app={a} rank={ranked ? i + 1 : undefined} onOpen={openDetail} last={i === apps.length - 1} />
  ));

  const discoverView = (
    <div>
      <StoryCard {...STORE_HERO} app={storeAppById(STORE_HERO.appId)} big onOpen={openDetail} />
      <div className="grid grid-cols-2 gap-4 mt-4 max-[760px]:grid-cols-1">
        {STORE_STORIES.map((s) => <StoryCard key={s.appId} {...s} app={storeAppById(s.appId)} onOpen={openDetail} />)}
      </div>
      <div className="flex items-baseline justify-between mt-7 mb-1">
        <h3 className="text-[17px] font-bold">Best New Apps and Updates</h3>
        <button onClick={() => setSection("all")} className="text-sm text-[#0A84FF]">See All</button>
      </div>
      <div className="grid grid-cols-2 gap-x-7 max-[760px]:grid-cols-1">
        {STORE_BEST_NEW.map((id) => storeAppById(id)).map((a, i, arr) => (
          <AppRow key={a.id} app={a} onOpen={openDetail} last={i >= arr.length - 2} />
        ))}
      </div>
      <h3 className="text-[17px] font-bold mt-7 mb-1">Top Charts</h3>
      <div className="grid grid-cols-2 gap-x-7 max-[760px]:grid-cols-1">
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">TOP FREE</div>
          {[...STORE_APPS].filter((a) => a.price === "Gratis")
            .sort((a, b) => parseFloat(b.ratingsCount) - parseFloat(a.ratingsCount)).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} onOpen={openDetail} last={i === arr.length - 1} />)}
        </div>
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">TOP PAID</div>
          {[...STORE_APPS].filter((a) => a.price !== "Gratis")
            .sort((a, b) => b.rating - a.rating).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} onOpen={openDetail} last={i === arr.length - 1} />)}
        </div>
      </div>
    </div>
  );

  const sectionLabel = STORE_SECTIONS.find((s) => s.id === section)?.label;
  const sectionView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{sectionLabel}</h3>
      <div className="text-xs font-semibold opacity-50 mb-1">TOP CHARTS</div>
      {renderRows([...storeAppsBySection(section)].sort((a, b) => b.rating - a.rating), true)}
    </div>
  );

  const categoriesView = (
    <div>
      <h3 className="text-[22px] font-bold mb-2">Categories</h3>
      {STORE_CATEGORIES.map((c, i) => (
        <button key={c.name} onClick={() => { setSection(`cat:${c.name}`); setDetailId(null); }}
          className={`flex items-center gap-3 w-full text-left py-3 ${i < STORE_CATEGORIES.length - 1 ? "border-b border-black/5 dark:border-white/5" : ""}`}>
          <span className="w-10 h-10 rounded-[10px] bg-[#0A84FF]/10 text-[#0A84FF] grid place-items-center"><c.G className="w-5 h-5" /></span>
          <span className="flex-1">
            <span className="block font-medium">{c.name}</span>
            <span className="block text-xs opacity-60">{c.count} Apps</span>
          </span>
          <ChevronRight className="w-4 h-4 opacity-40" />
        </button>
      ))}
    </div>
  );

  const categoryView = (name) => (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{name}</h3>
      <div className="text-xs font-semibold opacity-50 mb-1">{storeAppsByCategory(name).length} APPS</div>
      {renderRows(storeAppsByCategory(name), false)}
    </div>
  );

  const pendingApps = pending.map((id) => storeAppById(id)).filter(Boolean);
  const updatedApps = installed.filter((id) => !pending.includes(id)).map((id) => storeAppById(id)).filter(Boolean);
  const updatesView = (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <h3 className="text-[22px] font-bold">Updates</h3>
        {pendingApps.length > 1 && (
          <button onClick={updateAll} disabled={bulkBusy} className="text-sm text-[#0A84FF] disabled:opacity-40">
            {bulkBusy ? "Updating…" : "Update All"}
          </button>
        )}
      </div>
      {pendingApps.length > 0 ? (
        <>
          <p className="text-xs opacity-60 mb-2">{pendingApps.length} update{pendingApps.length > 1 ? "s are" : " is"} ready to install.</p>
          {pendingApps.map((a, i, arr) => (
            <div key={a.id} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-black/5 dark:border-white/5" : ""}`}>
              <StoreIcon app={a} size={44} radius={10} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{a.name}</span>
                <span className="block text-xs opacity-60 truncate">Version {a.version} · {a.whatsNew}</span>
              </span>
              <GetButton app={a} onOpen={openDetail} />
            </div>
          ))}
        </>
      ) : <p className="text-sm opacity-60">All apps are up to date.</p>}
      {updatedApps.length > 0 && (
        <>
          <div className="text-xs font-semibold opacity-50 mt-6 mb-1">RECENTLY UPDATED</div>
          {updatedApps.map((a) => (
            <div key={a.id} className="flex items-center gap-3 py-2.5">
              <StoreIcon app={a} size={44} radius={10} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{a.name}</span>
                <span className="block text-xs opacity-60">Version {a.version} · Up to date</span>
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  );

  const searchView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">Results for “{query.trim()}”</h3>
      {results.length === 0
        ? <p className="text-sm opacity-60 mt-3">No results. Try an app name, a category, or a developer.</p>
        : renderRows(results, false)}
    </div>
  );

  const allView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">All Apps</h3>
      {renderRows([...STORE_APPS].sort((a, b) => a.name.localeCompare(b.name)), false)}
    </div>
  );

  /* ---------- product page ---------- */
  const detailView = detail && (() => {
    const rankInCategory = [...storeAppsByCategory(detail.category)].sort((a, b) => b.rating - a.rating).findIndex((a) => a.id === detail.id) + 1;
    const similar = [...storeAppsByCategory(detail.category), ...storeAppsBySection(detail.section)]
      .filter((a, i, arr) => a.id !== detail.id && arr.findIndex((x) => x.id === a.id) === i).slice(0, 3);
    const stats = [
      { v: <span className="flex items-center gap-1.5 justify-center">{detail.rating.toFixed(1)} <Stars n={detail.rating} className="w-3 h-3" /></span>, l: `${detail.ratingsCount} Ratings` },
      { v: detail.age, l: "Age" },
      { v: `#${rankInCategory}`, l: detail.category },
      { v: <span className="block max-w-[130px] truncate">{detail.developer}</span>, l: "Developer" },
      { v: detail.language, l: "Language" },
      { v: detail.size, l: "Size" },
    ];
    return (
      <div>
        <button onClick={() => setDetailId(null)} className="flex items-center gap-0.5 text-[#0A84FF] text-sm mb-4 -ml-1.5 px-1.5 py-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-start gap-4">
          <StoreIcon app={detail} size={104} radius={24} />
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="text-[22px] font-bold leading-tight">{detail.name}</h3>
            <p className="text-sm opacity-60">{detail.subtitle}</p>
            <p className="text-xs text-[#0A84FF] mt-0.5">{detail.developer}</p>
            <div className="mt-3 [&>button]:px-5 [&>button]:py-1.5"><GetButton app={detail} onOpen={openDetail} /></div>
          </div>
        </div>
        <div className="flex border-y border-black/[0.07] dark:border-white/[0.08] mt-5 py-3 overflow-x-auto">
          {stats.map((s, i) => (
            <div key={i} className={`flex-1 min-w-[86px] text-center px-2 ${i > 0 ? "border-l border-black/[0.07] dark:border-white/[0.08]" : ""}`}>
              <div className="text-[15px] font-semibold leading-tight">{s.v}</div>
              <div className="text-[10px] uppercase tracking-wide opacity-50 mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 overflow-x-auto py-4 -mx-1 px-1">
          {[0, 1, 2].map((i) => <MockShot key={i} app={detail} i={i} />)}
        </div>
        <p className="text-sm leading-relaxed opacity-90">{detail.description}</p>
        <div className="flex items-baseline justify-between mt-7 mb-1">
          <h4 className="text-[15px] font-bold">What&rsquo;s New</h4>
          <span className="text-xs opacity-50">Version {detail.version}</span>
        </div>
        <p className="text-sm leading-relaxed opacity-90">{detail.whatsNew}</p>
        <h4 className="text-[15px] font-bold mt-7 mb-2">Ratings &amp; Reviews</h4>
        <div className="flex gap-5 max-[760px]:flex-col">
          <div className="text-center shrink-0 px-2">
            <div className="text-[44px] leading-none font-bold">{detail.rating.toFixed(1)}</div>
            <div className="flex justify-center mt-1.5"><Stars n={detail.rating} /></div>
            <div className="text-xs opacity-55 mt-1">{detail.ratingsCount} Ratings</div>
          </div>
          <div className="flex-1 grid gap-3">
            {detail.reviews.map((r, i) => (
              <div key={i} className="rounded-2xl bg-white dark:bg-white/[0.06] ring-1 ring-black/[0.04] dark:ring-white/[0.06] p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[13px]">{r.title}</span>
                  <Stars n={r.stars} className="w-3 h-3" />
                </div>
                <p className="text-[13px] leading-relaxed opacity-85 mt-1">{r.text}</p>
                <p className="text-[11px] opacity-50 mt-1.5">{r.author}</p>
              </div>
            ))}
          </div>
        </div>
        {similar.length > 0 && (
          <>
            <h4 className="text-[15px] font-bold mt-7 mb-1">You Might Also Like</h4>
            {similar.map((a, i) => <AppRow key={a.id} app={a} onOpen={openDetail} last={i === similar.length - 1} />)}
          </>
        )}
      </div>
    );
  })();

  const mainView = detail ? detailView
    : q ? searchView
    : section === "discover" ? discoverView
    : section === "categories" ? categoriesView
    : section === "updates" ? updatesView
    : section === "all" ? allView
    : section.startsWith("cat:") ? categoryView(section.slice(4))
    : sectionView;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same treatment as Finder/Photos. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col select-none">
        <div className="p-2.5 pb-1">
          <label className="flex items-center gap-1.5 rounded-lg bg-black/[0.06] dark:bg-white/10 px-2 py-1.5">
            <Search className="w-3.5 h-3.5 opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search"
              className="bg-transparent outline-none text-[13px] w-full placeholder:text-black/40 dark:placeholder:text-white/40" />
          </label>
        </div>
        <nav className="overflow-y-auto px-2.5 py-1.5 flex-1">
          {STORE_SECTIONS.map((s) => {
            const active = !detail && !q && (section === s.id || (s.id === "categories" && section.startsWith("cat:")));
            return (
              <button key={s.id} onClick={() => goSection(s.id)}
                className={`flex items-center gap-2.5 w-full text-left px-2 py-[5px] rounded-lg text-[13px] ${active ? "bg-black/[0.07] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/5"}`}>
                <s.G className="w-[18px] h-[18px] text-[#0A84FF] shrink-0" strokeWidth={1.9} />
                <span className="flex-1">{s.label}</span>
                {s.id === "updates" && pending.length > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF3B30] text-white text-[11px] font-semibold grid place-items-center">{pending.length}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="flex items-center gap-2.5 px-4 py-3 border-t border-black/5 dark:border-white/5">
          <Avatar size={30} />
          <span className="min-w-0">
            <span className="block text-[13px] font-medium leading-tight truncate">Rizqi</span>
            <span className="block text-[11px] opacity-55 leading-tight truncate">{ACCOUNT_EMAIL}</span>
          </span>
        </div>
      </aside>
      {/* Content */}
      <main className="flex-1 overflow-y-auto px-6 py-5 max-[640px]:px-3.5">
        {mainView}
      </main>
    </div>
  );
}
