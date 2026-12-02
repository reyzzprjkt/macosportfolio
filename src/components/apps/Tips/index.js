"use client";
import {
  Lightbulb, Info,
} from "lucide-react";
import { H } from "../shared";
import { useT } from "@/lib/i18n";

export function Tips() {
  const t = useT();
  const tips = [["Browse like a Mac", "Finder is a real file browser now — sidebar, list/column/gallery views, search, Quick Look (right-click a file) and Get Info."], ["⌘K / Ctrl-K", "Opens Spotlight — search apps and projects instantly."], ["Right-click in Finder", "Open, Quick Look, Get Info, Set as Wallpaper, or Move to Trash — the Trash in the Dock fills up."], ["Terminal fan?", "Terminal shares Finder's file system — and changes persist: try `ls`, `cd Projects`, `mkdir Test`, `cat README.md`, `neofetch`. Undo everything via Settings → General → About → Reset demo data."]];
  return (<div className="p-5 text-sm"><H>{t("tips.title")}</H>{tips.map(([t, d]) => (
    <div key={t} className="py-3 border-b border-black/5 dark:border-white/5"><div className="font-medium flex items-center gap-2"><Lightbulb size={15} className="text-amber-500" />{t}</div><p className="opacity-70 mt-0.5">{d}</p></div>))}</div>);
}
