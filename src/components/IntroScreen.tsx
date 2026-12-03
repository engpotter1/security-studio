import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dict } from "../i18n/ui";
import { LOGO_URL } from "../assets-logo";

const DURATION = 3800;

export default function IntroScreen({ onDone, t }: { onDone: () => void; t: Dict }) {
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), DURATION);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const started = performance.now();
    const tick = () => {
      const p = Math.min(100, Math.round(((performance.now() - started) / DURATION) * 100));
      setPct(p);
      if (p < 100) requestAnimationFrame(tick);
    };
    const raf = requestAnimationFrame(tick);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="shadow-boot"
          dir="ltr"
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black px-6 select-none"
        >
          {/* faint matrix-style columns, very calm */}
          <div aria-hidden className="boot-rain pointer-events-none absolute inset-0 opacity-[0.10]" />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.75) 80%)" }} />

          {/* logo */}
          <motion.img
            src={LOGO_URL}
            alt="Shadow Protocol"
            draggable={false}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative aspect-square w-[min(52vw,220px)] rounded-[28px] object-cover"
            style={{ boxShadow: "0 0 60px -12px rgba(34,211,238,0.45), 0 0 0 1px rgba(34,211,238,0.25)" }}
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mono relative mt-8 text-center text-[11px] font-medium uppercase tracking-[0.3em] text-cyan-300/80"
          >
            {t.boot.line}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mono relative mt-2 text-center text-[10px] uppercase tracking-[0.35em] text-white/40"
          >
            {t.boot.init}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mono relative mt-6 text-[12px] text-cyan-200/70"
          >
            {t.boot.conn}
          </motion.p>

          {/* progress */}
          <div className="relative mt-5 w-[min(64vw,300px)]">
            <div className="mono mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-white/45">
              <span>{t.boot.loading}</span>
              <span className="text-cyan-300">{pct}%</span>
            </div>
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-cyan-400 transition-[width] duration-100 ease-linear" style={{ width: `${pct}%`, boxShadow: "0 0 12px rgba(34,211,238,0.8)" }} />
            </div>
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            transition={{ delay: 1.8, duration: 0.6 }}
            className="mono relative mt-8 text-[9.5px] uppercase tracking-[0.28em] text-white"
          >
            {t.boot.skip}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
