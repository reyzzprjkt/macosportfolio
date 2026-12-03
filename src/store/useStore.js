"use client";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import dayjs from "dayjs";
import { nodeAt } from "@/constants/fs";
import { TRACKS } from "@/constants/data";
import {
  clone, defaultPersistedState, loadPersistedState, savePersistedState, clearPersistedState,
} from "./persisted";

let zTop = 10;
let seq = 0;

const treeKey = (root) => (root === "icloud" ? "icloudRoot" : "fsRoot");
const today = () => dayjs().format("YYYY-MM-DD");

/* Locate a node and its parent inside a (draft or plain) tree by name path. */
function locate(tree, path) {
  if (!tree || !path || path.length === 0) return null;
  const node = nodeAt(tree, path);
  if (!node) return null;
  const parent = nodeAt(tree, path.slice(0, -1));
  if (!parent || parent.t !== "dir") return null;
  const index = (parent.kids || []).findIndex((k) => k.n === node.n);
  return index < 0 ? null : { parent, node, index };
}

const defaults = defaultPersistedState();

export const useStore = create(immer((set, get) => ({
  booted: false,
  windows: [], // {uid, appId, x,y,w,h, z, minimized, maximized}
  activeApp: "Finder",
  wallpaper: "monterey",
  dark: false,
  brightness: 100,
  wifi: true, bluetooth: true, focus: false, airdrop: true,
  launchpad: false, spotlight: false, controlCenter: false, notifCenter: false, contextMenu: null,
  /* Mission Control overlay (F3 / Ctrl+↑ / Launchpad tile): while on, the
     Win components render every window as a scaled thumbnail (transform
     only — window geometry in state is never touched). Not persisted. */
  missionControl: false,
  /* Menu bar state (not persisted): which dropdown is open, power overlay
     (null | "sleep" | "off"), Force Quit dialog, connected Wi-Fi network,
     and the Settings pane other UI asks Settings to open on. */
  mbMenu: null, powerState: null, forceQuitOpen: false,
  /* Set by boot(): this mount's lock screen is the power-on login window.
     LockScreen reads it to skip its fade-in (so the desktop never ghosts
     through after the boot screen) and clears it. Not persisted — every
     fresh page load boots again and re-locks. */
  bootLock: false,
  /* When Sleep began (ms epoch, not persisted). Wake-from-sleep compares
     it against prefs.lockRequireAfterSleep for the timed options
     ("5min" / "1hr"): a shorter sleep wakes straight to the desktop. */
  sleepSince: null,
  wifiNetwork: "Home Network", settingsPane: null,
  /* One-shot Finder navigation request (desktop "About Me" icon,
     Spotlight file results): {root, path, openFile?, select?, nonce} —
     path is the folder to show; openFile opens a file inside it, select
     merely selects an item inside it. Finder consumes it, then clears it. */
  finderRequest: null,
  /* One-shot "show this photo" / "open this note" requests (Spotlight):
     {id, nonce} — Photos / Notes consume them, then clear them. */
  photosRequest: null,
  notesRequest: null,
  /* One-shot "show this store app" request (Launchpad tiles of installed
     App Store apps): {id, nonce} — the App Store consumes it and opens
     that app's product page. Not persisted. */
  appStoreRequest: null,
  /* Which app the generic "About ⟨App⟩" panel (app id "aboutapp") is
     currently showing — set by the app-name menu before opening it. */
  aboutAppId: null,
  /* Shared music playback state — the single source of truth consumed by
     BOTH the Music app and the Control Center Now Playing tile. The audio
     engine + position ticker live in src/lib/player.js and react to these
     fields, so playback runs independently of any window being mounted.
     Not persisted: a reload starts paused on the first track. */
  npIndex: 0, npPlaying: false, npElapsed: 0,
  /* Notification Center groups dismissed this session (app ids). Kept out
     of the persisted slices on purpose — a reload brings them back. */
  ncCleared: [],

  /* ---- Shared, persisted demo state (single source of truth) ----
     fsRoot/icloudRoot: the virtual file system Finder AND Terminal operate on.
     notes / calendarEvents / trashItems persist to localStorage (see persisted.js). */
  hydrated: false,
  fsRoot: defaults.fs,
  icloudRoot: defaults.icloud,
  notes: defaults.notes,
  calendarEvents: defaults.calendarEvents,
  /* Reminders: { lists: [{id, name, color}], items: [{id, listId, title,
     done, due}] } — persisted like Notes. */
  reminders: defaults.reminders,
  /* Contacts: { groups: [{id, name}], contacts: [{id, name, company, phone,
     email, address, birthday, notes, color, groupId}] } — persisted. */
  contacts: defaults.contacts,
  /* WhatsApp: { chats: [{id, name, color, group, pinned, muted, fav,
     unread, members, messages: [{id, me, sender?, text, ts, status?,
     quote?}]}] } — persisted like Contacts. */
  whatsapp: defaults.whatsapp,
  /* Tips bookmarks: { saved: [tipId] } — persisted. */
  tipsState: defaults.tipsState,
  trashItems: defaults.trash, // [{id, name, node|null, root, parentPath}]
  /* Appearance & widget preferences (Settings → Appearance, desktop
     widgets). `dark` above stays the single EFFECTIVE appearance the app
     reads; Desktop derives it from prefs.appearanceMode (+ the OS
     preference in Auto) and writes it back here. */
  prefs: defaults.prefs,
  /* Photos favourites (photo ids from PHOTO_ITEMS in apps.js). */
  photoFavs: defaults.photoFavs,
  /* App Store install state: { installed: [ids], updates: [ids] } —
     ids from the store catalog (appStoreCatalog.js). Persisted. */
  storeState: defaults.storeState,

  set: (patch) => set((s) => { Object.assign(s, patch); }),
  /* Boot lands on the lock screen (login window), like a real Mac powering
     on — booted and powerState flip in the SAME update, so the desktop is
     never rendered unobstructed, not even for one frame. */
  boot: () => set((s) => { s.booted = true; s.powerState = "locked"; s.bootLock = true; }),

  /* Enter Sleep (black screen), stamping when it began for the timed
     "Require password" options. All Sleep entry points go through here. */
  goSleep: () => set((s) => { s.powerState = "sleep"; s.sleepSince = Date.now(); }),

  /* Wake from Sleep, honouring Settings → Lock Screen → "Require password
     after sleep…": "never" (and a timed option whose delay hasn't elapsed
     yet) returns straight to the desktop; anything else lands on the lock
     screen. The manual Lock Screen menu item never comes through here —
     it always locks. */
  wakeFromSleep: () => set((s) => {
    if (s.powerState !== "sleep") return;
    const mode = s.prefs.lockRequireAfterSleep;
    let lock = true;
    if (mode === "never") lock = false;
    else if (mode === "5min" || mode === "1hr") {
      const delay = mode === "5min" ? 5 * 60 * 1000 : 60 * 60 * 1000;
      lock = !s.sleepSince || Date.now() - s.sleepSince >= delay;
    }
    s.powerState = lock ? "locked" : null;
    s.sleepSince = null;
  }),

  /* Load the saved demo state once, on the client. Initial render uses the
     seed defaults (identical to the server render), then swaps in the saved
     state — so no hydration mismatch. */
  hydrate: () => {
    if (get().hydrated || typeof window === "undefined") return;
    const saved = loadPersistedState();
    set((s) => {
      s.hydrated = true;
      if (saved) {
        s.fsRoot = saved.fs;
        s.icloudRoot = saved.icloud;
        s.notes = saved.notes;
        s.calendarEvents = saved.calendarEvents;
        s.reminders = saved.reminders;
        s.contacts = saved.contacts;
        s.whatsapp = saved.whatsapp;
        s.tipsState = saved.tipsState;
        s.trashItems = saved.trash;
        s.prefs = saved.prefs;
        s.photoFavs = saved.photoFavs;
        s.storeState = saved.storeState;
      }
    });
  },

  /* Clear the storage key and restore every persisted slice to its seed. */
  resetDemoData: () => {
    clearPersistedState();
    const d = defaultPersistedState();
    set((s) => {
      s.fsRoot = d.fs;
      s.icloudRoot = d.icloud;
      s.notes = d.notes;
      s.calendarEvents = d.calendarEvents;
      s.reminders = d.reminders;
      s.contacts = d.contacts;
      s.whatsapp = d.whatsapp;
      s.tipsState = d.tipsState;
      s.trashItems = d.trash;
      s.prefs = d.prefs;
      s.photoFavs = d.photoFavs;
      s.storeState = d.storeState;
    });
  },

  /* Merge a patch into the prefs slice (appearance, accent, widgets…). */
  setPref: (patch) => set((s) => { Object.assign(s.prefs, patch); }),

  /* ---- Shared music playback controls (Music app + Control Center) ----
     Pure state transitions; src/lib/player.js turns them into audio and
     advances npElapsed while playing (auto-stepping at the track's end). */
  npToggle: () => set((s) => { s.npPlaying = !s.npPlaying; }),
  npStep: (d) => set((s) => {
    s.npIndex = (s.npIndex + d + TRACKS.length) % TRACKS.length;
    s.npElapsed = 0;
  }),
  npPick: (i) => set((s) => { s.npIndex = i; s.npElapsed = 0; }),
  npSeek: (sec) => set((s) => { s.npElapsed = Math.max(0, sec); }),

  /* ---- App Store install flow ----
     A fresh install lands on the latest version, so it also clears any
     pending update for that app. Updates only ever leave the list. */
  storeInstall: (id) => set((s) => {
    if (!s.storeState.installed.includes(id)) s.storeState.installed.push(id);
    s.storeState.updates = s.storeState.updates.filter((x) => x !== id);
  }),
  storeApplyUpdate: (id) => set((s) => {
    s.storeState.updates = s.storeState.updates.filter((x) => x !== id);
  }),
  storeApplyAllUpdates: () => set((s) => { s.storeState.updates = []; }),

  setNotes: (notes) => set((s) => { s.notes = notes; }),
  setReminders: (reminders) => set((s) => { s.reminders = reminders; }),
  setContacts: (contacts) => set((s) => { s.contacts = contacts; }),
  setWhatsApp: (whatsapp) => set((s) => { s.whatsapp = whatsapp; }),
  setTipsState: (tipsState) => set((s) => { s.tipsState = tipsState; }),
  setCalendarEvents: (updater) => set((s) => {
    s.calendarEvents = typeof updater === "function" ? updater(s.calendarEvents) : updater;
  }),

  /* ---- File-system mutations (shared by Finder and Terminal) ----
     All take root: "fs" | "icloud" and name paths (e.g. ["Users","rizqi",...]).
     They validate against current state first and return success. */

  fsRename: (root, path, newName) => {
    const name = (newName || "").trim();
    if (!name || name.includes("/")) return false;
    const tree = get()[treeKey(root)];
    const loc = locate(tree, path);
    if (!loc || loc.node.n === name) return false;
    if (loc.parent.kids.some((k, i) => i !== loc.index && k.n === name)) return false;
    set((s) => { const l = locate(s[treeKey(root)], path); if (l) { l.node.n = name; l.node.mod = today(); } });
    return true;
  },

  /* Move the node at srcPath into the directory at destDirPath (name kept). */
  fsMove: (root, srcPath, destDirPath) => {
    const tree = get()[treeKey(root)];
    const src = locate(tree, srcPath);
    const dest = nodeAt(tree, destDirPath);
    if (!src || !dest || dest.t !== "dir") return false;
    if (srcPath.join("/") === destDirPath.join("/")) return false;
    if (src.node.t === "dir" && (destDirPath.join("/") + "/").startsWith(srcPath.join("/") + "/")) return false; // into itself
    if ((dest.kids || []).some((k) => k.n === src.node.n)) return false;
    set((s) => {
      const t = s[treeKey(root)];
      const l = locate(t, srcPath);
      const d = nodeAt(t, destDirPath);
      if (!l || !d || d.t !== "dir") return;
      const [moved] = l.parent.kids.splice(l.index, 1);
      moved.mod = today();
      d.kids.push(moved);
    });
    return true;
  },

  /* Create a node inside the directory at parentPath. */
  fsCreate: (root, parentPath, node) => {
    const tree = get()[treeKey(root)];
    const parent = nodeAt(tree, parentPath);
    if (!parent || parent.t !== "dir" || !node || !node.n) return false;
    if ((parent.kids || []).some((k) => k.n === node.n)) return false;
    set((s) => {
      const p = nodeAt(s[treeKey(root)], parentPath);
      if (p && p.t === "dir") p.kids.push(clone(node));
    });
    return true;
  },

  /* Update a node's modified date (Terminal `touch` on an existing file). */
  fsTouch: (root, path) => {
    if (!locate(get()[treeKey(root)], path)) return false;
    set((s) => { const l = locate(s[treeKey(root)], path); if (l) l.node.mod = today(); });
    return true;
  },

  /* Remove the node at path and put it in the Trash (Finder "Move to Trash"
     and Terminal `rm` share this, so the Trash app + Dock icon stay in sync).
     The node snapshot is kept on the trash entry; Empty Trash drops it for good. */
  fsTrash: (root, path) => {
    const tree = get()[treeKey(root)];
    const loc = locate(tree, path);
    if (!loc) return false;
    const snapshot = clone(loc.node);
    const entry = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: loc.node.n,
      node: snapshot,
      root,
      parentPath: path.slice(0, -1),
    };
    set((s) => {
      const l = locate(s[treeKey(root)], path);
      if (l) l.parent.kids.splice(l.index, 1);
      s.trashItems.push(entry);
    });
    return true;
  },

  openApp: (appId, meta) => {
    const s = get();
    const existing = s.windows.find((w) => w.appId === appId);
    set((st) => {
      st.activeApp = meta?.title || appId;
      st.launchpad = false; st.spotlight = false; st.missionControl = false;
      if (existing) {
        const w = st.windows.find((w) => w.appId === appId);
        w.minimized = false; w.z = ++zTop;
        /* Remember the name this window speaks for in the menu bar (the
           About panel borrows its target app's name) so closeApp can hand
           focus to the right app when a window above/below it closes. */
        w.title = meta?.title || w.title || appId;
      } else {
        const off = (seq++ % 6) * 28;
        st.windows.push({
          uid: `${appId}-${Date.now()}`, appId, title: meta?.title || appId,
          x: 120 + off, y: 70 + off,
          w: meta?.w || 760, h: meta?.h || 500,
          z: ++zTop, minimized: false, maximized: false,
        });
      }
    });
  },
  /* Closing a window keeps the menu bar honest (real macOS behaviour):
     if the closed window had focus, focus passes to the next topmost
     window and the menu bar names THAT app; when the LAST window goes,
     the active app falls back to the default, Finder. Closing a window
     that did not have focus never changes the active app. */
  closeApp: (uid) => set((s) => {
    const closing = s.windows.find((w) => w.uid === uid);
    if (!closing) return;
    const topVisible = (list) => list.filter((w) => !w.minimized)
      .reduce((top, w) => (!top || w.z > top.z ? w : top), null);
    const wasFocused = topVisible(s.windows)?.uid === uid;
    s.windows = s.windows.filter((w) => w.uid !== uid);
    if (s.windows.length === 0) { s.activeApp = "Finder"; return; }
    if (!wasFocused) return;
    /* Prefer the next visible window; if only minimized windows remain,
       their app still becomes active (its windows stay minimized). */
    const next = topVisible(s.windows)
      || s.windows.reduce((top, w) => (!top || w.z > top.z ? w : top), null);
    s.activeApp = next?.title || "Finder";
  }),
  focusApp: (uid, title) => set((s) => {
    const w = s.windows.find((w) => w.uid === uid);
    if (w) { w.z = ++zTop; w.minimized = false; w.title = title || w.title; }
    s.activeApp = title;
  }),
  minimizeApp: (uid) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w) w.minimized = true; }),
  toggleMax: (uid) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w) { w.maximized = !w.maximized; w.z = ++zTop; } }),
  moveWindow: (uid, x, y) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w && !w.maximized) { w.x = x; w.y = y; } }),
  resizeWindow: (uid, wdt, hgt) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w && !w.maximized) { w.w = Math.max(360, wdt); w.h = Math.max(260, hgt); } }),
  emptyTrash: () => set((s) => { s.trashItems = []; }),
})));

/* Persist the demo state to localStorage whenever one of its slices changes
   (debounced, client-only, and only after hydration so we never overwrite a
   saved state with the seed defaults before it has been loaded). */
if (typeof window !== "undefined") {
  let timer = null;
  let last = null;
  useStore.subscribe((state) => {
    if (!state.hydrated) return;
    const slices = [state.fsRoot, state.icloudRoot, state.notes, state.calendarEvents, state.reminders, state.contacts, state.whatsapp, state.tipsState, state.trashItems, state.prefs, state.photoFavs, state.storeState];
    if (last && slices.every((v, i) => v === last[i])) return;
    last = slices;
    clearTimeout(timer);
    timer = setTimeout(() => savePersistedState(useStore.getState()), 200);
  });
}
