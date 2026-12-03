import { useEffect, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";

const EXIT_MS = 650;
const DONE_AT = 8000;
const LOGS = [
  "> Establishing secure connection...",
  "> Loading encryption modules...",
  "> Checking security protocols...",
  "> Initializing cryptographic systems...",
  "> All systems operational.",
];
const RAIN_CHARS = "01{}[]<>/#$%&*+=01";

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [pct, setPct] = useState(0);
  const [welcome, setWelcome] = useState(false);
  const doneRef = useRef(false);
  const rainRef = useRef<HTMLCanvasElement>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    setTimeout(() => {
      setGone(true);
      onDone();
    }, EXIT_MS);
  };

  // master auto-enter
  useEffect(() => {
    const t = setTimeout(finish, DONE_AT);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // progress counter 1.4s -> 6.0s, then welcome phase
  useEffect(() => {
    const start = performance.now() + 1400;
    const dur = 4600;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / dur));
      setPct(Math.round(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setWelcome(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // dense matrix rain: letters, digits and symbols
  useEffect(() => {
    try {
      const canvas = rainRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = 12;
      const n = Math.min(64, Math.max(20, Math.floor(w / 14)));
      const gap = w / n;
      const drops = Array.from({ length: n }, (_, i) => ({
        x: gap * i + gap / 2,
        y: Math.random() * h,
        v: 0.35 + Math.random() * 0.85,
        a: 0.10 + Math.random() * 0.24,
      }));
      let raf = 0;
      const tick = () => {
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        ctx.fillRect(0, 0, w, h);
        ctx.font = `${fs}px ui-monospace, monospace`;
        ctx.textAlign = "center";
        for (const d of drops) {
          const ch = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
          ctx.fillStyle = `rgba(103,232,249,${d.a})`;
          ctx.fillText(ch, d.x, d.y);
          if (!reduced) {
            d.y += d.v * fs;
            if (d.y > h + fs) {
              d.y = -fs;
              d.v = 0.35 + Math.random() * 0.85;
              d.a = 0.10 + Math.random() * 0.24;
            }
          }
        }
        raf = requestAnimationFrame(tick);
      };
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      tick();
      return () => cancelAnimationFrame(raf);
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      onClick={finish}
      className="intro-failsafe fixed inset-0 z-[999] overflow-hidden cursor-pointer select-none"
      style={{
        background: "#000",
        display: gone ? "none" : undefined,
        pointerEvents: exiting ? "none" : "auto",
        animation: exiting
          ? `intro-exit ${EXIT_MS}ms cubic-bezier(.6,0,.8,.4) forwards`
          : undefined,
      }}
    >
      <style>{`
        @keyframes intro-exit {
          0% { opacity: 1; transform: scale(1); filter: blur(0); }
          100% { opacity: 0; transform: scale(1.22); filter: blur(14px); }
        }
        @keyframes intro-gone { to { visibility: hidden; } }
        .intro-failsafe { animation: intro-gone 0.01s linear 11s forwards; }
        @keyframes boot-in {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes welcome-in {
          0% { opacity: 0; transform: scale(1.14); filter: blur(10px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes welcome-glow {
          0%, 100% { text-shadow: 0 0 18px rgba(34,211,238,.5), 0 0 60px rgba(34,211,238,.25); }
          50% { text-shadow: 0 0 30px rgba(34,211,238,.85), 0 0 90px rgba(34,211,238,.4); }
        }
        @keyframes logo-pop {
          0% { opacity: 0; transform: scale(1.4); filter: blur(14px) brightness(2); }
          100% { opacity: 1; transform: scale(1); filter: blur(0) brightness(1); }
        }
        @keyframes bar-glow {
          0%, 100% { box-shadow: 0 0 12px rgba(34,211,238,.5); }
          50% { box-shadow: 0 0 22px rgba(34,211,238,.85); }
        }
      `}</style>

      <canvas ref={rainRef} aria-hidden className="absolute inset-0" />

      {/* center spotlight so text reads over the rain */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(52% 42% at 50% 46%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 58%, transparent 100%)",
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6" dir="ltr">
        {!welcome ? (
          <>
            <div
              className="mono text-[10px] tracking-[0.34em] uppercase"
              style={{ color: "rgba(103,232,249,0.75)", animation: "boot-in .5s ease .2s both" }}
            >
              Shadow Protocol // System Boot
            </div>

            <h1
              className="mt-5 text-center text-[30px] font-extrabold leading-[1.15] tracking-[0.06em] sm:text-[44px]"
              style={{ fontFamily: "var(--font-display)", animation: "boot-in .6s cubic-bezier(.2,.8,.3,1) .5s both" }}
            >
              <span style={{ color: "#22d3ee", textShadow: "0 0 24px rgba(34,211,238,.55)" }}>
                INITIALIZING
              </span>
              <br />
              <span className="text-white">SECURITY SYSTEM</span>
            </h1>

            <div className="mono mt-7 w-full max-w-[340px] text-start text-[11.5px] leading-[1.9]">
              {LOGS.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color: i === LOGS.length - 1 ? "rgba(110,231,183,0.95)" : "rgba(103,232,249,0.8)",
                    animation: `boot-in .45s ease ${1.0 + i * 0.55}s both`,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="mt-7 w-full max-w-[340px]" style={{ animation: "boot-in .5s ease 1.1s both" }}>
              <div className="mono mb-2 flex items-center justify-between text-[10px] tracking-[0.24em] uppercase"
                style={{ color: "rgba(103,232,249,0.85)" }}>
                <span>System Loading</span>
                <span>{pct}%</span>
              </div>
              <div className="h-[6px] w-full overflow-hidden rounded-full border border-cyan-400/30 bg-cyan-950/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-cyan-300 to-cyan-400"
                  style={{
                    width: `${pct}%`,
                    transition: "width .12s linear",
                    animation: "bar-glow 1.6s ease-in-out infinite",
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center" style={{ animation: "welcome-in .7s cubic-bezier(.2,.8,.3,1) both" }}>
            <img
              src={LOGO_S_TRANSPARENT_URL}
              alt=""
              draggable={false}
              className="h-[130px] w-[130px] object-contain"
              style={{ animation: "logo-pop .8s cubic-bezier(.2,.8,.3,1) both" }}
            />
            <div
              className="mt-6 text-center text-[24px] font-extrabold tracking-[0.18em] text-white sm:text-[32px]"
              style={{ fontFamily: "var(--font-display)", animation: "welcome-glow 2s ease-in-out .2s infinite" }}
            >
              WELCOME TO
              <br />
              <span style={{ color: "#22d3ee" }}>SHADOW PROTOCOL</span>
            </div>
          </div>
        )}
      </div>

      <div
        className="absolute bottom-10 inset-x-0 text-center mono text-[10px] tracking-[.35em] uppercase"
        style={{ color: "rgba(100,116,139,.8)", animation: "boot-in .8s ease 2.6s both" }}
      >
        tap anywhere to skip
      </div>
    </div>
  );
}
