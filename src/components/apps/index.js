"use client";
import { Finder } from "./Finder";
import { Safari } from "./Safari";
import { MailApp } from "./Mail";
import { Notes } from "./Notes";
import { Reminders } from "./Reminders";
import { Messages } from "./Messages";
import { MusicApp } from "./Music";
import { Photos } from "./Photos";
import { Weather } from "./Weather";
import { Maps } from "./Maps";
import { Terminal } from "./Terminal";
import { CalendarApp } from "./Calendar";
import { ClockApp } from "./Clock";
import { Calculator } from "./Calculator";
import { Resume } from "./Resume";
import { Trash } from "./Trash";
import { AppStore } from "./AppStore";
import { Contacts } from "./Contacts";
import { TV } from "./TV";
import { Podcasts } from "./Podcasts";
import { Stocks } from "./Stocks";
import { Tips } from "./Tips";
import { AboutAppPanel } from "./AboutApp";
import { SettingsApp, AboutMacApp } from "../Settings";

export { APPS, appById, AppIcon, fileIcon } from "./shared";
export { INITIAL_MAIL } from "./Mail";
export { INITIAL_CONVS } from "./Messages";
export { PHOTO_ITEMS } from "./Photos";
export { STORE_APPS, storeAppById } from "./appStoreCatalog";

export function AppContent({ appId }) {
  switch (appId) {
    case "finder": return <Finder />; case "safari": return <Safari />; case "mail": return <MailApp />;
    case "photos": return <Photos />; case "music": return <MusicApp />; case "terminal": return <Terminal />;
    case "notes": return <Notes />; case "calendar": return <CalendarApp />; case "calculator": return <Calculator />;
    case "weather": return <Weather />; case "maps": return <Maps />; case "resume": return <Resume />;
    case "settings": return <SettingsApp />; case "aboutmac": return <AboutMacApp />; case "aboutapp": return <AboutAppPanel />; case "clock": return <ClockApp />;
    case "appstore": return <AppStore />; case "contacts": return <Contacts />; case "reminders": return <Reminders />;
    case "messages": return <Messages />; case "tv": return <TV />; case "podcasts": return <Podcasts />;
    case "stocks": return <Stocks />; case "tips": return <Tips />; case "trash": return <Trash />;
    default: return <div className="p-5 text-sm">App coming soon.</div>;
  }
}
