"use client";
import {
  Palette, Rocket, Target, Waves, Car, Swords, Star, Crown, Clapperboard,
  Music, ClipboardList, Wallet, Mic, Film, Podcast, Type, GitBranch,
  FlaskConical, Compass, Gamepad2, Paintbrush, Briefcase, LayoutGrid,
  ArrowDownToLine, Code2, CheckCircle2, Camera,
} from "lucide-react";

/* ================= App Store catalog =================
   The store's entire inventory is fictional-but-plausible and fully
   self-contained: icons are gradient tiles with a Lucide glyph, and the
   "screenshots" on a product page are CSS mock-UIs (see MockShot in
   AppStore.js) — no external images anywhere, like the rest of the sim.
   `section` is the sidebar shelf the app belongs to (Arcade / Create /
   Work / Play / Develop); `category` is the fine-grained App Store
   category used by the Categories index and the product-page stats. */

export const STORE_SECTIONS = [
  { id: "discover", label: "Discover", G: Compass },
  { id: "arcade", label: "Arcade", G: Gamepad2 },
  { id: "create", label: "Create", G: Paintbrush },
  { id: "work", label: "Work", G: Briefcase },
  { id: "play", label: "Play", G: Rocket },
  { id: "develop", label: "Develop", G: Code2 },
  { id: "categories", label: "Categories", G: LayoutGrid },
  { id: "updates", label: "Updates", G: ArrowDownToLine },
];

export const CATEGORY_ICONS = {
  "Graphics & Design": Palette,
  "Developer Tools": Code2,
  "Productivity": CheckCircle2,
  "Music": Music,
  "Photo & Video": Camera,
  "Games": Gamepad2,
  "Finance": Wallet,
  "Entertainment": Clapperboard,
};

/* First-run state: three apps come pre-installed on this Mac, and two of
   them have an update waiting — so the Updates badge starts at 2.
   persisted.js seeds the same ids into the persisted storeState slice
   (keep the two in sync). */
export const STORE_SEED_INSTALLED = ["focusflow", "waveforms", "deploykit"];
export const STORE_SEED_UPDATES = ["focusflow", "deploykit"];

export const STORE_APPS = [
  {
    id: "pixelforge", name: "PixelForge", subtitle: "Photo & Design Studio",
    section: "create", category: "Graphics & Design", developer: "PixelForge Labs",
    rating: 4.9, ratingsCount: "86K", price: "Rp 499.000", size: "412 MB", age: "4+", language: "EN",
    version: "5.2.0", icon: { g: "from-blue-400 to-purple-500", G: Palette }, shot: "editor",
    description: "PixelForge is a fast, friendly design studio for posters, thumbnails and full brand kits. Work with layers, masks and one-click background removal, then export for print or every social size at once. Everything runs locally — your files never leave this Mac.",
    whatsNew: "Version 5.2 adds AI-free smart select (it is just really good edge detection), HEIF export, and a long list of polish for the layers panel.",
    reviews: [
      { author: "Sari W.", stars: 5, title: "Replaced two subscriptions", text: "I make all my warung's promo posters in this now. Fast even on an old MacBook." },
      { author: "Bimo P.", stars: 5, title: "Layers done right", text: "The masking tools feel like the expensive apps. Export presets are a lifesaver." },
    ],
  },
  {
    id: "deploykit", name: "DeployKit", subtitle: "Ship Apps Without the Drama",
    section: "develop", category: "Developer Tools", developer: "DeployKit Inc.",
    rating: 4.8, ratingsCount: "21K", price: "Gratis", size: "48 MB", age: "4+", language: "EN",
    version: "3.2.1", icon: { g: "from-sky-400 to-blue-600", G: Rocket }, shot: "code",
    description: "DeployKit watches your project, builds it, and ships it to your server or static host with one click — or one keyboard shortcut. Rollbacks are one more click, and every deploy gets a readable log your future self will thank you for.",
    whatsNew: "Version 3.2 adds monorepo detection, per-branch preview URLs, and much faster incremental builds.",
    reviews: [
      { author: "Dimas A.", stars: 5, title: "Deploy day is boring now", text: "Boring is the highest compliment for a deploy tool. It just works, every time." },
      { author: "Rani K.", stars: 4, title: "Great logs", text: "When something fails I actually understand why. Docking one star for the icon. Kidding — five stars of utility." },
    ],
  },
  {
    id: "focusflow", name: "FocusFlow", subtitle: "Deep Work, Gentle Timers",
    section: "work", category: "Productivity", developer: "FocusFlow Studio",
    rating: 4.7, ratingsCount: "154K", price: "Gratis", size: "36 MB", age: "4+", language: "EN",
    version: "2.4.0", icon: { g: "from-emerald-400 to-teal-600", G: Target }, shot: "dash",
    description: "FocusFlow pairs a calm Pomodoro timer with a distraction shield that silences the noisy stuff while you work. Sessions sync into a weekly rhythm report that shows — gently — where your hours actually went.",
    whatsNew: "Version 2.4 brings a redesigned rhythm report, custom break lengths, and a widget for your desktop.",
    reviews: [
      { author: "Putri M.", stars: 5, title: "Finished my thesis with this", text: "The gentle nudges work better than guilt. The weekly report is weirdly motivating." },
      { author: "Andi S.", stars: 4, title: "Calm and effective", text: "Wish it had calendar sync, but as a focus timer nothing beats it." },
    ],
  },
  {
    id: "waveforms", name: "WaveForms", subtitle: "Pocket Music Studio",
    section: "create", category: "Music", developer: "WaveForms Audio",
    rating: 4.6, ratingsCount: "67K", price: "Rp 149.000", size: "210 MB", age: "4+", language: "EN",
    version: "4.0.2", icon: { g: "from-rose-400 to-orange-400", G: Waves }, shot: "player",
    description: "WaveForms turns sketches of melodies into full tracks: a piano roll that feels like paper, a drum grid with swing, and a shelf of warm synths. Record, chop and mix without ever opening a manual.",
    whatsNew: "Version 4.0 adds the new tape-echo effect, MIDI learn for any knob, and autosave that has saved many, many sessions.",
    reviews: [
      { author: "Galih R.", stars: 5, title: "My sketchbook for songs", text: "Every track I release started as a 2 a.m. WaveForms sketch." },
      { author: "Nadia F.", stars: 4, title: "Warm synths", text: "The built-in sounds are genuinely good. Export to stems would make it perfect." },
    ],
  },
  {
    id: "turbokart", name: "TurboKart GP", subtitle: "Arcade Racing Mayhem",
    section: "arcade", category: "Games", developer: "Saka Racing",
    rating: 4.5, ratingsCount: "230K", price: "Gratis", size: "1.2 GB", age: "9+", language: "EN",
    version: "7.1.0", icon: { g: "from-amber-400 to-red-500", G: Car }, shot: "game",
    description: "Twelve karts, zero respect for physics, and a banana economy that has ended friendships. Race the Grand Prix, unlock ridiculous hats for your driver, and chase ghosts of your best laps.",
    whatsNew: "Version 7.1 adds the Ngoro Circuit — a sunset sprint past rice fields and one very confident goat. Plus split-screen for two players.",
    reviews: [
      { author: "Raka D.", stars: 5, title: "The goat got me", text: "Lost a race because of the goat on the Ngoro track. 10/10 would lose again." },
      { author: "Intan L.", stars: 4, title: "Party essential", text: "Split-screen nights sorted. Controls are perfect on a controller." },
    ],
  },
  {
    id: "dungeon-delve", name: "Dungeon Delve", subtitle: "A Cozy Roguelike Crawl",
    section: "arcade", category: "Games", developer: "Arka Interactive",
    rating: 4.8, ratingsCount: "45K", price: "Rp 119.000", size: "640 MB", age: "12+", language: "EN",
    version: "2.0.0", icon: { g: "from-violet-500 to-purple-700", G: Swords }, shot: "game",
    description: "A roguelike that respects your evening: procedurally generated dungeons, turn-based fights you can finish over coffee, and a campfire hub where your party actually remembers you. Death is a story, not a punishment.",
    whatsNew: "The 2.0 update doubles the dungeon, adds the Lantern Knight class, and introduces cozy mode — same crawl, softer stakes.",
    reviews: [
      { author: "Yusuf H.", stars: 5, title: "One more run…", text: "Said that at 9 p.m. It is now 1 a.m. Send help and snacks." },
      { author: "Maya T.", stars: 5, title: "Cozy mode is genius", text: "All the atmosphere, none of the stress. My favourite game this year." },
    ],
  },
  {
    id: "starfall", name: "Starfall Defender", subtitle: "Tower Defense Among Stars",
    section: "arcade", category: "Games", developer: "Arka Interactive",
    rating: 4.4, ratingsCount: "98K", price: "Gratis", size: "380 MB", age: "9+", language: "EN",
    version: "1.9.3", icon: { g: "from-indigo-400 to-blue-700", G: Star }, shot: "game",
    description: "Build orbital defenses along the shipping lanes of a crumbling empire. Forty handcrafted sectors, towers that combine into stranger towers, and a story told in intercepted radio chatter.",
    whatsNew: "Version 1.9 adds the Frozen Belt campaign and a much-requested fast-forward button.",
    reviews: [
      { author: "Fajar N.", stars: 4, title: "Great on the train", text: "One sector per stop. The combined towers keep it fresh." },
      { author: "Laras P.", stars: 5, title: "Story snuck up on me", text: "Came for tower defense, stayed for the radio drama." },
    ],
  },
  {
    id: "chesscraft", name: "ChessCraft", subtitle: "Chess, But Make It Magic",
    section: "arcade", category: "Games", developer: "Papan Labs",
    rating: 4.7, ratingsCount: "33K", price: "Rp 79.000", size: "150 MB", age: "4+", language: "EN",
    version: "3.5.1", icon: { g: "from-neutral-500 to-neutral-800", G: Crown }, shot: "game",
    description: "Classic chess in an enchanted workshop: pieces carved from starlight, an AI coach that explains instead of scolding, and daily puzzles that remix the rules in small, delightful ways.",
    whatsNew: "Version 3.5 adds four-player chaos mode and a gentler beginner ladder.",
    reviews: [
      { author: "Bambang S.", stars: 5, title: "Taught my kids chess", text: "The coach explains moves like a patient uncle. Wonderful." },
      { author: "Citra D.", stars: 4, title: "Beautiful board", text: "Prettiest chess app on the store, and the puzzles are clever." },
    ],
  },
  {
    id: "lumenedit", name: "LumenEdit", subtitle: "Pro Video, Zero Timeline Pain",
    section: "create", category: "Photo & Video", developer: "Lumen Works",
    rating: 4.8, ratingsCount: "112K", price: "Rp 349.000", size: "890 MB", age: "4+", language: "EN",
    version: "6.3.0", icon: { g: "from-fuchsia-400 to-pink-600", G: Clapperboard }, shot: "editor",
    description: "A video editor built for people who think in stories, not tracks. Magnetic timeline, colour tools borrowed from cinema, captions that write themselves from your audio, and exports that finish before your coffee does.",
    whatsNew: "Version 6.3 adds auto-captions in 12 languages (including Bahasa Indonesia), vertical-video reframing, and faster exports on Apple silicon.",
    reviews: [
      { author: "Dewi A.", stars: 5, title: "Captions alone are worth it", text: "Auto-captions in Bahasa that are actually accurate. My edit time halved." },
      { author: "Reza F.", stars: 5, title: "Timeline that makes sense", text: "Moved my whole channel workflow here in a weekend." },
    ],
  },
  {
    id: "beatlab", name: "BeatLab", subtitle: "Loops, Pads & Happy Accidents",
    section: "create", category: "Music", developer: "BeatLab Audio",
    rating: 4.6, ratingsCount: "54K", price: "Rp 799.000", size: "1.1 GB", age: "4+", language: "EN",
    version: "8.0.1", icon: { g: "from-cyan-400 to-sky-600", G: Music }, shot: "player",
    description: "A loop laboratory for beatmakers: 16 pressure-sensitive pads, a step sequencer with probability, and a crate of sampled drums recorded in real rooms. Sketch a beat in minutes, arrange it into a song in an hour.",
    whatsNew: "Version 8.0 adds probability sequencing, per-pad swing, and a crate of gamelan one-shots recorded in Yogyakarta.",
    reviews: [
      { author: "Ilham B.", stars: 5, title: "Gamelan pack!!", text: "Finally, local sounds sampled with love. Instant buy energy." },
      { author: "Sinta R.", stars: 4, title: "Fastest sketches ever", text: "Idea to loop in under a minute. Arrangement view could be deeper." },
    ],
  },
  {
    id: "planara", name: "Planara", subtitle: "Projects That Plan Themselves",
    section: "work", category: "Productivity", developer: "Planara BV",
    rating: 4.5, ratingsCount: "78K", price: "Gratis", size: "64 MB", age: "4+", language: "EN",
    version: "4.7.2", icon: { g: "from-blue-400 to-indigo-500", G: ClipboardList }, shot: "dash",
    description: "Planara turns a brain-dump into a board: type your mess, and it groups, orders and schedules it into a plan you can actually follow. Boards, timelines and a weekly review that writes itself.",
    whatsNew: "Version 4.7 adds the brain-dump inbox, recurring projects, and offline mode for cabin Wi-Fi situations.",
    reviews: [
      { author: "Wulan G.", stars: 5, title: "My second brain, but tidier", text: "I dump, it plans. Our whole studio runs on Planara boards now." },
      { author: "Eko J.", stars: 4, title: "Freelancer friendly", text: "Client work, invoices, deadlines — one board each. Clean and quick." },
    ],
  },
  {
    id: "ledgerly", name: "Ledgerly", subtitle: "Money In, Money Out, No Tears",
    section: "work", category: "Finance", developer: "Ledgerly Finance",
    rating: 4.7, ratingsCount: "190K", price: "Gratis", size: "42 MB", age: "4+", language: "EN",
    version: "5.5.0", icon: { g: "from-green-400 to-emerald-600", G: Wallet }, shot: "chart",
    description: "A personal finance ledger that speaks human: log spending in two taps, see where the month went in one honest chart, and get a nudge before a subscription quietly renews. Your data stays on your Mac.",
    whatsNew: "Version 5.5 adds e-wallet import, shared household books, and the famous 'where did it go' chart, now with receipts.",
    reviews: [
      { author: "Fitri H.", stars: 5, title: "Found my leak", text: "It was coffee. It was always coffee. Now I budget for coffee on purpose." },
      { author: "Agus P.", stars: 5, title: "No account needed", text: "Local-only data sold me. The renewal nudges saved me twice." },
    ],
  },
  {
    id: "meetnote", name: "MeetNote", subtitle: "Meetings That Write Themselves",
    section: "work", category: "Productivity", developer: "Suara Labs",
    rating: 4.6, ratingsCount: "27K", price: "Rp 99.000", size: "58 MB", age: "4+", language: "EN",
    version: "2.1.4", icon: { g: "from-orange-400 to-amber-500", G: Mic }, shot: "dash",
    description: "MeetNote records, transcribes and summarises your calls on-device — decisions and action items land in a tidy note before you've even closed the laptop. Bahasa Indonesia and English, mixed mid-sentence, handled fine.",
    whatsNew: "Version 2.1 adds speaker labels for up to 6 people and one-click action-item export to Reminders.",
    reviews: [
      { author: "Hendra K.", stars: 5, title: "Code-switching? No problem", text: "Our calls jump between Bahasa and English constantly. Transcripts stay accurate." },
      { author: "Yuni S.", stars: 4, title: "Minutes in minutes", text: "The summary is 90% of what I'd write. I just fix names and send." },
    ],
  },
  {
    id: "cinescope", name: "CineScope", subtitle: "Track Every Film You Love",
    section: "play", category: "Entertainment", developer: "CineScope Media",
    rating: 4.5, ratingsCount: "143K", price: "Gratis", size: "96 MB", age: "12+", language: "EN",
    version: "3.9.0", icon: { g: "from-red-400 to-rose-600", G: Film }, shot: "media",
    description: "Your film diary, watchlist and 'what should we watch tonight' referee. Log what you've seen, rate it your way, and let CineScope settle the Friday-night debate with everyone's taste combined.",
    whatsNew: "Version 3.9 adds group watchlists, a spoiler shield for new releases, and festival season collections.",
    reviews: [
      { author: "Nanda V.", stars: 5, title: "Ended the Friday debate", text: "We feed it our lists, it picks. Peace in our household at last." },
      { author: "Rio M.", stars: 4, title: "Lovely diary", text: "Logging films feels like collecting stamps. In a good way." },
    ],
  },
  {
    id: "podbay", name: "PodBay", subtitle: "Podcasts, Beautifully Shelved",
    section: "play", category: "Entertainment", developer: "PodBay Co",
    rating: 4.7, ratingsCount: "88K", price: "Gratis", size: "54 MB", age: "4+", language: "EN",
    version: "6.0.3", icon: { g: "from-purple-400 to-violet-600", G: Podcast }, shot: "player",
    description: "A podcast player that treats your queue like a bookshelf: chapters you can see, silence trimming that respects jokes, and downloads that just happen before your commute. No account, no feed anxiety.",
    whatsNew: "Version 6.0 adds visible chapters, per-show playback speed memory, and a sleep timer that fades out gently.",
    reviews: [
      { author: "Bayu T.", stars: 5, title: "Commute essential", text: "Downloads are always ready, silence trim is magic on talk shows." },
      { author: "Ayu L.", stars: 5, title: "So calm to use", text: "Every other player shouts. This one shelves. Perfect." },
    ],
  },
  {
    id: "wordquest", name: "WordQuest", subtitle: "A New Word Puzzle Every Day",
    section: "play", category: "Games", developer: "Kata Studio",
    rating: 4.8, ratingsCount: "210K", price: "Gratis", size: "88 MB", age: "4+", language: "EN",
    version: "4.4.4", icon: { g: "from-lime-400 to-green-600", G: Type }, shot: "game",
    description: "One handcrafted word puzzle every morning, in English or Bahasa Indonesia: crosswords that zigzag, anagram towers, and a streak calendar you'll protect with your life. Five minutes, zero ads, all brain.",
    whatsNew: "Version 4.4 adds Bahasa anagram towers and a gentle mode that never lets a streak die on a busy day.",
    reviews: [
      { author: "Sri D.", stars: 5, title: "Streak: 214 days", text: "My morning coffee has a partner now. The Bahasa puzzles are superb." },
      { author: "Tomi W.", stars: 5, title: "No ads, just words", text: "A daily ritual. Gentle mode saved my streak during harvest season." },
    ],
  },
  {
    id: "gitscope", name: "GitScope", subtitle: "Git History, Finally Visual",
    section: "develop", category: "Developer Tools", developer: "Scope Tools",
    rating: 4.9, ratingsCount: "39K", price: "Rp 199.000", size: "72 MB", age: "4+", language: "EN",
    version: "2.8.0", icon: { g: "from-orange-500 to-red-500", G: GitBranch }, shot: "code",
    description: "GitScope draws your repository the way you imagine it: branches as rivers, merges as confluences, and a time machine slider that replays how the code grew. Blame, bisect and cherry-pick without touching the terminal — unless you want to.",
    whatsNew: "Version 2.8 adds the time-machine replay, worktree support, and a blame view that reads like a story.",
    reviews: [
      { author: "Fikri Z.", stars: 5, title: "I finally SEE git", text: "Explained branches to my junior with this in five minutes. Five!" },
      { author: "Mega C.", stars: 5, title: "Beautiful and deep", text: "Pretty enough for demos, powerful enough for daily work." },
    ],
  },
  {
    id: "apibench", name: "APIBench", subtitle: "Poke APIs. See What Breaks.",
    section: "develop", category: "Developer Tools", developer: "Benchworks",
    rating: 4.7, ratingsCount: "18K", price: "Gratis", size: "39 MB", age: "4+", language: "EN",
    version: "1.6.2", icon: { g: "from-teal-400 to-cyan-600", G: FlaskConical }, shot: "code",
    description: "A cheerful workbench for HTTP: save requests in collections, chain responses into the next call, and diff two responses side by side when the API swears nothing changed. Environments, secrets and history included.",
    whatsNew: "Version 1.6 adds response diffing, GraphQL subscriptions, and import from every format your coworker has ever sent you.",
    reviews: [
      { author: "Dian R.", stars: 5, title: "The diff view!!", text: "Caught a silent API change in staging before it ate production. Paid for itself forever, and it's free." },
      { author: "Joko N.", stars: 4, title: "Fast and friendly", text: "Opens instantly, stays out of the way. Collections sync would be nice." },
    ],
  },
];

export const storeAppById = (id) => STORE_APPS.find((a) => a.id === id);
export const storeAppsBySection = (section) => STORE_APPS.filter((a) => a.section === section);
export const storeAppsByCategory = (category) => STORE_APPS.filter((a) => a.category === category);
export const STORE_CATEGORIES = [...new Set(STORE_APPS.map((a) => a.category))]
  .map((name) => ({ name, count: STORE_APPS.filter((a) => a.category === name).length, G: CATEGORY_ICONS[name] || LayoutGrid }));

/* Discover editorial (hero + story cards link into product pages). */
export const STORE_HERO = {
  appId: "dungeon-delve", eyebrow: "NOW AVAILABLE",
  headline: "Dungeon Delve 2.0: The Cozy Crawl Gets Bigger",
  sub: "Twice the dungeon, a brand-new class, and a softer way to die.",
  g: "from-violet-500 via-purple-500 to-indigo-600",
};
export const STORE_STORIES = [
  {
    appId: "focusflow", eyebrow: "EDITORS' CHOICE",
    headline: "Deep Work, Minus the Guilt",
    sub: "FocusFlow's gentle timers are changing how this Mac gets things done.",
    g: "from-emerald-400 to-teal-600",
  },
  {
    appId: "turbokart", eyebrow: "APPLE ARCADE",
    headline: "TurboKart GP Adds the Ngoro Circuit",
    sub: "A sunset sprint past rice fields. Mind the goat.",
    g: "from-amber-400 to-red-500",
  },
];
/* "Best New Apps and Updates" on Discover (also reused by See All). */
export const STORE_BEST_NEW = ["lumenedit", "gitscope", "wordquest", "ledgerly", "podbay", "beatlab"];
