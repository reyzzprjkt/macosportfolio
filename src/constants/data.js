export const ME = {
  name: "Rizqi",
  title: "Freelance Vibe Engineer",
  tagline: "Just Do It.",
  location: "Indonesia",
  email: "hello@rizqi.dev",
};

/* Profile photo: Rizqi's GitHub avatar, loaded live so it always stays in
   sync with github.com/reyzzprjkt. Used wherever his avatar appears
   (Settings profile, Apple Account pane, menu-bar user menu). */
export const AVATAR_URL = "https://avatars.githubusercontent.com/u/329869979?v=4";

/* The address shown as his Apple Account (Settings → Apple Account). */
export const ACCOUNT_EMAIL = "reyzzprjkt@gmail.com";

/* Dummy Mac specs — one source of truth shared by the standalone
   About This Mac window and Settings → General → About. */
export const MAC = {
  name: "MacBook Pro",
  sub: "16-inch, 2025",
  chip: "Apple M4 Pro",
  processor: "Apple M4 Pro",
  graphics: "Apple M4 Pro (20-core GPU)",
  memory: "24 GB",
  startupDisk: "Macintosh HD",
  serial: "RZP26MAC4PRO",
  osName: "macOS Tahoe",
  osVersion: "26.1",
  owner: "Rizqi",
};

/* Per-app About-panel data (menu bar → "About ⟨App⟩"): every launchable app
   shows its own icon, name and version — like the real macOS panels.
   OS-bundled apps track macOS 26; appInfo() falls back to a sane default
   so any app id resolves. */
export const APP_INFO = {
  finder:     { version: "26.1", build: "25A354", blurb: "Browse and organize your files." },
  safari:     { version: "26.1", build: "21622.1.22", blurb: "Browse the web, privately and fast." },
  mail:       { version: "16.1", build: "3829.100.1", blurb: "Send, receive and organize your email." },
  photos:     { version: "11.0", build: "720.0.130", blurb: "Browse, edit and share your photos." },
  music:      { version: "1.6.5", build: "2165.1.2", blurb: "Listen to your music library." },
  terminal:   { version: "2.14", build: "470", blurb: "Run commands and scripts in a shell." },
  notes:      { version: "4.11", build: "2938.1.1", blurb: "Capture thoughts, lists and ideas." },
  calendar:   { version: "15.0", build: "2924.1.1", blurb: "Plan your schedule and events." },
  calculator: { version: "12.0", build: "194", blurb: "Basic, scientific and programmer calculations." },
  weather:    { version: "5.0", build: "2145.1.3", blurb: "Check forecasts for Jakarta and beyond." },
  maps:       { version: "4.0", build: "2566.1.7", blurb: "Explore places and get directions." },
  resume:     { version: "1.0", build: "1", blurb: "Rizqi's résumé — ready to print or save as PDF." },
  settings:   { version: "26.1", build: "25A354", blurb: "Configure your Mac just the way you like it." },
  siri:       { version: "26.1", build: "25A354", blurb: "Ask Siri about Rizqi and his projects." },
  clock:      { version: "1.2", build: "1.2.3", blurb: "World clock, alarms, stopwatch and timer." },
  appstore:   { version: "3.0", build: "2145.1.1", blurb: "Discover and download apps." },
  contacts:   { version: "14.0", build: "2610.1.2", blurb: "Keep your contacts in one place." },
  reminders:  { version: "7.0", build: "2938.1.4", blurb: "Lists and reminders that stay on track." },
  messages:   { version: "14.0", build: "9000.1", blurb: "Send and receive messages." },
  tv:         { version: "1.6.5", build: "2165.1.2", blurb: "Watch shows and movies." },
  podcasts:   { version: "1.1", build: "1900.1.5", blurb: "Listen to your favorite podcasts." },
  stocks:     { version: "8.0", build: "2145.1.6", blurb: "Follow the market at a glance." },
  tips:       { version: "14.0", build: "25A354", blurb: "Get the most from your Mac." },
  trash:      { version: "26.1", build: "25A354", blurb: "Review and empty items you've deleted." },
  aboutmac:   { version: "26.1", build: "25A354", blurb: "See information about this Mac." },
};
export const appInfo = (id) => APP_INFO[id] || { version: "26.1", build: "25A354", blurb: "Part of macOS Tahoe." };

/* Accent colours (Settings → Appearance → Theme). "multicolor" is the
   macOS default: it resolves to the system blue #0A84FF for UI chrome.
   prefs.accent stores a hex from this list, or "multicolor". */
export const ACCENT_COLORS = [
  { id: "multicolor", name: "Multicolor", hex: "#0A84FF" },
  { id: "blue", name: "Blue", hex: "#0A84FF" },
  { id: "purple", name: "Purple", hex: "#AF52DE" },
  { id: "pink", name: "Pink", hex: "#FF2D55" },
  { id: "red", name: "Red", hex: "#FF3B30" },
  { id: "orange", name: "Orange", hex: "#FF9500" },
  { id: "yellow", name: "Yellow", hex: "#FFCC00" },
  { id: "green", name: "Green", hex: "#28CD41" },
  { id: "graphite", name: "Graphite", hex: "#8E8E93" },
];
export const accentHex = (accent) => (accent === "multicolor" || !accent ? "#0A84FF" : accent);
export const accentName = (accent) => (ACCENT_COLORS.find((c) => c.hex === accent) || ACCENT_COLORS[0]).name;

/* Folder tint: the MacTahoe folder is blue (~207° hue); a hue-rotate gets
   it convincingly close to each accent. Graphite just desaturates. */
export const folderFilter = (folderColor) => {
  switch (folderColor) {
    case "#0A84FF": return "none";
    case "#AF52DE": return "hue-rotate(72deg)";
    case "#FF2D55": return "hue-rotate(140deg)";
    case "#FF3B30": return "hue-rotate(155deg)";
    case "#FF9500": return "hue-rotate(190deg) saturate(1.05)";
    case "#FFCC00": return "hue-rotate(205deg) saturate(1.1)";
    case "#28CD41": return "hue-rotate(-78deg)";
    case "#8E8E93": return "saturate(0)";
    default: return "none"; // "automatic" / multicolor
  }
};

export const SOCIALS = [
  { name: "Instagram", handle: "@rizqi.dummy", url: "https://instagram.com/rizqi.dummy" },
  { name: "Facebook", handle: "rizqi.dummy", url: "https://facebook.com/rizqi.dummy" },
  { name: "WhatsApp", handle: "+62 812-0000-0000", url: "https://wa.me/6281200000000" },
  { name: "GitHub", handle: "rizqi-dummy", url: "https://github.com/rizqi-dummy" },
  { name: "Telegram", handle: "@rizqi_dummy", url: "https://t.me/rizqi_dummy" },
];

export const PROJECTS = [
  { id: 1, name: "NusaShop", type: "E-Commerce Web App", year: "2026", desc: "A storefront with cart, checkout flow and an admin dashboard for a local fashion brand.", tech: ["Next.js", "React", "Tailwind CSS"], color: "from-pink-500 to-rose-500" },
  { id: 2, name: "KirimAja Dashboard", type: "Logistics Dashboard", year: "2026", desc: "Real-time shipment tracking dashboard with maps, charts and role-based access.", tech: ["React", "Zustand", "REST API"], color: "from-sky-500 to-blue-600" },
  { id: 3, name: "SajiRasa", type: "Restaurant Landing + Ordering", year: "2025", desc: "Menu, reservation and WhatsApp ordering flow for a family restaurant.", tech: ["Next.js", "Tailwind CSS", "Framer Motion"], color: "from-amber-500 to-orange-600" },
  { id: 4, name: "CatatUang", type: "Personal Finance PWA", year: "2025", desc: "Offline-first expense tracker with monthly reports and budget reminders.", tech: ["React", "PWA", "IndexedDB"], color: "from-emerald-500 to-teal-600" },
];

export const SKILLS = [
  { group: "Frontend", items: ["React", "Next.js", "JavaScript", "Tailwind CSS", "GSAP"] },
  { group: "State & Data", items: ["Zustand", "REST API", "Immer", "Day.js"] },
  { group: "Tools", items: ["Git & GitHub", "Vercel", "Figma", "VS Code"] },
  { group: "Currently Exploring", items: ["TypeScript", "React Native", "AI-assisted workflows"] },
];

export const WALLPAPERS = [
  { id: "monterey", name: "Monterey", css: "url('/wallpapers/monterey-light.jpg') center / cover no-repeat", cssDark: "url('/wallpapers/monterey-dark.jpg') center / cover no-repeat" },
];

export const WEATHER = { city: "Jakarta", temp: 31, condition: "Partly Cloudy", hi: 33, lo: 26,
  hourly: [["Now","31°"],["13:00","32°"],["14:00","32°"],["15:00","31°"],["16:00","30°"],["17:00","29°"]],
  daily: [["Today","26°","33°"],["Sat","25°","32°"],["Sun","25°","31°"],["Mon","26°","32°"],["Tue","26°","33°"]] };

export const TRACKS = [
  { title: "Midnight Drive", artist: "LoFi Jakarta", dur: "2:34" },
  { title: "Vibe Coding", artist: "Rizqi's Playlist", dur: "3:12" },
  { title: "Sunset Compile", artist: "Chill Builds", dur: "2:48" },
  { title: "Deploy on Friday", artist: "The Exceptions", dur: "3:05" },
];
