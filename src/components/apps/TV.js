"use client";
import {
  Play,
} from "lucide-react";
import { H } from "./shared";

export function TV() {
  const shows = [["Deploy Day", "Docuseries · 2026", "from-sky-500 to-blue-700"], ["The Last Commit", "Drama · 2025", "from-rose-500 to-red-700"], ["Pixel Perfect", "Design · 2026", "from-amber-400 to-orange-600"], ["Kernel Panic!", "Comedy · 2025", "from-emerald-400 to-teal-600"]];
  return (<div className="p-5 text-sm bg-neutral-950 text-white h-full overflow-auto"><H>Watch Now</H><div className="grid grid-cols-2 gap-3">
    {shows.map(([t, d, c]) => <div key={t} className="rounded-xl overflow-hidden bg-white/5"><div className={`h-24 bg-gradient-to-br ${c} grid place-items-center`}><Play /></div><div className="p-3"><div className="font-medium">{t}</div><div className="text-xs opacity-60">{d}</div></div></div>)}</div></div>);
}
