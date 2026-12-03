import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dict } from "../i18n/ui";
import { LOGO_S_URL } from "../assets-logo-s";

const DURATION = 4600;

/* deterministic pseudo-random for particle layout */
const prand = (seed: number) => {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
};

export default function IntroScreen({ onDone, t }: { onDone: () => void; t: Dict }) {
  const [gone, setGone] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);
  const [typed, setTyped] = useState(0);

  const conn = t.boot.conn;

  const particles = useMemo(() => {
    const r = prand(1337);
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      x: r() * 100,
      y: r() * 100,
      s: 1 + r() * 2.2,
      d: 5 + r() * 7,
      delay: r() * 6,
      o: 0.25 + r() * 0.5,
    }));
  }, []);

  const finish = () => {
    onDone();
    setVisible(false);
  };

  useEffect(() => {
    const timer = setTimeout(finish, DURATION);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const started = performance.now();
    const tick = () => {
      const el = performance.now() - started;
      const p = Math.min(100, Math.round((el / DURATION) * 100));
      setPct(p);
      const start = 1300;
      const span = 1500;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          exit={{ opacity: 0, filter: "blur(10px)", scale: 1.04 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          onClick={finish}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black px-6 select-none"
        >
          {/* particles */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {particles.map((p) => (
              <span
                key={p.id}
                className="boot-particle absolute rounded-full bg-cyan-300"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: p.s,
                  height: p.s,
                  opacity: p.o,
                  animationDuration: `${p.d}s`,
                  animationDelay: `${p.delay}s`,
                }}
              />
            ))}
          </div>

          {/* light sweep */}
          <motion.div
            aria-hidden
            initial={{ x: "-130%" }}
            animate={{ x: "130%" }}
            transition={{ duration: 1.6, delay: 0.25, ease: [0.3, 0.6, 0.4, 1] }}
            className="pointer-events-none absolute inset-y-0 w-[45%] skew-x-[-18deg]"
            style={{ background: "linear-gradient(90deg, transparent, rgba(34,211,238,0.10), rgba(165,243,252,0.16), rgba(34,211,238,0.10), transparent)" }}
          />

          {/* vignette + ambient glow */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.8) 84%)" }} />
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0.4] }}
            transition={{ duration: 2.6, ease: "easeOut" }}
            className="pointer-events-none absolute h-[460px] w-[460px] rounded-full blur-[130px]"
            style={{ background: "radial-gradient(circle, rgba(34,211,238,0.5), transparent 70%)" }}
          />

          {/* logo reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.62, filter: "blur(14px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div aria-hidden className="ring-spin absolute -inset-[9px] rounded-[40px]" />
            <div aria-hidden className="absolute -inset-[3px] rounded-[35px] bg-black" />
            <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}>
              <img
                src={LOGO_S_URL}
                alt="Shadow Protocol"
                draggable={false}
                className="logo-pulse relative aspect-square w-[min(54vw,220px)] rounded-[32px] object-cover"
              />
            </motion.div>
          </motion.div>

          {/* wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 14, letterSpacing: "0.6em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.34em" }}
            transition={{ delay: 0.9, duration: 1.1, ease: [0.22, 0.8, 0.24, 1] }}
            className="relative mt-10 text-center text-[15px] font-bold uppercase text-cyan-200 sm:text-[17px]"
            style={{ fontFamily: "var(--font-display)", textShadow: "0 0 26px rgba(34,211,238,0.55)" }}
          >
            {t.boot.line}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.9 }}
            className="mono relative mt-2.5 text-center text-[9.5px] uppercase tracking-[0.42em] text-white/40"
          >
            {t.boot.init}
          </motion.div>

          <p className="mono relative mt-8 h-[18px] text-[12px] text-cyan-200/80">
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
              <div className="relative h-full rounded-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-cyan-200 transition-[width] duration-100 ease-linear" style={{ width: `${pct}%`, boxShadow: "0 0 16px rgba(34,211,238,0.95)" }}>
                <span className="absolute right-0 top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-cyan-100" style={{ boxShadow: "0 0 10px 2px rgba(165,243,252,0.9)" }} />
              </div>
            </div>
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 2.2, duration: 0.6 }}
            className="mono relative mt-9 text-[9.5px] uppercase tracking-[0.3em] text-white"
          >
            {t.boot.skip}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
