import { motion } from "framer-motion";
import { Landmark, ThumbsDown, ThumbsUp } from "lucide-react";
import type { AlgorithmMeta, Lang } from "../data/types";
import type { AlgorithmId } from "../lib/ciphers";
import { MASRI_EXTRA } from "../data/masri";
import { useAccent } from "../lib/accent";

export default function HistoryProsCons({ meta, lang }: { meta: AlgorithmMeta; lang: Lang }) {
  const c = meta.content[lang];
  const x = MASRI_EXTRA[meta.id as AlgorithmId];
  const accent = useAccent(meta.accent);
  const L = lang === "ar"
    ? { title: "التاريخ والمميزات والعيوب", history: "التاريخ", pros: "المميزات", cons: "العيوب", masri: "بالمصري" }
    : { title: "History, Pros & Cons", history: "History", pros: "Pros", cons: "Cons", masri: "بالمصري" };
  const pros = c.strengths.slice(0, 4);
  const cons = c.weaknesses.slice(0, 4);
  return (
    <section id="history" className="scroll-mt-28">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: `${accent}55`, color: accent }}><Landmark size={17} /></span>
        <h2 className="text-[19px] font-bold text-white">{L.title}</h2>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-2xl p-5" style={{ borderColor: `${accent}33` }}>
          <h3 className="mb-2 text-[14px] font-bold" style={{ color: accent }}>{L.history} · {meta.era}</h3>
          <p className="text-[13.5px] leading-[1.9] text-white/70">{c.history}</p>
          {lang === "ar" && (
            <p dir="rtl" className="mt-3 border-t border-white/10 pt-3 text-[13.5px] leading-[1.9] text-white/80" style={{ fontFamily: "var(--font-arabic)" }}>
              <b style={{ color: accent }}>{L.masri}: </b>{x.history}
            </p>
          )}
        </div>
        {([
          { key: "pros", icon: ThumbsUp, color: "#38E0B0", label: L.pros, en: pros, ar: x.pros, mark: "✓" },
          { key: "cons", icon: ThumbsDown, color: "#FF5D73", label: L.cons, en: cons, ar: x.cons, mark: "✗" },
        ]).map((b, bi) => (
          <motion.div key={b.key} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 * (bi + 1) }}
            className="dense-card rounded-2xl border p-5" style={{ borderColor: `${b.color}55`, ["--tint" as string]: `${b.color}1a` }}>
            <h3 className="mb-2 flex items-center gap-2 text-[14px] font-bold" style={{ color: b.color }}><b.icon size={15} /> {b.label}</h3>
            {lang === "en" && (
              <ul className="space-y-1.5">
                {b.en.map((s, i) => (<li key={i} className="flex gap-2 text-[13px] leading-[1.75] text-white/70"><span style={{ color: b.color }}>{b.mark}</span><span>{s}</span></li>))}
              </ul>
            )}
            {lang === "ar" && (
              <ul dir="rtl" className="mt-3 space-y-1 border-t border-white/10 pt-3" style={{ fontFamily: "var(--font-arabic)" }}>
                {b.ar.map((s, i) => (<li key={i} className="flex gap-2 text-[13px] leading-[1.8] text-white/80"><span style={{ color: b.color }}>{b.mark}</span><span>{s}</span></li>))}
              </ul>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
