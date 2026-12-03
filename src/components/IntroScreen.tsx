import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dict } from "../i18n/ui";
import { LOGO_URL } from "../assets-logo";

const DURATION = 4200;

export default function IntroScreen({ onDone, t }: { onDone: () => void; t: Dict }) {
  const [gone, setGone] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);
  const [typed, setTyped] = useState(0);

  const conn = t.boot.conn;

  useEffect(() => {
    const timer = setTimeout(() => { onDone(); setVisible(false); }, DURATION);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const started = performance.now();
    const tick = () => {
      const el = performance.now() - started;
      const p = Math.min(100, Math.round((el / DURATION) * 100));
      setPct(p);
      // typewriter for the connection line, starting after a short beat
      const start = 900;
      const span = 1400;
      const n = Math.max(0, Math.min(conn.length, Math.floor(((el - start) / span) * conn.length)));
      setTyped(n);
      if (p < 100) requestAnimationFrame(tick);
    };
    const raf = requestAnimationFrame(tick);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      document.body.style.overflow = prev;
    };
  }, [conn]);

  if (gone) return null;
  return (
    <AnimatePresence onExitComplete={() => setGone(true)}>
      {visible && (
        <motion.div
          key="shadow-boot"
          dir="ltr"
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black px-6 select-none"
        >
          {/* faint grid, very calm */}
          <div aria-hidden className="boot-rain pointer-events-none absolute inset-0 opacity-[0.10]" />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.78) 82%)" }} />
          {/* ambient glow */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0.35] }}
            transition={{ duration: 2.4, ease: "easeOut" }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[130px]"
            style={{ background: "radial-gradient(circle, rgba(34,211,238,0.5), transparent 70%)" }}
          />

          {/* logo with rotating light ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div aria-hidden className="ring-spin absolute -inset-[7px] rounded-[34px]" />
            <div aria-hidden className="absolute -inset-[3px] rounded-[31px] bg-black" />
            <img
              src={LOGO_URL}
              alt="Shadow Protocol"
              draggable={false}
              className="logo-pulse relative aspect-square w-[min(56vw,230px)] rounded-[28px] object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.9 }}
            className="mono relative mt-9 text-center text-[11px] font-medium uppercase tracking-[0.34em] text-cyan-300/90"
          >
            {t.boot.line}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.9 }}
            className="mono relative mt-2 text-center text-[9.5px] uppercase tracking-[0.4em] text-white/40"
          >
            {t.boot.init}
          </motion.div>

          <p className="mono relative mt-7 h-[18px] text-[12px] text-cyan-200/80">
            {conn.slice(0, typed)}
            <span className="caret-blink text-cyan-300">▌</span>
          </p>

          {/* progress */}
          <div className="relative mt-5 w-[min(64vw,300px)]">
            <div className="mono mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-white/50">
              <span>{t.boot.loading}</span>
              <span className="text-cyan-300">{pct}%</span>
            </div>
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-cyan-200 transition-[width] duration-100 ease-linear" style={{ width: `${pct}%`, boxShadow: "0 0 14px rgba(34,211,238,0.9)" }} />
            </div>
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            transition={{ delay: 2, duration: 0.6 }}
            className="mono relative mt-9 text-[9.5px] uppercase tracking-[0.3em] text-white"
          >
            {t.boot.skip}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
