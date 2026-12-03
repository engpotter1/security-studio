import { motion } from "framer-motion";
import { Lightbulb, MessageCircle, ShieldAlert, Wand2 } from "lucide-react";
import type { AlgorithmId } from "../lib/ciphers";
import { MASRI } from "../data/masri";
import { useAccent } from "../lib/accent";

export default function MasriCard({ id, accent: darkAccent }: { id: AlgorithmId; accent: string }) {
  const accent = useAccent(darkAccent);
  const m = MASRI[id];
  const rows = [
    { icon: Lightbulb, label: "الفكرة ببساطة", text: m.simple },
    { icon: MessageCircle, label: "تشبيه", text: m.analogy },
    { icon: ShieldAlert, label: "نقطة الضعف", text: m.weak },
    { icon: Wand2, label: "جرّبها", text: m.tryIt },
  ];
  return (
    <motion.section
      dir="rtl"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="glass relative overflow-hidden rounded-2xl p-4 sm:p-5"
      style={{ borderColor: `${accent}40`, fontFamily: "var(--font-arabic)" }}
    >
      <div className="pointer-events-none absolute -start-10 -top-16 h-40 w-40 rounded-full opacity-20 blur-[70px]" style={{ background: accent }} />
      <div className="relative mb-3 flex items-center gap-2">
        <span className="rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: `${accent}20`, color: accent }}>بالمصري ببساطة</span>
      </div>
      <div className="relative grid gap-3 sm:grid-cols-2">
        {rows.map((r, i) => (
          <motion.div
            key={r.label}
            initial={{ opacity: 0, x: 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 * i, duration: 0.4 }}
            className="rounded-xl border border-white/8 bg-black/25 p-3.5 light:border-slate-200 light:bg-white/70"
          >
            <div className="mb-1.5 flex items-center gap-2 text-[12.5px] font-bold" style={{ color: accent }}>
              <r.icon size={15} /> {r.label}
            </div>
            <p className="text-[14px] leading-[1.9] text-white/80 light:text-slate-700">{r.text}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
