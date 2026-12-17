import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronRight, Shield, Wrench } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";

export default function Home({ t, lang, onStart, onDeep }: { t: Dict; lang: Lang; onStart: () => void; onDeep: () => void }) {
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 100]);
  const glowY = useTransform(scrollY, [0, 700], [0, -70]);

  return (
    <div className="w-full">
      {/* ---------- hero ---------- */}
      <section className="relative flex min-h-[88svh] w-full items-start overflow-hidden sm:items-center">
        {/* drifting glow */}
        <motion.div
          aria-hidden
          style={{ y: glowY }}
          animate={{ opacity: [0.18, 0.3, 0.18] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -start-24 top-1/4 h-[340px] w-[340px] rounded-full blur-[120px]"
        >
          <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, #22d3ee, transparent 70%)" }} />
        </motion.div>

        <div className="relative mx-auto w-full max-w-[1200px] px-5 pt-24 sm:px-8 sm:pt-0">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }}
            className={lang === "ar" ? "ms-auto max-w-[560px]" : "max-w-[640px]"}
          >
            <motion.h1
              variants={{ hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 0.8, 0.24, 1] } } }}
              className={lang === "ar" ? "text-[36px] font-bold leading-[1.3] text-white light:text-slate-900 min-[420px]:text-[40px] sm:text-[60px] sm:leading-[1.22]" : "text-[36px] font-bold leading-[1.12] tracking-wide text-white light:text-slate-900 min-[420px]:text-[42px] sm:text-[52px]"}
              style={{ fontFamily: lang === "ar" ? "var(--font-arabic-display)" : "var(--font-display)", textShadow: "0 2px 18px rgba(0,0,0,0.35)" }}
            >
              {t.home2.welcomeA}
              <br />
              <span className={"text-shimmer" + (lang === "ar" ? " whitespace-nowrap text-[0.68em]" : "")} style={{ fontFamily: lang === "ar" ? "var(--font-display)" : undefined, fontStyle: lang === "ar" ? "italic" : undefined, fontWeight: lang === "ar" ? 700 : undefined, filter: "drop-shadow(0 0 22px rgba(34,211,238,0.45))" }}>{t.home2.welcomeB}</span>
            </motion.h1>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8 } } }}
              className={lang === "ar" ? "mt-4 max-w-[460px] rounded-[10px] px-3.5 py-2 text-[15px] leading-relaxed text-white light:text-slate-800 sm:text-[18px] [html:not(.light)_&]:bg-[#04080f]/45 [html:not(.light)_&]:backdrop-blur-[2px]" : "mt-4 max-w-[460px] text-[15px] leading-relaxed text-white/80 light:text-slate-800 sm:text-[17px]"}            >
              {t.home2.lead}
            </motion.p>
            <motion.button
              variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.8 } } }}
              onClick={onStart}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="mono mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-400/80 px-8 py-3.5 text-[13px] font-bold uppercase tracking-[0.22em] text-cyan-300 transition-all duration-300 [html:not(.light)_&]:bg-[#041019]/88 [html:not(.light)_&]:hover:bg-[#06202f] [html:not(.light)_&]:backdrop-blur-[2px] hover:tracking-[0.3em] light:border-teal-700 light:bg-teal-700 light:text-white light:hover:bg-teal-800 light:shadow-[0_16px_36px_-14px_rgba(13,148,136,0.6)]"
              style={{ boxShadow: "0 0 26px -6px rgba(34,211,238,0.55), inset 0 0 20px -12px rgba(34,211,238,0.7)" }}
            >
              {t.home2.start}
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* ---------- two intro cards ---------- */}
      <section className="mx-auto grid w-full max-w-[1100px] gap-5 px-5 py-16 sm:grid-cols-2 sm:px-8">
        {[
          { icon: Shield, title: t.home2.cardCryptoT, body: t.home2.cardCryptoB, act: onDeep },
          { icon: Wrench, title: t.home2.cardToolsT, body: t.home2.cardToolsB, act: onStart },
        ].map((c, i) => (
          <motion.button
            key={c.title}
            type="button"
            onClick={() => c.act?.()}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, delay: i * 0.14, ease: [0.22, 0.8, 0.24, 1] }}
            className={`group flex items-center gap-5 rounded-2xl border border-cyan-400/15 border-s-2 border-s-cyan-400 bg-[#0b0f16]/90 light:border-teal-600/20 light:border-s-teal-600 light:bg-white light:shadow-[0_16px_40px_-28px_rgba(15,23,42,0.25)] p-6 text-start transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/35 hover:shadow-[0_20px_50px_-24px_rgba(34,211,238,0.35)] sm:p-7 ${c.act ? "cursor-pointer" : "cursor-default"}`}
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-cyan-400/50 text-cyan-300 transition-transform light:border-teal-600/40 light:text-teal-600 duration-300 group-hover:scale-110" style={{ boxShadow: "0 0 20px -4px rgba(34,211,238,0.45)" }}>
              <c.icon size={24} />
            </span>
            <span>
              <span className="block text-[17px] font-bold text-cyan-300 transition-colors group-hover:text-cyan-200 light:text-teal-700 light:group-hover:text-teal-600 sm:text-[19px]" style={{ fontFamily: "var(--font-display)" }}>
                {c.title}
              </span>
              <span className="mt-1.5 block text-[13.5px] leading-relaxed text-white/60 light:text-slate-700">{c.body}</span>
            </span>
          </motion.button>
        ))}
      </section>
    </div>
  );
}
