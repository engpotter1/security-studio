import { useEffect, useMemo, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";

const DURATION = 4800;
const EXIT_MS = 650;

type Particle = {
  x: number; y: number; dx: number; dy: number;
  size: number; delay: number; dur: number; hue: number;
};

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);

  const particles = useMemo<Particle[]>(() => {
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 54 }, () => {
      const angle = rnd() * Math.PI * 2;
      const dist = 38 + rnd() * 46; // vw-ish distance from center
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist * 1.3;
      return {
        x, y,
        dx: -x, dy: -y,
        size: 1.5 + rnd() * 2.8,
        delay: rnd() * 0.5,
        dur: 1.15 + rnd() * 0.45,
        hue: 185 + rnd() * 20,
      };
    });
  }, []);

  const finish = () => {
    setExiting((was) => {
      if (!was) {
        onDone();
        setTimeout(() => setGone(true), EXIT_MS);
      }
      return true;
    });
  };

  useEffect(() => {
    const t = setTimeout(finish, DURATION);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const letters = "SHADOW".split("");
  const rainRef = useRef<HTMLCanvasElement>(null);

  // binary 0/1 rain, inspired by the reference intro's falling-code backdrop
  useEffect(() => {
    try {
    const canvas = rainRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fs = 13;
    const n = Math.min(46, Math.max(18, Math.floor(w / 18)));
    const gap = w / n;
    const drops = Array.from({ length: n }, (_, i) => ({
      x: gap * i + gap / 2,
      y: Math.random() * h,
      v: 0.5 + Math.random() * 1.1,
    }));
    let raf = 0;
    const tick = () => {
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${fs}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      for (const d of drops) {
        const ch = Math.random() > 0.5 ? "1" : "0";
        ctx.fillStyle = "rgba(165,243,252,0.85)";
        ctx.fillText(ch, d.x, d.y);
        d.y += d.v * fs;
        if (d.y > h + fs) { d.y = -fs; d.v = 0.5 + Math.random() * 1.1; }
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
        @keyframes p-converge {
          0% { transform: translate(0,0) scale(1); opacity: 0; }
          12% { opacity: 1; }
          82% { opacity: 1; }
          100% { transform: translate(var(--dx), var(--dy)) scale(.3); opacity: 0; }
        }
        @keyframes streak-sweep {
          0% { transform: translateX(-140vw) skewX(-18deg); opacity: 0; }
          18% { opacity: .9; }
          100% { transform: translateX(140vw) skewX(-18deg); opacity: 0; }
        }
        @keyframes logo-form {
          0% { opacity: 0; transform: scale(1.55); filter: blur(22px) brightness(2.4); }
          55% { opacity: 1; filter: blur(3px) brightness(1.6); }
          100% { opacity: 1; transform: scale(1); filter: blur(0) brightness(1); }
        }
        @keyframes shockwave {
          0% { transform: scale(.28); opacity: .95; border-width: 3px; }
          100% { transform: scale(2.4); opacity: 0; border-width: 1px; }
        }
        @keyframes shockwave-2 {
          0% { transform: scale(.28); opacity: .6; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        @keyframes orbit-sweep {
          0% { transform: rotate(-120deg); opacity: 0; }
          25% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: rotate(420deg); opacity: 0; }
        }
        @keyframes orbit-ring-in {
          0% { transform: scale(.6) rotate(-30deg); opacity: 0; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes letter-in {
          0% { opacity: 0; transform: translateY(14px); filter: blur(6px); letter-spacing: .9em; }
          60% { opacity: 1; filter: blur(0); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes glint {
          0% { background-position: 220% 0; }
          100% { background-position: -220% 0; }
        }
        @keyframes logo-breathe {
          0%, 100% { filter: drop-shadow(0 0 18px rgba(34,211,238,.45)); }
          50% { filter: drop-shadow(0 0 34px rgba(34,211,238,.75)); }
        }
        @keyframes intro-gone { to { visibility: hidden; } }
        .intro-failsafe { animation: intro-gone 0.01s linear 6.8s forwards; }
        @keyframes ambient-star {
          0%, 100% { opacity: .12; }
          50% { opacity: .55; }
        }
      `}</style>

      <canvas ref={rainRef} aria-hidden className="absolute inset-0 opacity-70" />

      {/* soft center spotlight so the logo reads over the rain */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(46% 38% at 50% 46%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)" }}
      />

      {/* ambient static stars */}
      {Array.from({ length: 26 }).map((_, i) => {
        const sx = (i * 149) % 100;
        const sy = (i * 233) % 100;
        return (
          <span
            key={`star-${i}`}
            className="absolute rounded-full bg-cyan-200"
            style={{
              left: `${sx}%`, top: `${sy}%`,
              width: 1.5, height: 1.5,
              animation: `ambient-star ${2.2 + (i % 5) * 0.7}s ease-in-out ${(i % 7) * 0.3}s infinite`,
            }}
          />
        );
      })}

      {/* light streaks */}
      {[0.15, 0.75].map((d, i) => (
        <div
          key={`streak-${i}`}
          className="absolute top-0 h-full w-[30vw] pointer-events-none"
          style={{
            left: 0,
            background:
              "linear-gradient(90deg, transparent, rgba(103,232,249,.14) 45%, rgba(255,255,255,.30) 50%, rgba(103,232,249,.14) 55%, transparent)",
            animation: `streak-sweep 1.15s cubic-bezier(.7,0,.3,1) ${d}s both`,
          }}
        />
      ))}

      {/* converging particles */}
      {particles.map((p, i) => (
        <span
          key={`p-${i}`}
          className="absolute rounded-full"
          style={{
            left: `calc(50% + ${p.x}vw)`,
            top: `calc(50% + ${p.y}vh)`,
            width: p.size, height: p.size,
            background: `hsl(${p.hue} 95% 70%)`,
            boxShadow: `0 0 ${p.size * 3}px hsl(${p.hue} 95% 65%)`,
            ["--dx" as string]: `${p.dx}vw`,
            ["--dy" as string]: `${p.dy}vh`,
            animation: `p-converge ${p.dur}s cubic-bezier(.55,.06,.35,.95) ${p.delay}s both`,
          }}
        />
      ))}

      {/* center stack */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* shockwaves */}
          <span
            className="absolute rounded-full border-cyan-300"
            style={{
              width: 230, height: 230,
              animation: "shockwave 1.15s cubic-bezier(.2,.6,.3,1) 1.7s both",
            }}
          />
          <span
            className="absolute rounded-full border border-cyan-400/70"
            style={{
              width: 230, height: 230,
              animation: "shockwave-2 1.3s cubic-bezier(.2,.6,.3,1) 1.85s both",
            }}
          />
          {/* orbit ring sweep */}
          <span
            className="absolute rounded-full"
            style={{
              width: 250, height: 250,
              border: "1px solid rgba(34,211,238,.28)",
              animation: "orbit-ring-in .9s cubic-bezier(.2,.8,.3,1) 1.55s both",
            }}
          />
          <span
            className="absolute rounded-full"
            style={{
              width: 250, height: 250,
              background:
                "conic-gradient(from 0deg, transparent 0deg, rgba(103,232,249,.9) 42deg, transparent 84deg)",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
              mask:
                "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
              animation: "orbit-sweep 2.1s cubic-bezier(.4,.1,.3,1) 1.55s both",
            }}
          />
          {/* the transparent S logo */}
          <img
            src={LOGO_S_TRANSPARENT_URL}
            alt=""
            draggable={false}
            className="relative w-[190px] h-[190px] object-contain"
            style={{
              animation:
                "logo-form 1.15s cubic-bezier(.2,.75,.25,1) 1.05s both, logo-breathe 2.6s ease-in-out 2.4s infinite",
            }}
          />
        </div>

        {/* wordmark */}
        <div className="mt-9 flex" dir="ltr">
          {letters.map((ch, i) => (
            <span
              key={i}
              className="text-[34px] font-extrabold tracking-[.42em] -mr-[.42em]"
              style={{
                color: "transparent",
                backgroundImage:
                  "linear-gradient(100deg, #22d3ee 38%, #ffffff 50%, #22d3ee 62%)",
                backgroundSize: "220% 100%",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                animation: `letter-in .55s cubic-bezier(.2,.8,.3,1) ${2.05 + i * 0.13}s both, glint 1.1s linear ${2.1 + i * 0.13}s 1 both`,
                textShadow: "none",
              }}
            >
              {ch}
            </span>
          ))}
        </div>
        <div
          className="mt-3 text-[15px] font-semibold tracking-[.55em] text-cyan-500/0 uppercase"
          style={{
            animation: "letter-in .8s ease 3.35s both",
            color: "rgba(125,231,249,.9)",
            textShadow: "0 0 18px rgba(34,211,238,.65)",
          }}
        >
          Protocol
        </div>
      </div>

      {/* skip hint */}
      <div
        className="absolute bottom-10 inset-x-0 text-center text-[10px] tracking-[.35em] text-slate-500 uppercase"
        style={{ animation: "letter-in .8s ease 2.8s both" }}
      >
        tap anywhere to skip
      </div>
    </div>
  );
}
