"use client";
import { useState } from "react";
import { H } from "./shared";

export function AppStore() {
  const catalog = [["PixelForge", "Design", "4.9"], ["DeployKit", "Developer Tools", "4.8"], ["FocusFlow", "Productivity", "4.7"], ["WaveForms", "Music", "4.6"]];
  const [got, setGot] = useState({});
  return (<div className="p-5 text-sm"><H>Today</H>{catalog.map(([n, c, r]) => (
    <div key={n} className="flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 grid place-items-center text-white font-bold">{n[0]}</div>
      <div className="flex-1"><div className="font-medium">{n}</div><div className="text-xs opacity-60">{c} · ★ {r}</div></div>
      <button onClick={() => setGot({ ...got, [n]: !got[n] })} className="px-4 py-1.5 rounded-full bg-black/10 dark:bg-white/10 font-semibold text-blue-500 text-xs">{got[n] ? "OPEN" : "GET"}</button></div>))}</div>);
}
