"use client";
import { useState } from "react";
import {
  Send,
} from "lucide-react";
import { useT } from "@/lib/i18n";

/* Seed conversations — exported so Notification Center (Desktop.js) can
   show the latest snippet per thread from the same data. */
export const INITIAL_CONVS = [
  { id: "sinta", name: "Sinta — NusaShop", color: "from-pink-400 to-rose-500", msgs: [{ me: false, t: "Hi Rizqi! Love your macOS portfolio 😄" }, { me: true, t: "Thanks! It runs entirely in the browser." }, { me: false, t: "Can you build one for my brand?" }] },
  { id: "bima", name: "Bima — KirimAja", color: "from-sky-400 to-blue-600", msgs: [{ me: false, t: "The dashboard demo was 🔥" }, { me: true, t: "Glad the ops team liked it!" }] },
  { id: "rina", name: "Bu Rina — SajiRasa", color: "from-amber-400 to-orange-500", msgs: [{ me: false, t: "Website-nya bagus sekali, nak Rizqi!" }] },
];
export function Messages() {
  const t = useT();
  const REPLIES = ["Sounds good! 👍", "Haha yes, exactly.", "Let's jump on a call tomorrow?", "Nice — send me the link when it's live!", "Perfect, thanks Rizqi!"];
  const [convs, setConvs] = useState(INITIAL_CONVS);
  const [active, setActive] = useState("sinta");
  const [v, setV] = useState("");
  const conv = convs.find((c) => c.id === active);
  const sendMsg = () => {
    if (!v.trim()) return;
    const text = v; setV("");
    setConvs((cs) => cs.map((c) => (c.id === active ? { ...c, msgs: [...c.msgs, { me: true, t: text }] } : c)));
    setTimeout(() => setConvs((cs) => cs.map((c) => (c.id === active ? { ...c, msgs: [...c.msgs, { me: false, t: REPLIES[Math.floor(Math.random() * REPLIES.length)] }] } : c))), 1100);
  };
  return (
    <div className="flex h-full text-sm">
      <aside className="w-56 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] overflow-auto p-2 space-y-1">
        {convs.map((c) => (
          <button key={c.id} onClick={() => setActive(c.id)} className={`flex gap-2.5 w-full text-left p-2.5 rounded-xl ${active === c.id ? "bg-blue-500 text-white" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
            <span className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.color} grid place-items-center text-white font-bold shrink-0`}>{c.name[0]}</span>
            <span className="min-w-0"><span className="block font-medium text-[13px] truncate">{c.name}</span>
              <span className={`block text-xs truncate ${active === c.id ? "text-white/75" : "opacity-60"}`}>{c.msgs[c.msgs.length - 1]?.t}</span></span>
          </button>
        ))}
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.07] text-center">
          <span className={`inline-grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br ${conv.color} text-white font-bold text-xs mb-0.5`}>{conv.name[0]}</span>
          <div className="font-medium text-[13px]">{conv.name}</div><div className="text-[11px] opacity-50">{t("messages.imessageDemo")}</div>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-2">
          {conv.msgs.map((m, i) => <div key={i} className={`max-w-[75%] px-3 py-2 rounded-2xl ${m.me ? "ml-auto bg-blue-500 text-white rounded-br-md" : "bg-black/[0.07] dark:bg-white/10 rounded-bl-md"}`}>{m.t}</div>)}
        </div>
        <form className="p-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); sendMsg(); }}>
          <input value={v} onChange={(e) => setV(e.target.value)} placeholder={t("messages.placeholder")} className="flex-1 bg-black/5 dark:bg-white/10 rounded-full px-4 py-2 outline-none" />
          <button className="w-9 h-9 grid place-items-center rounded-full bg-blue-500 text-white shrink-0"><Send size={15} /></button>
        </form>
      </div>
    </div>
  );
}
