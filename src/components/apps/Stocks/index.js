"use client";
import { H } from "../shared";
import { useT } from "@/lib/i18n";

export function Stocks() {
  const t = useT();
  const rows = [["AAPL", "Apple Inc.", "232.40", "+1.24%"], ["NVDA", "NVIDIA Corp.", "131.88", "+2.87%"], ["MSFT", "Microsoft", "428.15", "-0.32%"], ["GOOGL", "Alphabet", "176.33", "+0.54%"]];
  return (<div className="p-5 text-sm"><H>{t("stocks.watchlist")}</H>{rows.map(([s, n, p, c]) => (
    <div key={s} className="flex items-center py-3 border-b border-black/5 dark:border-white/5"><div className="flex-1"><div className="font-semibold">{s}</div><div className="text-xs opacity-60">{n}</div></div>
      <div className="text-right"><div className="font-medium tabular-nums">{p}</div><div className={`text-xs ${c.startsWith("+") ? "text-green-500" : "text-red-500"}`}>{c}</div></div></div>))}
    <p className="text-[11px] opacity-50 mt-3">{t("stocks.demoNote")}</p></div>);
}
