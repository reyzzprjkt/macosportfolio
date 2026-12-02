"use client";
import { useState } from "react";
import {
  Play, Pause,
} from "lucide-react";
import { H } from "../shared";
import { useT } from "@/lib/i18n";

export function Podcasts() {
  const t = useT();
  const eps = [["Build in Public #12", "Shipping the macOS portfolio", "32 min"], ["Vibe Engineering Weekly", "AI pair-programming workflows", "45 min"], ["Freelance Stories", "First international client", "28 min"]];
  const [play, setPlay] = useState(null);
  return (<div className="p-5 text-sm"><H>{t("podcasts.upNext")}</H>{eps.map(([t, d, dur], i) => (
    <div key={t} className="flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5">
      <button onClick={() => setPlay(play === i ? null : i)} className="w-10 h-10 rounded-full bg-purple-500 text-white grid place-items-center">{play === i ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}</button>
      <div><div className="font-medium">{t}</div><div className="text-xs opacity-60">{d} · {dur}</div></div></div>))}</div>);
}
