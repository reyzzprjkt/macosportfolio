/* Persistence for the demo state (shared FS, Notes, Calendar, Trash).
   One versioned localStorage key holds everything the visitor can change, so
   the "Mac" remembers renames, new files, notes and events across reloads.
   Seeds/defaults live in code (constants) — a fresh visitor gets the curated
   demo, and "Reset demo data" (Settings → About, or `reset-demo` in Terminal)
   restores exactly this state. */
import dayjs from "dayjs";
import { FS_ROOT, ICLOUD_ROOT } from "@/constants/fs";
import { APP_INFO, ME, SOCIALS } from "@/constants/data";
import { STORE_APPS } from "@/components/apps/AppStore/catalog";

export const STORAGE_KEY = "rizqi-mac-state-v1";

export const clone = (x) => JSON.parse(JSON.stringify(x));

export const DEFAULT_NOTES = [
  { id: 1, folder: "Notes", body: "Portfolio ideas\n\nAdd guestbook app, animate dock, ship v2.\nFinder should feel like the REAL Finder.", updated: "2026-11-28" },
  { id: 2, folder: "Notes", body: "Client checklist\n\nBrief → wireframe → build → deploy → handover.", updated: "2026-11-26" },
  { id: 3, folder: "Ideas", body: "App ideas for this portfolio Mac\n\n• Guestbook\n• Mini games folder\n• Live weather via wttr.in", updated: "2026-11-24" },
];

/* Calendar seeds are relative to "today" so the demo always has nearby events.
   Once saved to localStorage they stay on those fixed dates (like real events). */
export function seedCalendarEvents() {
  const today = dayjs();
  const seed = {};
  seed[today.format("YYYY-MM-DD")] = [{ title: "Portfolio v2 kickoff", time: "15:00", cal: "Work" }];
  seed[today.add(2, "day").format("YYYY-MM-DD")] = [{ title: "Call with KirimAja", time: "10:00", cal: "Clients" }];
  seed[today.subtract(3, "day").format("YYYY-MM-DD")] = [{ title: "Deploy day 🚀", time: "09:00", cal: "Work" }];
  return seed;
}

/* The three demo files that start out in the Trash (names only — no FS nodes). */
export const DEFAULT_TRASH = ["old-logo-final-v2.png", "draft-portfolio-2024.zip", "Untitled-1.psd"]
  .map((name, i) => ({ id: `seed-${i}`, name, node: null, root: null, parentPath: null }));

/* Appearance / desktop preferences (Settings → Appearance + desktop widgets).
   accent holds a hex, or the special value "multicolor" (resolves to the
   system blue, like macOS Multicolor). highlight holds a hex or "accent"
   (follow the accent colour). folderColor holds a hex or "automatic".
   widgets maps each desktop widget id to its visibility. */
export const DEFAULT_PREFS = {
  lang: "en", // "en" | "id" — UI language (Settings → General → Language & Region)
  appearanceMode: "light", // "light" | "dark" | "auto" (auto = system)
  accent: "multicolor",
  highlight: "accent",
  widgetStyle: "default", // "default" | "dark" | "clear" | "tinted"
  folderColor: "automatic",
  sidebarSize: "medium", // "small" | "medium" | "large"
  tintWindows: false,
  menuBarBorder: false, // menu bar bottom divider (shadow) — off like newest macOS
  scrollBars: "auto", // "auto" | "scrolling" | "always"
  /* Lock Screen pane (Settings → Lock Screen). Defaults reproduce the
     behaviour the lock screen shipped with: password required as soon as
     Sleep begins, hint line shown, user photo + name shown. */
  lockRequireAfterSleep: "immediately", // "immediately" | "5min" | "1hr" | "never"
  lockShowHints: true,
  lockShowUser: true,
  /* Notifications pane (Settings → Notifications). Per-app "Allow
     notifications" flags, keyed by app id, read by the Notification
     Center: a disabled app's group never appears there. All default on
     (= the behaviour before the pane was wired). */
  notifAllow: { calendar: true, mail: true, messages: true, photos: true },
  widgets: { clock: true, calendar: true, weather: true, date: false, clockDigital: false },
};

/* Reminders seeds are relative to "today" so the demo always has something
   due now. The four items are the ones the old stub shipped with. */
export function seedReminders() {
  const today = dayjs();
  return {
    lists: [
      { id: "list-reminders", name: "Reminders", color: "#f59e0b" },
      { id: "list-work", name: "Work", color: "#3b82f6" },
    ],
    items: [
      { id: "rem-1", listId: "list-reminders", title: "Reply to client emails", done: false, due: today.format("YYYY-MM-DD") },
      { id: "rem-2", listId: "list-reminders", title: "Push portfolio v1", done: true, due: today.subtract(1, "day").format("YYYY-MM-DD") },
      { id: "rem-3", listId: "list-reminders", title: "Book coworking for Friday", done: false, due: today.add(2, "day").format("YYYY-MM-DD") },
      { id: "rem-4", listId: "list-reminders", title: "Invoice NusaShop project", done: false, due: today.add(4, "day").format("YYYY-MM-DD") },
      { id: "rem-5", listId: "list-work", title: "Follow up Telkom Akses", done: false, due: today.add(1, "day").format("YYYY-MM-DD") },
    ],
  };
}

/* Reminders slice: two lists + flat items. A bad payload falls back to the
   seed; items pointing at an unknown list are re-homed to the first list. */
function saneReminders(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  if (!Array.isArray(raw.lists) || !Array.isArray(raw.items)) return clone(fallback);
  const lists = raw.lists
    .filter((l) => l && typeof l.id === "string" && typeof l.name === "string" && l.name.trim())
    .map((l) => ({ id: l.id, name: l.name.slice(0, 40), color: typeof l.color === "string" && l.color ? l.color : "#f59e0b" }));
  if (lists.length === 0) return clone(fallback);
  const listIds = new Set(lists.map((l) => l.id));
  const items = raw.items
    .filter((it) => it && typeof it.id === "string" && typeof it.title === "string" && it.title.trim())
    .map((it) => ({
      id: it.id,
      listId: listIds.has(it.listId) ? it.listId : lists[0].id,
      title: it.title.slice(0, 200),
      done: it.done === true,
      due: typeof it.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(it.due) ? it.due : null,
    }));
  return { lists, items };
}

/* Contacts seeds: Rizqi's own card (from ME + SOCIALS in constants/data.js)
   plus clearly generic dummy contacts — no real people. Groups mirror the
   macOS sidebar: every contact also shows under "All Contacts". */
export const CONTACT_COLORS = ["#f59e0b", "#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#ec4899", "#14b8a6", "#f97316"];
export function seedContacts() {
  const wa = SOCIALS.find((s) => s.name === "WhatsApp");
  const gh = SOCIALS.find((s) => s.name === "GitHub");
  return {
    groups: [
      { id: "group-clients", name: "Clients" },
      { id: "group-work", name: "Work" },
      { id: "group-friends", name: "Friends" },
    ],
    contacts: [
      { id: "contact-me", name: ME.name, company: ME.title, phone: wa ? wa.handle : "", email: ME.email, address: "Ngoro, Jombang, Indonesia", birthday: "", notes: `${ME.tagline} Socials (dummy): ${SOCIALS.map((s) => `${s.name} ${s.handle}`).join(" · ")}`, color: CONTACT_COLORS[1], groupId: null },
      { id: "contact-nusashop", name: "NusaShop Client (dummy)", company: "NusaShop", phone: "+62 812-0000-0001", email: "hello@nusashop.example", address: "Jakarta, Indonesia", birthday: "", notes: "Storefront project — dummy case study contact.", color: CONTACT_COLORS[5], groupId: "group-clients" },
      { id: "contact-kirimaja", name: "KirimAja Client (dummy)", company: "KirimAja", phone: "+62 812-0000-0002", email: "ops@kirimaja.example", address: "Surabaya, Indonesia", birthday: "", notes: "Logistics dashboard project — dummy contact.", color: CONTACT_COLORS[0], groupId: "group-clients" },
      { id: "contact-sajirasa", name: "SajiRasa Client (dummy)", company: "SajiRasa", phone: "+62 812-0000-0003", email: "halo@sajirasa.example", address: "Jombang, Indonesia", birthday: "", notes: "Restaurant landing + ordering project — dummy contact.", color: CONTACT_COLORS[3], groupId: "group-clients" },
      { id: "contact-designer", name: "Demo Designer", company: "Freelance", phone: "+62 812-0000-0004", email: "designer@demo.example", address: "", birthday: "1998-05-17", notes: "Generic placeholder collaborator for design hand-offs.", color: CONTACT_COLORS[4], groupId: "group-work" },
      { id: "contact-developer", name: "Demo Developer", company: gh ? `GitHub · ${gh.handle}` : "Freelance", phone: "+62 812-0000-0005", email: "developer@demo.example", address: "", birthday: "", notes: "Generic placeholder collaborator for code reviews.", color: CONTACT_COLORS[2], groupId: "group-work" },
      { id: "contact-friend", name: "Sample Friend", company: "", phone: "+62 812-0000-0006", email: "friend@demo.example", address: "Jombang, Indonesia", birthday: "2000-01-01", notes: "Generic placeholder — replace with real contacts later.", color: CONTACT_COLORS[6], groupId: "group-friends" },
    ],
  };
}

/* Contacts slice: groups + flat contacts. Contacts pointing at an unknown
   group are re-homed to "All Contacts" (groupId null). */
function saneContacts(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  if (!Array.isArray(raw.groups) || !Array.isArray(raw.contacts)) return clone(fallback);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const groups = raw.groups
    .filter((g) => g && typeof g.id === "string" && typeof g.name === "string" && g.name.trim())
    .map((g) => ({ id: g.id, name: g.name.slice(0, 40) }));
  const groupIds = new Set(groups.map((g) => g.id));
  const contacts = raw.contacts
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim())
    .map((c, i) => ({
      id: c.id,
      name: c.name.slice(0, 80),
      company: str(c.company, 80),
      phone: str(c.phone, 40),
      email: str(c.email, 120),
      address: str(c.address, 200),
      birthday: /^\d{4}-\d{2}-\d{2}$/.test(c.birthday || "") ? c.birthday : "",
      notes: str(c.notes, 1000),
      color: typeof c.color === "string" && c.color ? c.color : CONTACT_COLORS[i % CONTACT_COLORS.length],
      groupId: groupIds.has(c.groupId) ? c.groupId : null,
    }));
  return { groups, contacts };
}

/* WhatsApp seeds: the same dummy cast as Messages/Contacts (the NusaShop,
   KirimAja and SajiRasa clients) plus Rizqi's field-tech group "Tim
   Lapangan" and a school-friends group. No real people, no real numbers —
   the chats are a simulation. Timestamps are relative to "now" so the
   list always shows fresh times; once saved they stay fixed, like real
   chats. Message shape: { id, me, sender?, text, ts (ISO), status?, quote? }
   — status only on Rizqi's own messages ("sent" | "delivered" | "read"). */
export function seedWhatsApp() {
  const now = dayjs();
  const at = (mins) => now.subtract(mins, "minute").toISOString();
  const msg = (id, me, text, mins, extra = {}) => ({ id, me, text, ts: at(mins), ...extra });
  return {
    chats: [
      {
        id: "wa-sinta", name: "Sinta — NusaShop", color: "#ec4899", group: false, pinned: false, muted: false, fav: true, unread: 2,
        messages: [
          msg("s1", false, "Pagi Rizqi! 🌞", 1500),
          msg("s2", true, "Pagi Sinta! Gimana kabarnya?", 1495, { status: "read" }),
          msg("s3", false, "Baik! Aku baru lihat update lookbook-nya, bagus banget 😍", 1490),
          msg("s4", true, "Makasih! Nanti aku kirim versi finalnya ya", 1488, { status: "read" }),
          msg("s5", false, "Siap. Oh iya, halaman koleksi barunya kapan bisa live?", 190),
          msg("s6", false, "Klien di grup pada nanya-nanya nih 😄", 185),
        ],
      },
      {
        id: "wa-lapangan", name: "Tim Lapangan", color: "#0ea5e9", group: true, pinned: true, muted: false, fav: false, unread: 3,
        members: ["Budi", "Dedi", "Andi"],
        messages: [
          msg("l1", false, "ODP di Ngoro yang kemarin putus sudah dicek?", 320, { sender: "Budi" }),
          msg("l2", false, "Sudah, kabelnya putus kena pohon tumbang", 315, { sender: "Dedi" }),
          msg("l3", true, "Oke, aku meluncur ke lokasi jam 10 ya", 310, { status: "read" }),
          msg("l4", false, "Siap, aku standby di titik kumpul", 130, { sender: "Andi" }),
          msg("l5", false, "Jangan lupa bawa OTDR sama splicer 🔧", 125, { sender: "Budi" }),
          msg("l6", false, "Dan jas hujan, langitnya mendung 😅", 120, { sender: "Dedi" }),
        ],
      },
      {
        id: "wa-bima", name: "Bima — KirimAja", color: "#3b82f6", group: false, pinned: false, muted: false, fav: false, unread: 0,
        messages: [
          msg("b1", false, "Dashboard demo was 🔥", 2900),
          msg("b2", true, "Glad the ops team liked it!", 2895, { status: "read" }),
          msg("b3", false, "Can we add a map view next sprint?", 2880),
          msg("b4", true, "Sure — I'll draft it this week 👍", 2870, { status: "read" }),
        ],
      },
      {
        id: "wa-rina", name: "Bu Rina — SajiRasa", color: "#f59e0b", group: false, pinned: false, muted: true, fav: false, unread: 1,
        messages: [
          msg("r1", false, "Website-nya bagus sekali, nak Rizqi!", 4400),
          msg("r2", true, "Terima kasih banyak, Bu 🙏", 4390, { status: "read" }),
          msg("r3", false, "Pesanan lewat WhatsApp naik dua kali lipat lho", 1600),
          msg("r4", false, "Nanti tolong tambahkan menu paket hemat ya", 65),
        ],
      },
      {
        id: "wa-teman-sma", name: "Teman SMA", color: "#a855f7", group: true, pinned: false, muted: false, fav: true, unread: 0,
        members: ["Fajar", "Galih", "Putra"],
        messages: [
          msg("t1", false, "Reuni jadi bulan depan?", 5800, { sender: "Fajar" }),
          msg("t2", false, "Jadi dong, udah booking tempatnya", 5790, { sender: "Galih" }),
          msg("t3", true, "Gas, aku ikut 🔥", 5780, { status: "read" }),
          msg("t4", false, "Foto bareng terakhir kita masih ada yang simpan?", 1500, { sender: "Putra" }),
          msg("t5", true, "Ada di Photos di Mac ini, album Jombang 😄", 1498, { status: "read" }),
        ],
      },
      {
        id: "wa-dimas", name: "Dimas — CatatUang", color: "#10b981", group: false, pinned: false, muted: false, fav: false, unread: 0,
        messages: [
          msg("d1", false, "Bro, fitur export CSV-nya udah bisa?", 7300),
          msg("d2", true, "Udah, tinggal klik Export di halaman laporan", 7290, { status: "read" }),
          msg("d3", false, "Mantap, makasih banyak 🙌", 7285),
        ],
      },
    ],
  };
}

/* WhatsApp slice: chats with their messages. Chats/messages failing
   validation are dropped; a payload with no valid chat re-seeds. */
function saneWhatsApp(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.chats)) return clone(fallback);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const chats = raw.chats
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim() && Array.isArray(c.messages))
    .map((c, ci) => ({
      id: c.id,
      name: c.name.slice(0, 80),
      color: typeof c.color === "string" && c.color ? c.color : CONTACT_COLORS[ci % CONTACT_COLORS.length],
      group: c.group === true,
      pinned: c.pinned === true,
      muted: c.muted === true,
      fav: c.fav === true,
      unread: Number.isFinite(c.unread) ? Math.max(0, Math.min(999, c.unread)) : 0,
      members: Array.isArray(c.members) ? c.members.filter((m) => typeof m === "string").map((m) => m.slice(0, 40)) : [],
      messages: c.messages
        .filter((m) => m && typeof m.id === "string" && typeof m.text === "string" && m.text.trim() && typeof m.ts === "string")
        .slice(-300)
        .map((m) => ({
          id: m.id,
          me: m.me === true,
          ...(typeof m.sender === "string" && m.sender ? { sender: m.sender.slice(0, 40) } : {}),
          text: m.text.slice(0, 2000),
          ts: m.ts,
          ...(m.me === true ? { status: ["sent", "delivered", "read"].includes(m.status) ? m.status : "read" } : {}),
          ...(m.quote && typeof m.quote === "object" && typeof m.quote.text === "string"
            ? { quote: { name: str(m.quote.name, 40) || "You", text: m.quote.text.slice(0, 300) } }
            : {}),
        })),
    }));
  if (chats.length === 0) return clone(fallback);
  return { chats };
}

/* Tips slice: just the ids of bookmarked tips (the tip catalogue itself is
   static content in the Tips app, like the TV catalogue). */
function saneTipsState(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.saved)) return clone(fallback);
  return { saved: [...new Set(raw.saved.filter((x) => typeof x === "string"))] };
}

export function defaultPersistedState() {
  return {
    fs: clone(FS_ROOT),
    icloud: clone(ICLOUD_ROOT),
    notes: clone(DEFAULT_NOTES),
    calendarEvents: seedCalendarEvents(),
    reminders: seedReminders(),
    contacts: seedContacts(),
    whatsapp: seedWhatsApp(),
    tipsState: { saved: [] },
    trash: clone(DEFAULT_TRASH),
    prefs: clone(DEFAULT_PREFS),
    photoFavs: [], // Photos favourites, by photo id (see apps.js PHOTO_ITEMS)
    /* App Store state: which catalog apps are "installed" on this Mac and
       which of those have an update waiting (ids from appStoreCatalog.js).
       Seeds mirror STORE_SEED_INSTALLED / STORE_SEED_UPDATES there: three
       pre-installed apps, two with pending updates (badge starts at 2). */
    storeState: {
      installed: ["things-3", "slack", "stray"],
      updates: ["things-3", "slack"],
    },
  };
}

/* Merge a saved prefs object over the defaults, key by key, so states saved
   before the prefs slice existed (or with partial prefs) still load. */
function sanePrefs(raw) {
  const d = clone(DEFAULT_PREFS);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return d;
  const out = { ...d };
  if (["en", "id"].includes(raw.lang)) out.lang = raw.lang;
  if (["light", "dark", "auto"].includes(raw.appearanceMode)) out.appearanceMode = raw.appearanceMode;
  if (typeof raw.accent === "string" && raw.accent) out.accent = raw.accent;
  if (typeof raw.highlight === "string" && raw.highlight) out.highlight = raw.highlight;
  if (["default", "dark", "clear", "tinted"].includes(raw.widgetStyle)) out.widgetStyle = raw.widgetStyle;
  if (typeof raw.folderColor === "string" && raw.folderColor) out.folderColor = raw.folderColor;
  if (["small", "medium", "large"].includes(raw.sidebarSize)) out.sidebarSize = raw.sidebarSize;
  if (typeof raw.tintWindows === "boolean") out.tintWindows = raw.tintWindows;
  if (typeof raw.menuBarBorder === "boolean") out.menuBarBorder = raw.menuBarBorder;
  if (["auto", "scrolling", "always"].includes(raw.scrollBars)) out.scrollBars = raw.scrollBars;
  if (["immediately", "5min", "1hr", "never"].includes(raw.lockRequireAfterSleep)) out.lockRequireAfterSleep = raw.lockRequireAfterSleep;
  if (typeof raw.lockShowHints === "boolean") out.lockShowHints = raw.lockShowHints;
  if (typeof raw.lockShowUser === "boolean") out.lockShowUser = raw.lockShowUser;
  if (raw.widgets && typeof raw.widgets === "object" && !Array.isArray(raw.widgets)) {
    out.widgets = { ...d.widgets };
    for (const k of Object.keys(d.widgets)) if (typeof raw.widgets[k] === "boolean") out.widgets[k] = raw.widgets[k];
  }
  if (raw.notifAllow && typeof raw.notifAllow === "object" && !Array.isArray(raw.notifAllow)) {
    out.notifAllow = { ...d.notifAllow };
    for (const k of Object.keys(d.notifAllow)) if (typeof raw.notifAllow[k] === "boolean") out.notifAllow[k] = raw.notifAllow[k];
  }
  return out;
}

/* App Store slice: two id lists, validated against the live catalog.
   Ids the catalog doesn't know are dropped — a state saved while the
   store carried the old fictional catalog holds only unknown ids, so
   when nothing known survives, re-seed with the starter state instead
   of leaving the store empty. Updates only make sense for installed
   apps, so drop any update id that isn't installed while loading. */
const KNOWN_STORE_IDS = new Set(STORE_APPS.map((a) => a.id));
function saneStoreState(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string"))] : null);
  const installedRaw = ids(raw.installed);
  const updatesRaw = ids(raw.updates);
  if (!installedRaw || !updatesRaw) return clone(fallback);
  const installed = installedRaw.filter((id) => KNOWN_STORE_IDS.has(id));
  if (installedRaw.length > 0 && installed.length === 0) return clone(fallback);
  return { installed, updates: updatesRaw.filter((id) => installed.includes(id)) };
}

const isDirTree = (x) => !!x && typeof x === "object" && x.t === "dir" && Array.isArray(x.kids);

/* File-system nodes can carry an `app` id (Applications-folder entries,
   media files with an "open with" target). A state saved while an app
   existed that has since been removed from the portfolio would otherwise
   leave a dead .app behind in Finder, so prune nodes that point at
   unknown app ids when loading. APP_INFO keys every app id. */
const KNOWN_APP_IDS = new Set(Object.keys(APP_INFO));
function pruneUnknownAppNodes(node) {
  if (!node || typeof node !== "object") return node;
  if (node.t === "dir" && Array.isArray(node.kids)) {
    node.kids = node.kids.filter((k) => !(k && k.app && !KNOWN_APP_IDS.has(k.app)));
    node.kids.forEach(pruneUnknownAppNodes);
  }
  return node;
}

/* Read + validate the saved state. Every slice falls back to its default when
   missing or corrupt, so a bad payload can never break the desktop. */
export function loadPersistedState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const d = defaultPersistedState();
    return {
      fs: isDirTree(data.fs) ? pruneUnknownAppNodes(data.fs) : d.fs,
      icloud: isDirTree(data.icloud) ? pruneUnknownAppNodes(data.icloud) : d.icloud,
      notes: Array.isArray(data.notes) ? data.notes : d.notes,
      calendarEvents: data.calendarEvents && typeof data.calendarEvents === "object" && !Array.isArray(data.calendarEvents) ? data.calendarEvents : d.calendarEvents,
      reminders: saneReminders(data.reminders, d.reminders),
      contacts: saneContacts(data.contacts, d.contacts),
      whatsapp: saneWhatsApp(data.whatsapp, d.whatsapp),
      tipsState: saneTipsState(data.tipsState, d.tipsState),
      trash: Array.isArray(data.trash) ? data.trash : d.trash,
      prefs: sanePrefs(data.prefs),
      photoFavs: Array.isArray(data.photoFavs) ? data.photoFavs.filter((x) => typeof x === "string") : d.photoFavs,
      storeState: saneStoreState(data.storeState, d.storeState),
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      fs: state.fsRoot,
      icloud: state.icloudRoot,
      notes: state.notes,
      calendarEvents: state.calendarEvents,
      reminders: state.reminders,
      contacts: state.contacts,
      whatsapp: state.whatsapp,
      tipsState: state.tipsState,
      trash: state.trashItems,
      prefs: state.prefs,
      photoFavs: state.photoFavs,
      storeState: state.storeState,
    }));
  } catch {
    /* storage full / private mode — the demo keeps working in memory */
  }
}

export function clearPersistedState() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}
