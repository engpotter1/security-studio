import { useEffect, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";

const EXIT_MS = 650;
const DONE_AT = 12400;
/* timeline (ms from mount) */
const T_RAIN = 3400; // slow rain reaches the bottom: logo + wordmark leave
const T_TEXT = 3600; // title page: binary phrase, then decode
const T_BAR_START = 5600;
const T_FREEZE = 7900; // bar holds at 67%
const T_RECOVER = 10200; // breach ends, recovery message
const T_RESUME = 11000; // bar resumes
const T_FULL = 11700; // bar hits 100%
const FREEZE_PCT = 67;

const LOGS = [
  "> Establishing secure connection...",
  "> TLS 1.3 handshake ... OK",
  "> Loading encryption modules...",
  "> Mounting cipher database (12 algorithms)",
  "> Verifying certificate chain ... TRUSTED",
  "> All systems operational.",
];
const RAIN_CHARS = "01{}[]<>/#$%&*+=01";

/* Binary -> letter decode. The phrase first sits as 0/1 noise, then each
   character flips up into its real letter, one at a time, left to right. */
function DecodeBlock({ lines, scrambleMs = 700, stepMs = 40 }: { lines: string[]; scrambleMs?: number; stepMs?: number }) {
  const total = lines.reduce((n, l) => n + l.length, 0);
  const [resolved, setResolved] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const iv = window.setInterval(() => setTick((t) => t + 1), 110);
    const timers: number[] = [];
    for (let i = 1; i <= total; i++) {
      timers.push(window.setTimeout(() => setResolved(i), scrambleMs + i * stepMs));
    }
    return () => {
      window.clearInterval(iv);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [total, scrambleMs, stepMs]);
  let idx = 0;
  return (
    <>
      {lines.map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.split("").map((ch, ci) => {
            const my = idx++;
            const done = my < resolved;
            const isSpace = ch === " ";
            const glyph = done || isSpace ? ch : (my + tick) % 3 === 0 ? "1" : "0";
            return (
              <span
                key={`${li}-${ci}-${done ? "d" : "b"}`}
                style={{
                  display: "inline-block",
                  width: isSpace ? "0.34em" : "0.62em",
                  textAlign: "center",
                  overflow: "hidden",
                  animation: done ? "flip-decode .34s cubic-bezier(.2,.8,.3,1) both" : undefined,
                  color: done ? undefined : "rgba(103,232,249,0.55)",
                  textShadow: done ? undefined : "0 0 10px rgba(34,211,238,0.45)",
                }}
              >
                {glyph}
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
}

/* Opening beat: the S materialises out of digital dust, a holographic ring draws
   itself around it, then SHADOW PROTOCOL resolves letter by letter under a light sweep. */
function LogoBeat() {
  const LOGO = LOGO_S_TRANSPARENT_URL;
  const HAND =
    "M0 0 C6 -4 14 -5 22 -4 L52 2 C60 -2 72 -2 80 2 L96 6 C106 10 112 20 112 32 L112 66 C112 78 104 86 92 86 L58 80 C40 76 26 62 18 46 C10 32 4 14 0 0 Z";
  const hand = (
    <g fill="rgba(34,211,238,0.06)" stroke="#7fe9ff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M100 -16 C160 -26 240 -38 340 -50 L346 74 C246 62 166 50 104 46 Z" fill="rgba(34,211,238,0.04)" strokeOpacity="0.55" />
      <path d="M44 -16 C62 -22 82 -16 92 -2 C99 9 95 26 80 34 C62 43 42 38 32 24 C24 13 28 0 44 -16 Z" />
      <rect x="2" y="-9" width="58" height="12" rx="6" transform="rotate(-2 31 -3)" />
      <rect x="12" y="-25" width="56" height="12" rx="6" transform="rotate(-6 40 -19)" />
      <rect x="22" y="-39" width="52" height="11" rx="5.5" transform="rotate(-10 48 -33)" />
      <rect x="36" y="-51" width="42" height="10" rx="5" transform="rotate(-14 57 -46)" />
      <path d="M62 6 C76 10 88 20 92 32" stroke="#7fe9ff" strokeWidth="7" fill="none" />
      <path d="M34 6 C48 10 58 18 62 30" stroke="#22d3ee" strokeWidth="1.6" strokeOpacity="0.55" fill="none" />
    </g>
  );
  return (
    <div className="flex flex-col items-center">
      <style>{`
        @keyframes hb-hand-top{0%{transform:translate3d(40px,-340px,0) rotate(13deg);opacity:0}22%{opacity:.95}100%{transform:translate3d(0,0,0) rotate(0);opacity:1}}
        @keyframes hb-hand-bot{0%{transform:translate3d(-40px,340px,0) rotate(13deg);opacity:0}22%{opacity:.95}100%{transform:translate3d(0,0,0) rotate(0);opacity:1}}
        @keyframes hb-hand-out{to{opacity:0}}
        @keyframes hb-ring{from{stroke-dashoffset:1200}to{stroke-dashoffset:0}}
        @keyframes hb-flash{0%{opacity:0;transform:scale(.15)}14%{opacity:1}55%{opacity:.5}100%{opacity:0;transform:scale(3)}}
        @keyframes hb-shock{0%{opacity:0;transform:scale(.4)}20%{opacity:.9}100%{opacity:0;transform:scale(2.4)}}
        @keyframes hb-s{0%{opacity:0;transform:scale(.45);filter:blur(20px)}60%{opacity:1}100%{opacity:1;transform:scale(1);filter:blur(0)}}
        @keyframes hb-l{0%{opacity:0;transform:translateY(10px) scale(.85);filter:blur(8px)}100%{opacity:1;transform:none;filter:blur(0)}}
      `}</style>

      <div className="relative flex items-center justify-center" style={{ width: 240, height: 240 }}>
        <svg aria-hidden className="absolute inset-0" width={240} height={240} viewBox="0 0 240 240">
          <circle cx="120" cy="120" r="112" fill="none" stroke="rgba(34,211,238,0.45)" strokeWidth="1.2" strokeDasharray="1200" style={{ animation: "hb-ring 1.6s ease-out .1s both" }} />
          <circle cx="120" cy="120" r="84" fill="none" stroke="rgba(34,211,238,0.22)" strokeWidth="1" strokeDasharray="3 10" style={{ animation: "hb-ring 1.9s ease-out .25s both" }} />
        </svg>

        <svg aria-hidden className="absolute inset-0" width={240} height={240} viewBox="0 0 240 240" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="hb-hg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#eafcff" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <filter id="hb-glow" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g filter="url(#hb-glow)">
            <g transform="translate(120 120) rotate(-52) scale(0.7)">
              <g
                style={{
                  transformOrigin: "0px 0px",
                  animation: "hb-hand-top 1.55s cubic-bezier(.22,.86,.26,1) 0s both, hb-hand-out .55s ease 1.5s both",
                }}
              >
                {hand}
              </g>
            </g>
            <g transform="translate(120 120) rotate(128) scale(0.7)">
              <g
                style={{
                  transformOrigin: "0px 0px",
                  animation: "hb-hand-bot 1.55s cubic-bezier(.22,.86,.26,1) 0s both, hb-hand-out .55s ease 1.5s both",
                }}
              >
                {hand}
              </g>
            </g>
          </g>
        </svg>

        <div
          aria-hidden
          className="absolute rounded-full"
          style={{
            width: 240,
            height: 240,
            background: "radial-gradient(circle, #ffffff 0%, rgba(190,246,255,0.9) 20%, rgba(34,211,238,0.35) 45%, transparent 70%)",
            animation: "hb-flash 1.1s ease-out 1.5s both",
          }}
        />
        <div
          aria-hidden
          className="absolute rounded-full"
          style={{ width: 200, height: 200, border: "2px solid rgba(230,252,255,0.85)", animation: "hb-shock 1.2s ease-out 1.5s both" }}
        />

        <div className="relative" style={{ width: 136, height: 136, animation: "hb-s 1.3s cubic-bezier(.2,.8,.25,1) 1.75s both" }}>
          <img src={LOGO} alt="" draggable={false} className="h-full w-full object-contain" />
        </div>
      </div>

      <div className="relative mt-9 text-center" style={{ fontFamily: "var(--font-display)" }}>
        <div className="text-[22px] font-extrabold leading-none" style={{ letterSpacing: "0.2em", color: "#22d3ee", textShadow: "0 0 18px rgba(34,211,238,.65)" }}>
          {"SHADOW".split("").map((c, i) => (
            <span key={i} style={{ display: "inline-block", animation: `hb-l .6s cubic-bezier(.2,.85,.25,1) ${(2.0 + i * 0.06).toFixed(2)}s both` }}>
              {c}
            </span>
          ))}
        </div>
        <div className="mt-2 text-[12px] font-bold leading-none text-white/90" style={{ letterSpacing: "0.6em" }}>
          {"PROTOCOL".split("").map((c, i) => (
            <span key={i} style={{ display: "inline-block", animation: `hb-l .6s cubic-bezier(.2,.85,.25,1) ${(2.35 + i * 0.05).toFixed(2)}s both` }}>
              {c}
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(105deg, transparent 42%, rgba(255,255,255,0.7) 50%, transparent 58%)",
            backgroundSize: "250% 100%",
            mixBlendMode: "screen",
            animation: "light-sweep 1.1s ease 3.0s both",
          }}
        />
      </div>
    </div>
  );
}

/* Terminal typing: each log line is written character by character, line after line. */
function TypedLog({ lines, startDelay = 1900, charMs = 8, lineGapMs = 160 }: { lines: string[]; startDelay?: number; charMs?: number; lineGapMs?: number }) {
  const [shown, setShown] = useState<string[]>([]);
  useEffect(() => {
    let cancelled = false;
    let li = 0;
    let ci = 0;
    const out: string[] = [];
    let timer = 0;
    const step = () => {
      if (cancelled || li >= lines.length) return;
      const line = lines[li];
      ci++;
      out[li] = line.slice(0, ci);
      setShown([...out]);
      if (ci >= line.length) {
        li++;
        ci = 0;
        timer = window.setTimeout(step, lineGapMs);
      } else {
        timer = window.setTimeout(step, charMs);
      }
    };
    timer = window.setTimeout(step, startDelay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [lines, startDelay, charMs, lineGapMs]);
  return (
    <div className="mono mt-7 w-full max-w-[340px] text-start text-[11.5px] leading-[1.9]">
      {lines.map((line, i) => {
        const typed = shown[i];
        const active = typed !== undefined && typed.length < line.length;
        return (
          <div
            key={i}
            style={{
              color: i === lines.length - 1 ? "rgba(110,231,183,0.95)" : "rgba(103,232,249,0.8)",
              minHeight: "1.9em",
            }}
          >
            {typed ?? ""}
            {active && <span style={{ opacity: 0.85 }}>▌</span>}
          </div>
        );
      })}
    </div>
  );
}

type Stage = "boot" | "breach" | "recover" | "welcome";

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [pct, setPct] = useState(0);
  const [textIn, setTextIn] = useState(false);
  const [bootPhase, setBootPhase] = useState<"logo" | "title">("logo");
  const bootPhaseRef = useRef<"logo" | "title">("logo");
  const [stage, setStage] = useState<Stage>("boot");
  const doneRef = useRef(false);
  const textInRef = useRef(false);
  const stageRef = useRef<Stage>("boot");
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

  // master timeline: progress 0->67, freeze, breach, recover, resume to 100, welcome
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const setStageBoth = (s: Stage) => {
      if (stageRef.current !== s) {
        stageRef.current = s;
        setStage(s);
      }
    };
    const tick = (now: number) => {
      const t = now - t0;
      let p = 0;
      if (t < T_BAR_START) {
        p = 0;
      } else if (t < T_FREEZE) {
        p = ((t - T_BAR_START) / (T_FREEZE - T_BAR_START)) * FREEZE_PCT;
      } else if (t < T_RESUME) {
        p = FREEZE_PCT;
        setStageBoth(t < T_RECOVER ? "breach" : "recover");
      } else if (t < T_FULL) {
        p = FREEZE_PCT + ((t - T_RESUME) / (T_FULL - T_RESUME)) * (100 - FREEZE_PCT);
        setStageBoth("recover");
      } else {
        p = 100;
        setStageBoth("welcome");
      }
      const ph: "logo" | "title" = t < T_RAIN ? "logo" : "title";
      if (bootPhaseRef.current !== ph) {
        bootPhaseRef.current = ph;
        setBootPhase(ph);
      }
      if (!textInRef.current && t >= T_TEXT) {
        textInRef.current = true;
        setTextIn(true);
      }
      setPct(Math.round(Math.min(100, p)));
      if (t < T_FULL) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // dense matrix rain: letters, digits and symbols (turns hostile red during breach)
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
      const n = Math.min(150, Math.max(44, Math.floor(w / 5.5)));
      const gap = w / n;
      const drops = Array.from({ length: n * 3 }, (_, i) => ({
        x: gap * (i % n) + gap / 2 + (i >= n ? gap / 3 : 0),
        y: Math.random() * h,
        v: 0.45 + Math.random() * 1.35,
        a: 0.10 + Math.random() * 0.34,
      }));
      let raf = 0;
      const rainT0 = performance.now();
      const tick = () => {
        const hostile = stageRef.current === "breach";
        // opening beat: the same rain, creeping down the page from the top
        const slow = bootPhaseRef.current === "logo";
        ctx.fillStyle = hostile ? "rgba(10,0,0,0.14)" : "rgba(0,0,0,0.16)";
        ctx.fillRect(0, 0, w, h);
        ctx.font = `${fs}px ui-monospace, monospace`;
        ctx.textAlign = "center";
        for (const d of drops) {
          const ch = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
          ctx.fillStyle = hostile ? `rgba(248,113,113,${Math.min(0.5, d.a + 0.1)})` : `rgba(103,232,249,${d.a})`;
          ctx.fillText(ch, d.x, d.y);
          if (!reduced) {
            d.y += d.v * fs * (hostile ? 1.7 : 1) * (slow ? 0.3 : 1);
            if (d.y > h + fs) {
              d.y = -fs;
              d.v = 0.35 + Math.random() * 0.85;
              d.a = 0.10 + Math.random() * 0.24;
            }
          }
        }
        // opening beat: everything below the creeping frontier stays black, so the
        // rain visibly fills the page top to bottom before the logo leaves
        if (slow) {
          const prog = Math.min(1, (performance.now() - rainT0) / T_RAIN);
          const frontier = prog * h;
          ctx.fillStyle = "#000";
          ctx.fillRect(0, frontier, w, h - frontier);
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

  const breach = stage === "breach";
  // keep the recovery layout mounted through 100% so nothing remounts and re-runs its entrance
  const recover = stage === "recover" || stage === "welcome";
  const welcome = stage === "welcome";

  return (
    <div
      onClick={finish}
      className={`intro-failsafe fixed inset-0 z-[999] overflow-hidden cursor-pointer select-none ${breach ? "intro-shake" : ""}`}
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
        .intro-failsafe { animation: intro-gone 0.01s linear 14s forwards; }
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
        /* ---- breach ---- */
        @keyframes intro-shake-kf {
          0%, 100% { transform: translate(0, 0); }
          12% { transform: translate(-5px, 2px); }
          25% { transform: translate(4px, -3px); }
          37% { transform: translate(-3px, -2px); }
          50% { transform: translate(5px, 3px); }
          62% { transform: translate(-4px, 1px); }
          75% { transform: translate(3px, -2px); }
          87% { transform: translate(-2px, 2px); }
        }
        .intro-shake { animation: intro-shake-kf .28s linear infinite; }
        @keyframes alarm-flash {
          0%, 100% { opacity: 0; }
          50% { opacity: 0.28; }
        }
        @keyframes breach-in {
          0% { opacity: 0; transform: scale(1.35) skewX(-6deg); filter: blur(6px); }
          35% { opacity: 1; transform: scale(0.97) skewX(3deg); filter: blur(0); }
          55% { transform: scale(1.02) skewX(-2deg); }
          100% { opacity: 1; transform: scale(1) skewX(0); }
        }
        @keyframes rgb-split {
          0%, 100% { text-shadow: -3px 0 rgba(255,0,60,.85), 3px 0 rgba(0,229,255,.85), 0 0 26px rgba(248,113,113,.6); }
          20% { text-shadow: 3px 0 rgba(255,0,60,.85), -3px 0 rgba(0,229,255,.85), 0 0 26px rgba(248,113,113,.6); }
          40% { text-shadow: -1px 0 rgba(255,0,60,.9), 1px 0 rgba(0,229,255,.9), 0 0 30px rgba(248,113,113,.75); }
          60% { text-shadow: 4px 1px rgba(255,0,60,.7), -4px -1px rgba(0,229,255,.7), 0 0 22px rgba(248,113,113,.5); }
          80% { text-shadow: -2px -1px rgba(255,0,60,.85), 2px 1px rgba(0,229,255,.85), 0 0 28px rgba(248,113,113,.65); }
        }
        @keyframes glitch-jitter {
          0%, 100% { transform: translate(0, 0) skewX(0); }
          15% { transform: translate(-3px, 1px) skewX(-4deg); }
          30% { transform: translate(3px, -1px) skewX(3deg); }
          45% { transform: translate(-2px, 0) skewX(0); }
          60% { transform: translate(2px, 1px) skewX(-2deg); }
          75% { transform: translate(-3px, -1px) skewX(2deg); }
        }
        @keyframes frame-flash {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.25; }
        }
        @keyframes warn-flicker {
          0%, 88%, 92%, 100% { opacity: 1; }
          90%, 96% { opacity: 0.35; }
        }
        @keyframes scanlines-drift {
          from { background-position: 0 0; }
          to { background-position: 0 8px; }
        }
        @keyframes recover-in {
          0% { opacity: 0; transform: scale(0.92); filter: blur(8px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes recover-glow {
          0%, 100% { text-shadow: 0 0 16px rgba(52,211,153,.55), 0 0 50px rgba(52,211,153,.25); }
          50% { text-shadow: 0 0 26px rgba(52,211,153,.85), 0 0 80px rgba(52,211,153,.45); }
        }
        @keyframes sweep-flash {
          0% { transform: translateX(-120%); opacity: 0; }
          25% { opacity: .9; }
          100% { transform: translateX(120%); opacity: 0; }
        }
        /* ---- final reveal ---- */
        @keyframes fade-up {
          0%   { opacity: 0; transform: translateY(9px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes flood-row {
          0%   { opacity: 0; transform: translateY(-16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes flood-out {
          0%   { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes flip-decode {
          0%   { opacity: 0; transform: rotateX(-90deg) translateY(-3px); }
          60%  { opacity: 1; }
          100% { opacity: 1; transform: rotateX(0deg) translateY(0); }
        }
        @keyframes light-far {
          0%   { opacity: 0; transform: scale(0.04); filter: blur(2px); }
          35%  { opacity: 0.95; transform: scale(0.34); filter: blur(1px); }
          70%  { opacity: 0.7; transform: scale(0.78); filter: blur(0); }
          100% { opacity: 0.5; transform: scale(1); filter: blur(0); }
        }
        @keyframes streak-in {
          0%   { opacity: 0; transform: translate(var(--sx), -190px) scaleY(1.9); }
          18%  { opacity: 1; }
          72%  { opacity: 0.9; }
          100% { opacity: 0; transform: translate(0, 0) scaleY(0.35); }
        }
        @keyframes wm-pop {
          0%   { opacity: 0; transform: scale(1.9) rotate(-6deg); filter: blur(10px); }
          60%  { opacity: 1; transform: scale(0.96) rotate(1deg); filter: blur(0); }
          100% { opacity: 1; transform: scale(1) rotate(0); filter: blur(0); }
        }
        @keyframes wm-drop {
          0%   { opacity: 0; transform: translateY(-16px) scale(0.7); filter: blur(7px); }
          70%  { opacity: 1; transform: translateY(2px) scale(1.02); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes dust-in {
          0%   { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.7); }
          25%  { opacity: 1; }
          70%  { opacity: 0.9; }
          100% { opacity: 0; transform: translate(0, 0) scale(0.3); }
        }
        @keyframes logo-mat {
          0%   { opacity: 0; transform: scale(1.3); filter: blur(20px) brightness(2.4); }
          45%  { opacity: 0.55; filter: blur(9px) brightness(1.9); }
          75%  { opacity: 0.92; filter: blur(2px) brightness(1.25); }
          100% { opacity: 1; transform: scale(1); filter: blur(0) brightness(1); }
        }
        @keyframes ghost-l {
          0%   { opacity: 0.95; transform: translate(-8px, 0) scale(1.02); }
          60%  { opacity: 0.35; transform: translate(-2px, 0) scale(1.005); }
          100% { opacity: 0; transform: translate(0, 0) scale(1); }
        }
        @keyframes ghost-r {
          0%   { opacity: 0.95; transform: translate(8px, 0) scale(1.02); }
          60%  { opacity: 0.35; transform: translate(2px, 0) scale(1.005); }
          100% { opacity: 0; transform: translate(0, 0) scale(1); }
        }
        @keyframes scan-pass {
          0%   { top: 2%; opacity: 0; }
          12%  { opacity: 1; }
          88%  { opacity: 1; }
          100% { top: 98%; opacity: 0; }
        }
        @keyframes ring-draw {
          0%   { stroke-dashoffset: 566; opacity: 0; }
          15%  { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes ring-soft {
          0%   { opacity: 0; transform: scale(0.82); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes bloom-in {
          0%   { opacity: 0; transform: scale(0.6); }
          60%  { opacity: 0.85; }
          100% { opacity: 0.5; transform: scale(1); }
        }
        @keyframes wm-in {
          0%   { opacity: 0; transform: translateY(6px); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes light-sweep {
          0%   { opacity: 0; background-position: 190% 0; }
          12%  { opacity: 1; }
          85%  { opacity: 1; }
          100% { opacity: 0; background-position: -70% 0; }
        }
        @keyframes ring-in {
          0%   { transform: scale(.45); opacity: 0; }
          55%  { opacity: .9; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes ring-pulse {
          0%, 100% { box-shadow: inset 0 0 30px rgba(34,211,238,.14), 0 0 20px rgba(34,211,238,.10); }
          50%      { box-shadow: inset 0 0 46px rgba(34,211,238,.32), 0 0 46px rgba(34,211,238,.26); }
        }
        @keyframes logo-glow-pulse {
          0%, 100% { filter: drop-shadow(0 0 16px rgba(34,211,238,.65)); }
          50%      { filter: drop-shadow(0 0 30px rgba(34,211,238,.95)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .intro-shake { animation: none !important; }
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

      {/* breach: red alarm flash + scanlines + vignette pulse + flashing frame */}
      {breach && (
        <>
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ background: "rgba(190,18,40,0.5)", animation: "alarm-flash .5s ease-in-out infinite" }}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(75% 65% at 50% 50%, transparent 40%, rgba(220,20,45,0.5) 100%)",
              animation: "alarm-flash .7s ease-in-out infinite",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ border: "3px solid rgba(248,60,80,0.9)", animation: "frame-flash .4s steps(2) infinite" }}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px)",
              animation: "scanlines-drift .35s linear infinite",
            }}
          />
        </>
      )}
      {/* recover: one green sweep across the screen */}
      {recover && (
        <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-y-0 w-1/2"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(52,211,153,0.22), transparent)",
              animation: "sweep-flash .9s ease-out 1 both",
            }}
          />
        </div>
      )}

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6" dir="ltr" style={{ color: "#eaf6ff" }}>
        {breach ? (
          <div className="flex flex-col items-center text-center" style={{ animation: "breach-in .35s cubic-bezier(.2,.9,.3,1.2) both" }}>
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" aria-hidden
              style={{ animation: "glitch-jitter .32s linear infinite", filter: "drop-shadow(0 0 14px rgba(248,60,80,.8))" }}>
              <path d="M8 11V7a4 4 0 0 1 7.9-.8" stroke="#f87171" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M4 11h13v9H4z" stroke="#f87171" strokeWidth="2" fill="rgba(248,60,80,0.15)" />
              <path d="M20 4l-5 5M15 4l5 5" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" />
              <circle cx="10.5" cy="15" r="1.4" fill="#f87171" />
              <path d="M10.5 15.8v2" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <div
              className="mono mt-3 text-[11px] tracking-[0.4em] uppercase"
              style={{ color: "rgba(248,113,113,0.95)", animation: "warn-flicker .9s linear infinite" }}
            >
              ⚠ Intrusion Alert ⚠
            </div>
            <h1
              className="mt-4 text-[44px] font-extrabold leading-[1.05] tracking-[0.08em] text-red-500 sm:text-[64px]"
              style={{
                fontFamily: "var(--font-display)",
                animation: "rgb-split .35s steps(2) infinite, glitch-jitter .32s linear infinite, warn-flicker 1.1s linear infinite",
              }}
            >
              ACCESS BREACH
              <br />
              DETECTED
            </h1>
            <div className="mono mt-5 text-[11px] leading-[1.9] tracking-[0.14em]" style={{ color: "rgba(252,165,165,0.85)" }}>
              <div>&gt; UNAUTHORIZED INTRUSION ATTEMPT</div>
              <div>&gt; TRACE ROUTE: BLOCKED</div>
              <div>&gt; COUNTERMEASURES: ARMED</div>
            </div>
          </div>
        ) : (
          <>
            {bootPhase === "logo" && <LogoBeat />}

            {textIn && (
              <>
            {recover ? (
              <h1
                className="mt-5 text-center text-[26px] font-extrabold leading-[1.2] tracking-[0.06em] sm:text-[38px]"
                style={{ fontFamily: "var(--font-display)", animation: "recover-in .5s cubic-bezier(.2,.8,.3,1) both, recover-glow 1.6s ease-in-out .5s infinite" }}
              >
                <span style={{ color: "#34d399" }}>SECURITY PROTOCOL ENGAGED</span>
                <br />
                <span className="text-[0.62em] tracking-[0.14em]" style={{ color: "#ffffff" }}>THREAT NEUTRALIZED</span>
              </h1>
            ) : (
              <h1
                className="mt-2 max-w-full text-center text-[24px] font-extrabold leading-[1.25] tracking-[0.02em] sm:text-[40px]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <span style={{ color: "#22d3ee", textShadow: "0 0 24px rgba(34,211,238,.55)" }}>
                  <DecodeBlock lines={["INITIALIZING"]} />
                </span>
                <span style={{ color: "#ffffff", textShadow: "0 0 22px rgba(255,255,255,.28)" }}>
                  <DecodeBlock lines={["SECURITY SYSTEM"]} scrambleMs={700 + 12 * 40} />
                </span>
              </h1>
            )}

            {!recover && (
              <TypedLog lines={LOGS} />
            )}

            <div className="mt-7 w-full max-w-[340px]" style={{ animation: "boot-in .55s ease 1.95s both" }}>
              <div className="mono mb-2 flex items-center justify-between text-[10px] tracking-[0.24em] uppercase"
                style={{ color: recover ? "rgba(110,231,183,0.9)" : "rgba(103,232,249,0.85)" }}>
                <span>{pct >= 100 ? "System Ready" : recover ? "Restoring System" : "System Loading"}</span>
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
            )}
          </>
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
