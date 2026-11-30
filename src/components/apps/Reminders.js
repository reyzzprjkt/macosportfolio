"use client";
import { useState } from "react";
import {
  Check,
} from "lucide-react";
import { H } from "./shared";

export function Reminders() {
  const [items, setItems] = useState([{ t: "Reply to client emails", d: false }, { t: "Push portfolio v1", d: true }, { t: "Book coworking for Friday", d: false }, { t: "Invoice NusaShop project", d: false }]);
  return (<div className="p-5 text-sm"><H>Today</H>{items.map((it, i) => (
    <button key={i} onClick={() => setItems(items.map((x, j) => j === i ? { ...x, d: !x.d } : x))} className="flex items-center gap-3 w-full py-2 border-b border-black/5 dark:border-white/5 text-left">
      <span className={`w-5 h-5 rounded-full border grid place-items-center ${it.d ? "bg-orange-500 border-orange-500 text-white" : "border-neutral-400"}`}>{it.d && <Check size={12} />}</span>
      <span className={it.d ? "line-through opacity-50" : ""}>{it.t}</span></button>))}
    <p className="text-xs opacity-50 mt-3">{items.filter((i) => !i.d).length} remaining</p></div>);
}
