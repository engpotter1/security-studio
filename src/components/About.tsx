import { motion } from "framer-motion";
import { Users } from "lucide-react";
import type { Dict } from "../i18n/ui";

const TEAM = ["Mohamed Ibrahim", "Mahmoud Emam", "Hamza El Sayed", "Omar Mahmoud"];

export default function About({ t }: { t: Dict }) {
  return (
    <div className="mx-auto w-full max-w-[900px] px-5 py-12 sm:px-8 sm:py-16">
      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center text-[22px] font-bold tracking-[0.18em] text-cyan-300 sm:text-[28px]"
        style={{ fontFamily: "var(--font-display)", textShadow: "0 0 24px rgba(34,211,238,0.4)" }}
      >
        {t.about2.title}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1 }}
        className="mx-auto mt-6 max-w-[720px] text-center text-[15px] leading-[1.95] text-white/70"
      >
        {t.about2.body}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.2 }}
        className="mt-12"
      >
        <div className="flex items-center justify-center gap-2 text-[16px] font-bold tracking-[0.2em] text-cyan-300" style={{ fontFamily: "var(--font-display)" }}>
          <Users size={18} /> {t.about2.team}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {TEAM.map((name, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28 + i * 0.08 }}
              className="rounded-2xl border border-cyan-400/20 bg-[#0b0f16]/90 px-3 py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-[0_18px_44px_-22px_rgba(34,211,238,0.4)]"
            >
              <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full border border-cyan-400/50 text-[15px] font-bold text-cyan-300" style={{ boxShadow: "0 0 18px -4px rgba(34,211,238,0.5)" }}>
                {name.split(" ").map((w) => w[0]).join("")}
              </span>
              <span className="block text-[13.5px] font-semibold text-white/85">{name}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
