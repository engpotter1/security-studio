import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DURATION = 6600;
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

const GOLD = "#F5B82E";
const easeStrike = [0.12, 0.9, 0.2, 1] as const;

/** one letter that slams in with a flash */
function Strike({ ch, delay, className = "", style }: { ch: string; delay: number; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 2.8, y: -16, skewX: -22, filter: "blur(14px) brightness(5)" }}
      animate={{ opacity: [0, 1, 1], scale: [2.8, 0.94, 1], y: [-16, 2, 0], skewX: [-22, 4, -8], filter: ["blur(14px) brightness(5)", "blur(0px) brightness(2.4)", "blur(0px) brightness(1)"] }}
      transition={{ duration: 0.34, delay, ease: easeStrike, times: [0, 0.6, 1] }}
      className={`inline-block ${className}`}
      style={style}
    >
      {ch === " " ? "\u00A0" : ch}
    </motion.span>
  );
}

const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
  const r = 90 + (i % 5) * 38;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.55, s: 2 + (i % 3) * 1.5 };
});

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

  const goldGrad = "linear-gradient(180deg,#FFF3C4 0%,#F5B82E 45%,#9a6a14 100%)";
  const silverGrad = "linear-gradient(180deg,#ffffff 0%,#cfd3da 50%,#7c828d 100%)";

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="shadow-intro"
          dir="ltr"
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.18, filter: "blur(16px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[9999] flex cursor-pointer items-center justify-center overflow-hidden bg-[#020305] select-none"
        >
          <CipherRain />
          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(2,3,5,0) 0%, rgba(2,3,5,0.8) 72%, #020305 100%)" }} />

          {/* flashes: crown drop and SHADOW slam */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 0.55, 0] }} transition={{ delay: 2.05, duration: 0.35 }} className="pointer-events-none absolute inset-0 bg-[#FFE9A8]" />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 0.35, 0] }} transition={{ delay: 3.1, duration: 0.3 }} className="pointer-events-none absolute inset-0 bg-white" />

          {/* the whole stage shakes on impact */}
          <motion.div
            animate={{ x: [0, 0, -9, 8, -5, 3, 0], y: [0, 0, 5, -6, 3, -2, 0] }}
            transition={{ duration: 0.5, delay: 3.05, times: [0, 0.01, 0.2, 0.4, 0.6, 0.8, 1] }}
            className="relative aspect-square w-[min(96vw,80vh,760px)]"
            style={{ containerType: "inline-size" } as React.CSSProperties}
          >
            {/* gold halo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 0.5, 0.28], scale: [0.4, 1.3, 1] }}
              transition={{ duration: 3, delay: 0.4, ease: "easeOut" }}
              className="pointer-events-none absolute inset-[6%] rounded-full blur-[50px]"
              style={{ background: "radial-gradient(circle, #F5B82E, transparent 68%)" }}
            />

            <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".5" stopColor="#F5B82E" /><stop offset="1" stopColor="#8a5c0e" /></linearGradient>
                <radialGradient id="globe" cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#3a3a3a" /><stop offset="1" stopColor="#07070a" /></radialGradient>
                <clipPath id="gclip"><circle cx="200" cy="205" r="150" /></clipPath>
                <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1b1f" /><stop offset="1" stopColor="#000" /></linearGradient>
              </defs>

              {/* globe with drifting continents */}
              <motion.circle cx="200" cy="205" r="150" fill="url(#globe)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }} />
              <g clipPath="url(#gclip)">
                <motion.g
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 0.55, x: -40 }}
                  transition={{ opacity: { delay: 0.8, duration: 1.2 }, x: { duration: 7, ease: "linear" } }}
                  fill="#6b6b6b"
                >
                  <path d="M90 150 C110 125 150 120 170 140 C180 160 160 175 150 190 C140 215 120 200 105 185 C90 175 80 165 90 150Z" />
                  <path d="M170 235 C190 225 210 240 205 270 C200 295 185 305 175 290 C165 270 160 245 170 235Z" />
                  <path d="M235 140 C265 120 305 130 320 155 C325 180 300 190 285 205 C270 225 255 215 250 195 C240 180 225 160 235 140Z" />
                  <path d="M260 235 C280 232 300 245 296 265 C290 280 270 282 260 270 C252 258 250 240 260 235Z" />
                </motion.g>
              </g>

              {/* gold rings draw themselves */}
              <motion.circle cx="200" cy="205" r="158" stroke="url(#gold)" strokeWidth="3.2" strokeLinecap="round" style={{ rotate: -90, transformOrigin: "200px 205px" }} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.5, delay: 0.25, ease: "easeInOut" }} />
              <motion.circle cx="200" cy="205" r="168" stroke={GOLD} strokeWidth="0.8" strokeDasharray="3 7" initial={{ opacity: 0 }} animate={{ opacity: 0.7, rotate: 360 }} transition={{ opacity: { delay: 1, duration: 0.8 }, rotate: { duration: 40, ease: "linear", repeat: Infinity } }} style={{ transformOrigin: "200px 205px" }} />

              {/* hooded figure rises */}
              <motion.g initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}>
                <path d="M200 76 C226 120 262 170 268 214 C271 236 262 252 250 262 L336 306 L336 352 L64 352 L64 306 L150 262 C138 252 129 236 132 214 C138 170 174 120 200 76Z" fill="url(#hood)" stroke="url(#gold)" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M96 330 C130 300 160 290 176 276 M304 330 C270 300 240 290 224 276 M200 84 C196 110 190 130 184 150" stroke={GOLD} strokeOpacity=".28" strokeWidth="1.2" />
                <path d="M200 140 C172 152 158 186 162 226 C164 246 180 258 200 258 C220 258 236 246 238 226 C242 186 228 152 200 140Z" fill="#000" stroke={GOLD} strokeOpacity=".4" strokeWidth="1" />
                {/* hand: finger over the lips */}
                <motion.g initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.75, duration: 0.5 }}>
                  <rect x="193" y="214" width="15" height="84" rx="7.5" fill="#0b0b0e" stroke="url(#gold)" strokeWidth="1.4" />
                  <ellipse cx="214" cy="304" rx="34" ry="20" fill="#0b0b0e" stroke="url(#gold)" strokeWidth="1.4" />
                  <path d="M190 296 C200 290 214 290 226 296" stroke={GOLD} strokeOpacity=".35" strokeWidth="1" />
                </motion.g>
              </motion.g>

              {/* crown drops in with a bounce */}
              <motion.g initial={{ opacity: 0, y: -120 }} animate={{ opacity: 1, y: [-120, 6, -3, 0] }} transition={{ delay: 1.9, duration: 0.55, ease: "easeOut", times: [0, 0.6, 0.82, 1] }}>
                <path d="M146 80 L152 30 L178 56 L200 16 L222 56 L248 30 L254 80 Z" fill="url(#gold)" stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
                <rect x="146" y="78" width="108" height="9" rx="2" fill="url(#gold)" stroke="#fff3c4" strokeWidth=".8" />
                {[152, 178, 200, 222, 248].map((x, i) => <circle key={i} cx={x} cy={i % 2 === 0 ? 30 : 56} r="3" fill="#fff" />)}
              </motion.g>
              {/* shockwave when the crown lands */}
              <motion.circle cx="200" cy="82" r="10" stroke="#FFE9A8" strokeWidth="2" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: [0, 0.9, 0], scale: [0.3, 9, 14] }} transition={{ delay: 2.02, duration: 0.8, ease: "easeOut" }} style={{ transformOrigin: "200px 82px" }} />
            </svg>

            {/* SHADOW strikes in letter by letter */}
            <div className="absolute inset-x-0 flex justify-center" style={{ top: "56%" }}>
              <div className="font-display font-black italic uppercase leading-none" style={{ fontSize: "21cqw", letterSpacing: "-0.01em" }}>
                {"SHADOW".split("").map((c, i) => (
                  <Strike key={i} ch={c} delay={2.55 + i * 0.1} style={{ backgroundImage: silverGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.9))" }} />
                ))}
              </div>
            </div>

            {/* PROTOCOL flashes in */}
            <div className="absolute inset-x-0 flex justify-center" style={{ top: "76%" }}>
              <div className="font-bold uppercase leading-none" style={{ fontFamily: "'Cinzel', Georgia, serif", fontSize: "9.6cqw", letterSpacing: "0.12em" }}>
                {"PROTOCOL".split("").map((c, i) => (
                  <Strike key={i} ch={c} delay={3.3 + i * 0.065} style={{ backgroundImage: goldGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }} />
                ))}
              </div>
            </div>
            <motion.span initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: [0, 1, 0.5] }} transition={{ delay: 3.75, duration: 0.7, ease: "easeOut" }} className="absolute left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-[#F5B82E] to-transparent" style={{ top: "89%" }} />

            {/* LEARN . HACK . PROTECT: three quick bursts */}
            <div className="mono absolute inset-x-0 flex justify-center gap-[3.2cqw] font-medium uppercase" style={{ top: "91%", fontSize: "3.4cqw", letterSpacing: "0.3em", color: "#e9e6dc" }}>
              {["LEARN", "HACK", "PROTECT"].map((w, i) => (
                <motion.span key={w} initial={{ opacity: 0, scale: 1.8, filter: "blur(8px) brightness(4)" }} animate={{ opacity: [0, 1, 1], scale: [1.8, 1, 1], filter: ["blur(8px) brightness(4)", "blur(0px) brightness(2)", "blur(0px) brightness(1)"] }} transition={{ delay: 3.95 + i * 0.22, duration: 0.3, times: [0, 0.5, 1] }} style={{ textShadow: "0 0 12px rgba(245,184,46,.7)" }}>
                  {w}
                </motion.span>
              ))}
            </div>

            {/* shield and lock draw at the bottom */}
            <motion.svg viewBox="0 0 40 46" className="absolute left-1/2 -translate-x-1/2" style={{ top: "96.5%", width: "7.5cqw" }} fill="none" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 4.7, duration: 0.5, ease: easeStrike }}>
              <path d="M20 2 L37 8 V22 C37 33 29 41 20 44 C11 41 3 33 3 22 V8 Z" fill="#0b0b0e" stroke="url(#gold)" strokeWidth="2" />
              <rect x="13" y="21" width="14" height="11" rx="2" fill="url(#gold)" />
              <path d="M15.5 21 V17 a4.5 4.5 0 0 1 9 0 V21" stroke="url(#gold)" strokeWidth="2" />
            </motion.svg>

            {/* sparks burst from the SHADOW slam */}
            {SPARKS.map((sp, i) => (
              <motion.span key={i} initial={{ opacity: 0, x: 0, y: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], x: sp.x * 1.6, y: sp.y * 1.6 + 40, scale: [0, 1, 0.4] }} transition={{ delay: 3.1, duration: 0.9 + (i % 4) * 0.12, ease: "easeOut" }} className="pointer-events-none absolute rounded-full" style={{ left: "50%", top: "66%", width: sp.s, height: sp.s, background: i % 2 ? "#FFE9A8" : GOLD, boxShadow: "0 0 8px 2px rgba(245,184,46,.8)" }} />
            ))}
          </motion.div>

          {/* progress and skip hint */}
          <div className="absolute inset-x-0 bottom-[4vh] flex flex-col items-center gap-3">
            <div className="h-[2px] w-[min(52vw,260px)] overflow-hidden rounded-full bg-white/10">
              <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DURATION / 1000 - 0.5, ease: "easeInOut" }} className="block h-full origin-left bg-gradient-to-r from-[#a9781a] via-[#F5B82E] to-[#ffd97a]" />
            </div>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: [0, 0.5, 0.25, 0.5] }} transition={{ delay: 1.5, duration: 2.4, repeat: Infinity }} className="mono text-[9.5px] uppercase tracking-[0.28em] text-white">
              tap anywhere to enter
            </motion.span>
          </div>

          {/* cinematic letterbox bars */}
          <motion.span initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.2, duration: 1, ease: "easeInOut" }} className="pointer-events-none absolute inset-x-0 top-0 h-[14vh] origin-top bg-black" />
          <motion.span initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.2, duration: 1, ease: "easeInOut" }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[14vh] origin-bottom bg-black" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
