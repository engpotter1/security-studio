import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronRight, Shield, Wrench } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { BG_HERO_URL } from "../assets-bg";
import { BG_HERO_MOBILE_URL } from "../assets-bg-mobile";

export default function Home({ t, onStart }: { t: Dict; lang: Lang; onStart: () => void }) {
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 100]);
  const glowY = useTransform(scrollY, [0, 700], [0, -70]);

  return (
    <div className="w-full">
      {/* ---------- hero ---------- */}
      <section className="on-dark relative flex min-h-[88svh] w-full items-start overflow-hidden sm:items-center">
        <motion.div style={{ y: bgY, scale: 1.14 }} className="pointer-events-none absolute inset-0">
          <img src={BG_HERO_MOBILE_URL} alt="" aria-hidden draggable={false} className="h-full w-full object-cover object-[50%_30%] sm:hidden" />
          <img src={BG_HERO_URL} alt="" aria-hidden draggable={false} className="hidden h-full w-full object-cover sm:block" />
        </motion.div>
        {/* readability gradients */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-transparent sm:bg-none" />
        <div className="pointer-events-none absolute inset-0 hidden sm:block" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.15) 100%)" }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40" style={{ background: "linear-gradient(to top, #000, transparent)" }} />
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
            className="max-w-[640px]"
          >
            <motion.h1
              variants={{ hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 0.8, 0.24, 1] } } }}
              className="text-[36px] font-bold leading-[1.12] tracking-wide text-white min-[420px]:text-[42px] sm:text-[60px]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t.home2.welcomeA}
              <br />
              {(() => {
                const [first, ...rest] = t.home2.welcomeB.split(" ");
                const second = rest.join(" ");
                return (
                  <span className="text-shimmer" style={{ filter: "drop-shadow(0 0 22px rgba(34,211,238,0.45))" }}>
                    {first}
                    {second && (
                      <>
                        {" "}
                        <span
                          className="inline-block text-[1.16em] font-extrabold leading-[1.02] text-cyan-100 light:text-teal-600"
                          style={{ letterSpacing: "0.16em", textShadow: "0 0 26px rgba(34,211,238,.55)" }}
                        >
                          {second}
                        </span>
                      </>
                    )}
                  </span>
                );
              })()}
            </motion.h1>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8 } } }}
              className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-white/75 sm:text-[17px]"
            >
              {t.home2.lead}
            </motion.p>
            <motion.button
              variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.8 } } }}
              onClick={onStart}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="mono mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-400/80 px-8 py-3.5 text-[13px] font-bold uppercase tracking-[0.22em] text-cyan-300 transition-all duration-300 hover:bg-cyan-400/10 hover:tracking-[0.3em]"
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
          { icon: Shield, title: t.home2.cardCryptoT, body: t.home2.cardCryptoB, act: null },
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
              <span className="mt-1.5 block text-[13.5px] leading-relaxed text-white/60 light:text-slate-600">{c.body}</span>
            </span>
          </motion.button>
        ))}
      </section>
    </div>
  );
}
