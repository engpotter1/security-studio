import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronRight, Shield, Wrench } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { BG_HERO_URL } from "../assets-bg";

export default function Home({ t, onStart }: { t: Dict; lang: Lang; onStart: () => void }) {
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 600], [0, 90]);
  const glowY = useTransform(scrollY, [0, 600], [0, -60]);
  return (
    <div className="w-full">
      {/* ---------- hero ---------- */}
      <section className="relative flex min-h-[86svh] w-full items-center overflow-hidden">
        <motion.img
          src={BG_HERO_URL}
          alt=""
          aria-hidden
          draggable={false}
          style={{ y: bgY, scale: 1.12 }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <motion.div
          aria-hidden
          style={{ y: glowY }}
          className="pointer-events-none absolute -start-24 top-1/3 h-[340px] w-[340px] rounded-full opacity-25 blur-[110px]"
        >
          <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, #22d3ee, transparent 70%)" }} />
        </motion.div>
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.15) 100%)" }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40" style={{ background: "linear-gradient(to top, #000, transparent)" }} />

        <div className="relative mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }}
            className="max-w-[620px]"
          >
            <h1 className="text-[38px] font-bold leading-[1.08] tracking-wide text-white sm:text-[56px]" style={{ fontFamily: "var(--font-display)" }}>
              {t.home2.welcomeA}
              <br />
              <span className="text-cyan-400" style={{ textShadow: "0 0 26px rgba(34,211,238,0.55)" }}>{t.home2.welcomeB}</span>
            </h1>
            <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-white/70 sm:text-[16.5px]">{t.home2.lead}</p>
            <motion.button
              onClick={onStart}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mono mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-400/80 px-8 py-3.5 text-[13px] font-bold uppercase tracking-[0.22em] text-cyan-300 transition-all duration-300 hover:bg-cyan-400/10 hover:tracking-[0.28em]"
              style={{ boxShadow: "0 0 22px -6px rgba(34,211,238,0.5), inset 0 0 18px -10px rgba(34,211,238,0.6)" }}
            >
              {t.home2.start}
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* ---------- two intro cards ---------- */}
      <section className="mx-auto grid w-full max-w-[1100px] gap-5 px-5 py-14 sm:grid-cols-2 sm:px-8">
        {[
          { icon: Shield, title: t.home2.cardCryptoT, body: t.home2.cardCryptoB, act: null },
          { icon: Wrench, title: t.home2.cardToolsT, body: t.home2.cardToolsB, act: onStart },
        ].map((c, i) => (
          <motion.button
            key={c.title}
            type="button"
            onClick={() => c.act?.()}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: i * 0.12 }}
            className={`group flex items-center gap-5 rounded-2xl border border-cyan-400/15 border-s-2 border-s-cyan-400 bg-[#0b0f16]/90 p-6 text-start transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/35 hover:shadow-[0_20px_50px_-24px_rgba(34,211,238,0.35)] sm:p-7 ${c.act ? "cursor-pointer" : "cursor-default"}`}
            style={{ boxShadow: "0 18px 50px -34px rgba(0,0,0,1)" }}
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-cyan-400/50 text-cyan-300 transition-transform duration-300 group-hover:scale-110" style={{ boxShadow: "0 0 20px -4px rgba(34,211,238,0.45)" }}>
              <c.icon size={24} />
            </span>
            <span>
              <span className="block text-[17px] font-bold text-cyan-300 transition-colors group-hover:text-cyan-200 sm:text-[19px]" style={{ fontFamily: "var(--font-display)" }}>
                {c.title}
              </span>
              <span className="mt-1.5 block text-[13.5px] leading-relaxed text-white/60">{c.body}</span>
            </span>
          </motion.button>
        ))}
      </section>
    </div>
  );
}
