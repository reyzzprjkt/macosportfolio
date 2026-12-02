"use client";
import { ME, SOCIALS } from "@/constants/data";
import { H } from "../shared";
import { useT } from "@/lib/i18n";

export function Contacts() {
  const t = useT();
  return (<div className="p-5 text-sm"><H>{t("contacts.title")}</H>
    {[[ME.name, `${ME.title} · ${ME.email}`], ...SOCIALS.map((s) => [s.name, s.handle])].map(([n, d]) => (
      <div key={n} className="flex items-center gap-3 py-2.5 border-b border-black/5 dark:border-white/5">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 text-white grid place-items-center font-bold">{n[0]}</div>
        <div><div className="font-medium">{n}</div><div className="text-xs opacity-60">{d}</div></div></div>))}</div>);
}
