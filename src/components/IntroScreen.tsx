import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dict } from "../i18n/ui";
import { LOGO_S_URL } from "../assets-logo-s";

const DURATION = 4900;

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
  const [typed, setTyped] = useState(0);

  const conn = t.boot.conn;

  /* burst particles: converge from scattered positions to the logo center */
  const burst = useMemo(() => {
    const r = prand(7331);
    return Array.from({ length: 42 }, (_, i) => {
      const ang = r() * Math.PI * 2;
      const dist = 180 + r() * 320;
      return {
        id: i,
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist * 0.8,
        s: 1.5 + r() * 2.5,
        d: 0.85 + r() * 0.5,
        delay: 0.9 + r() * 0.55,
      };
    });
  }, []);

  /* ambient drifters that stay the whole time */
  const drift = useMemo(() => {
    const r = prand(1337);
    return Array.from({ length: 20 }, (_, i) => ({
      id: i, x: r() * 100, y: r() * 100, s: 1 + r() * 2, d: 5 + r() * 7, delay: r() * 6, o: 0.2 + r() * 0.4,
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
      const start = 2500;
      const span = 1300;
      const n = Math.max(0, Math.min(conn.length, Math.floor(((el - start) / span) * conn.length)));
      setTyped(n);
      if (el < DURATION) requestAnimationFrame(tick);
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
          initial={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.18, filter: "blur(12px)" }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          onClick={finish}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black px-6 select-none"
        >
          {/* ambient drifting particles */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {drift.map((p) => (
              <span
                key={p.id}
                className="boot-particle absolute rounded-full bg-cyan-300"
                style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, opacity: p.o, animationDuration: `${p.d}s`, animationDelay: `${p.delay}s` }}
              />
            ))}
          </div>

          {/* light streaks */}
          {[0.3, 0.75, 1.15].map((d, i) => (
            <motion.div
              key={i}
              aria-hidden
              initial={{ x: i % 2 ? "135%" : "-135%" }}
              animate={{ x: i % 2 ? "-135%" : "135%" }}
              transition={{ duration: 1.35, delay: d, ease: [0.3, 0.6, 0.4, 1] }}
              className="pointer-events-none absolute inset-y-0 w-[42%] skew-x-[-18deg]"
              style={{ background: `linear-gradient(90deg, transparent, rgba(34,211,238,${0.07 + i * 0.03}), rgba(165,243,252,${0.12 + i * 0.04}), rgba(34,211,238,${0.07 + i * 0.03}), transparent)` }}
            />
          ))}

          {/* vignette */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.82) 85%)" }} />

          {/* logo stage */}
          <div className="relative">
            {/* burst particles converging into the logo */}
            <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
              {burst.map((p) => (
                <motion.span
                  key={p.id}
                  className="absolute rounded-full bg-cyan-300"
                  style={{ width: p.s, height: p.s, boxShadow: "0 0 8px rgba(34,211,238,0.9)" }}
                  initial={{ x: p.x, y: p.y, opacity: 0 }}
                  animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: p.d, delay: p.delay, ease: [0.5, 0, 0.75, 0.4], times: [0, 0.25, 0.8, 1] }}
                />
              ))}
            </div>

            {/* flash as particles land */}
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 0.85, 0] }}
              transition={{ duration: 1.1, delay: 1.75, times: [0, 0.35, 0.55, 1] }}
              className="pointer-events-none absolute -inset-24 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(165,243,252,0.75), rgba(34,211,238,0.25) 45%, transparent 70%)", filter: "blur(18px)" }}
            />

            {/* the S emblem assembling */}
            <motion.div
              initial={{ opacity: 0, scale: 1.7, filter: "blur(22px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.25, delay: 1.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 2.8 }}>
                <img
                  src={LOGO_S_URL}
                  alt="Shadow Protocol"
                  draggable={false}
                  className="logo-pulse relative aspect-square w-[min(50vw,205px)] rounded-[30px] object-cover"
                />
              </motion.div>
            </motion.div>

            {/* orbit rings */}
            <motion.div
              aria-hidden
              initial={{ opacity: 0, scale: 0.7, rotate: -40 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, delay: 2.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 grid place-items-center"
            >
              <div className="ring-spin absolute h-[min(64vw,265px)] w-[min(64vw,265px)] rounded-full" />
              <div className="absolute h-[min(64vw,265px)] w-[min(64vw,265px)] rounded-full border border-cyan-300/15" />
            </motion.div>
          </div>

          {/* name reveal */}
          <motion.div
            initial={{ opacity: 0, y: 16, letterSpacing: "0.7em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.32em" }}
            transition={{ delay: 2.65, duration: 1.0, ease: [0.22, 0.8, 0.24, 1] }}
            className="text-shimmer relative mt-11 text-center text-[16px] font-bold uppercase sm:text-[18px]"
            style={{ fontFamily: "var(--font-display)", filter: "drop-shadow(0 0 22px rgba(34,211,238,0.5))" }}
          >
            {t.boot.line}
          </motion.div>

          {/* connection typewriter */}
          <p className="mono relative mt-6 h-[18px] text-[11.5px] text-cyan-200/70">
            {conn.slice(0, typed)}
            <span className="caret-blink text-cyan-300">▌</span>
          </p>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.38 }}
            transition={{ delay: 3.4, duration: 0.6 }}
            className="mono relative mt-10 text-[9.5px] uppercase tracking-[0.3em] text-white"
          >
            {t.boot.skip}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
