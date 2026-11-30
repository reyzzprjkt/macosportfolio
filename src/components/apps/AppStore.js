"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Star } from "lucide-react";
import Avatar from "@/components/Avatar";
import { ACCOUNT_EMAIL } from "@/constants/data";
import {
  STORE_APPS, STORE_SECTIONS, STORE_CATEGORIES, STORE_HERO, STORE_STORIES,
  STORE_BEST_NEW, STORE_SEED_INSTALLED, STORE_SEED_UPDATES,
  storeAppById, storeAppsBySection, storeAppsByCategory,
} from "./appStoreCatalog";

/* ================= App Store =================
   A working little storefront modelled on the Mac App Store: floating
   sidebar (Discover / Arcade / Create / Work / Play / Develop /
   Categories / Updates), editorial Discover page, chart-style category
   lists, live search, and a product page per app. Install state comes
   from the persisted storeState slice (seeded for a fresh visitor). */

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

/* The GET / OPEN pill. Commit 1 renders it from the seed state; the
   install flow (progress → OPEN, persisted) is wired in the store
   actions — see GetButton in this file's detail/updates code paths. */
function GetPill({ app, installed }) {
  const label = installed ? "OPEN" : app.price === "Gratis" ? "GET" : app.price;
  return (
    <span className="px-4 py-1 rounded-full bg-black/[0.06] dark:bg-white/10 text-[#0A84FF] text-xs font-bold tracking-wide shrink-0">
      {label}
    </span>
  );
}

/* One app row (icon · name · subtitle · GET pill), optionally ranked. */
function AppRow({ app, rank, installed, onOpen, last }) {
  return (
    <button onClick={() => onOpen(app.id)} className={`flex items-center gap-3 w-full text-left py-2.5 ${last ? "" : "border-b border-black/5 dark:border-white/5"}`}>
      {rank != null && <span className="w-5 text-center text-sm font-semibold opacity-50 shrink-0">{rank}</span>}
      <StoreIcon app={app} size={44} radius={10} />
      <span className="flex-1 min-w-0">
        <span className="block font-medium truncate">{app.name}</span>
        <span className="block text-xs opacity-60 truncate">{app.subtitle}</span>
      </span>
      <GetPill app={app} installed={installed} />
    </button>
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

export function AppStore() {
  const [section, setSection] = useState("discover"); // discover|arcade|create|work|play|develop|categories|updates|all|cat:<name>
  const [detailId, setDetailId] = useState(null);
  const [query, setQuery] = useState("");

  const installedSeed = STORE_SEED_INSTALLED;
  const pendingSeed = STORE_SEED_UPDATES;
  const openDetail = (id) => setDetailId(id);
  const goSection = (id) => { setSection(id); setDetailId(null); setQuery(""); };

  const q = query.trim().toLowerCase();
  const results = useMemo(() => (!q ? [] : STORE_APPS.filter((a) =>
    [a.name, a.subtitle, a.category, a.developer].join(" ").toLowerCase().includes(q))), [q]);

  const detail = detailId ? storeAppById(detailId) : null;

  /* ---------- main views ---------- */
  const renderRows = (apps, ranked) => apps.map((a, i) => (
    <AppRow key={a.id} app={a} rank={ranked ? i + 1 : undefined}
      installed={installedSeed.includes(a.id)} onOpen={openDetail} last={i === apps.length - 1} />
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
          <AppRow key={a.id} app={a} installed={installedSeed.includes(a.id)} onOpen={openDetail} last={i >= arr.length - 2} />
        ))}
      </div>
      <h3 className="text-[17px] font-bold mt-7 mb-1">Top Charts</h3>
      <div className="grid grid-cols-2 gap-x-7 max-[760px]:grid-cols-1">
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">TOP FREE</div>
          {[...STORE_APPS].filter((a) => a.price === "Gratis")
            .sort((a, b) => parseFloat(b.ratingsCount) - parseFloat(a.ratingsCount)).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} installed={installedSeed.includes(a.id)} onOpen={openDetail} last={i === arr.length - 1} />)}
        </div>
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">TOP PAID</div>
          {[...STORE_APPS].filter((a) => a.price !== "Gratis")
            .sort((a, b) => b.rating - a.rating).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} installed={installedSeed.includes(a.id)} onOpen={openDetail} last={i === arr.length - 1} />)}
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

  const updatesView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">Updates</h3>
      {pendingSeed.length > 0 ? (
        <>
          <p className="text-xs opacity-60 mb-2">{pendingSeed.length} update{pendingSeed.length > 1 ? "s are" : " is"} ready to install.</p>
          {pendingSeed.map((id) => storeAppById(id)).map((a, i, arr) => (
            <div key={a.id} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-black/5 dark:border-white/5" : ""}`}>
              <StoreIcon app={a} size={44} radius={10} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{a.name}</span>
                <span className="block text-xs opacity-60 truncate">Version {a.version} · {a.whatsNew}</span>
              </span>
              <span className="px-4 py-1 rounded-full bg-black/[0.06] dark:bg-white/10 text-[#0A84FF] text-xs font-bold tracking-wide shrink-0">UPDATE</span>
            </div>
          ))}
        </>
      ) : <p className="text-sm opacity-60">All apps are up to date.</p>}
      <div className="text-xs font-semibold opacity-50 mt-6 mb-1">RECENTLY UPDATED</div>
      {installedSeed.filter((id) => !pendingSeed.includes(id)).map((id) => storeAppById(id)).map((a) => (
        <div key={a.id} className="flex items-center gap-3 py-2.5">
          <StoreIcon app={a} size={44} radius={10} />
          <span className="flex-1 min-w-0">
            <span className="block font-medium truncate">{a.name}</span>
            <span className="block text-xs opacity-60">Version {a.version} · Up to date</span>
          </span>
        </div>
      ))}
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

  /* Product page skeleton (header + description); the full page —
     stats strip, screenshots, What's New, reviews — lands with the
     install-flow commit. */
  const detailView = detail && (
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
        </div>
        <span className="mt-2"><GetPill app={detail} installed={installedSeed.includes(detail.id)} /></span>
      </div>
      <div className="flex items-center gap-1.5 mt-4 text-sm">
        <span className="font-semibold">{detail.rating.toFixed(1)}</span>
        <span className="flex text-amber-400">
          {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-3.5 h-3.5" fill={i <= Math.round(detail.rating) ? "currentColor" : "none"} />)}
        </span>
        <span className="opacity-60 text-xs">· {detail.ratingsCount} Ratings · {detail.category}</span>
      </div>
      <p className="text-sm leading-relaxed mt-4 opacity-90">{detail.description}</p>
    </div>
  );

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
                {s.id === "updates" && pendingSeed.length > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF3B30] text-white text-[11px] font-semibold grid place-items-center">{pendingSeed.length}</span>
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
