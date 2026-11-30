import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DURATION = 6200;
const TAGLINE = "LEARN · HACK · PROTECT";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@+=<>/\\";

/** falling cipher characters, drawn on a canvas behind the logo */
function CipherRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    let cols: number[] = [];
    const size = 16;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Array.from({ length: Math.ceil(w / size) }, () => Math.random() * -40);
    };
    resize();
    window.addEventListener("resize", resize);
    const start = performance.now();
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 55) return;
      last = t;
      const age = (t - start) / 1000;
      ctx.fillStyle = "rgba(2,3,5,0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size - 2}px "JetBrains Mono", monospace`;
      const fade = Math.min(1, age / 1.2);
      cols.forEach((y, i) => {
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const bright = Math.random() > 0.97;
        ctx.fillStyle = bright ? `rgba(255,236,170,${0.95 * fade})` : `rgba(245,184,46,${0.38 * fade})`;
        ctx.fillText(ch, i * size, y * size);
        cols[i] = y * size > h && Math.random() > 0.975 ? 0 : y + 1;
      });
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full opacity-60" />;
}

/** text that scrambles through random glyphs and settles letter by letter */
function Decode({ text, delay = 0 }: { text: string; delay?: number }) {
  const [out, setOut] = useState(() => text.replace(/[^ ·]/g, " "));
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + delay * 1000;
    const step = (t: number) => {
      const p = (t - t0) / 1500;
      if (p >= 1) return setOut(text);
      const n = Math.max(0, p) * text.length;
      setOut(
        text
          .split("")
          .map((ch, i) => (ch === " " || ch === "·" ? ch : p < 0 ? " " : i < n ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("")
      );
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, delay]);
  return <>{out}</>;
}

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), DURATION);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prev;
    };
  }, []);

  const easeOut = [0.16, 1, 0.3, 1] as const;

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="shadow-intro"
          dir="ltr"
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.12, filter: "blur(14px)" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#020305] select-none"
        >
          <CipherRain />

          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(2,3,5,0) 0%, rgba(2,3,5,0.82) 70%, #020305 100%)" }} />

          {/* light burst behind the logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 0, 0.9, 0.3], scale: [0.2, 0.2, 1.6, 1.1] }}
            transition={{ duration: 3, times: [0, 0.3, 0.55, 1], ease: "easeOut" }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[60px] sm:h-[760px] sm:w-[760px]"
            style={{ background: "radial-gradient(circle, #FFD97A, #F5B82E 35%, transparent 70%)" }}
          />

          {/* rotating light rays */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.5, 0.25], rotate: 90 }}
            transition={{ duration: DURATION / 1000, times: [0, 0.3, 0.5, 1], ease: "linear" }}
            className="pointer-events-none absolute h-[900px] w-[900px] rounded-full"
            style={{ background: "repeating-conic-gradient(from 0deg, rgba(245,184,46,0.16) 0deg 3deg, transparent 3deg 15deg)", maskImage: "radial-gradient(circle, black 0%, transparent 62%)", WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 62%)" }}
          />

          {/* logo stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.55, filter: "blur(22px) brightness(2.2)" }}
            animate={{ opacity: 1, scale: [0.55, 1.04, 1], filter: ["blur(22px) brightness(2.2)", "blur(0px) brightness(1.35)", "blur(0px) brightness(1)"] }}
            transition={{ duration: 2.2, delay: 1.1, ease: easeOut }}
            className="relative aspect-square w-[min(84vw,54vh,540px)]"
          >
            {/* gold ring that draws itself */}
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[6%] h-[112%] w-[112%]" fill="none">
              <motion.circle
                cx="50" cy="50" r="48.5" stroke="url(#g)" strokeWidth="0.5" strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0.55] }}
                transition={{ duration: 2.4, delay: 1.2, ease: "easeInOut" }}
                style={{ rotate: -90, transformOrigin: "50% 50%" }}
              />
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FFD97A" />
                  <stop offset="1" stopColor="#a9781a" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative h-full w-full overflow-hidden rounded-[26px]" style={{ boxShadow: "0 0 0 1px rgba(245,184,46,0.4), 0 40px 140px -20px rgba(245,184,46,0.45)" }}>
              <motion.img
                src="/shadow-protocol.jpg"
                alt="Shadow Protocol — Learn, Hack, Protect"
                draggable={false}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: DURATION / 1000, ease: "easeOut" }}
                className="h-full w-full object-cover"
              />
              <span className="pointer-events-none absolute inset-y-0 start-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" style={{ animation: "shine 1.8s 2.6s ease-in-out 1 both" }} />
            </div>
          </motion.div>

          {/* decoding tagline */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.7, duration: 0.8, ease: easeOut }}
            className="mono relative mt-8 text-center text-[11px] sm:text-[13px] font-medium tracking-[0.42em] text-[#FFD97A]"
            style={{ textShadow: "0 0 18px rgba(245,184,46,0.6)" }}
          >
            <Decode text={TAGLINE} delay={2.8} />
          </motion.div>

          {/* progress */}
          <div className="relative mt-6 h-[2px] w-[min(60vw,300px)] overflow-hidden rounded-full bg-white/10">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION / 1000 - 0.4, ease: "easeInOut" }}
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#a9781a] via-[#F5B82E] to-[#ffd97a]"
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0.25, 0.5] }}
            transition={{ delay: 3.2, duration: 2.4, repeat: Infinity }}
            className="mono mt-4 text-[9.5px] uppercase tracking-[0.28em] text-white"
          >
            tap anywhere to enter
          </motion.span>

          {/* cinematic letterbox bars */}
          <motion.span initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.3, duration: 1.2, ease: "easeInOut" }} className="pointer-events-none absolute inset-x-0 top-0 h-[16vh] origin-top bg-black" />
          <motion.span initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.3, duration: 1.2, ease: "easeInOut" }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[16vh] origin-bottom bg-black" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
