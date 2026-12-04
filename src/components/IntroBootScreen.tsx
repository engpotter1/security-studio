import { useEffect, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";

const EXIT_MS = 650;
const DONE_AT = 9200;
/* timeline (ms from mount) */
const T_BAR_START = 1200;
const T_FREEZE = 3400; // bar holds at 67%
const T_RECOVER = 5000; // breach ends, recovery message
const T_RESUME = 6200; // bar resumes
const T_FULL = 7200; // bar hits 100%, welcome
const FREEZE_PCT = 67;

const LOGS = [
  "> Establishing secure connection...",
  "> Negotiating TLS 1.3 handshake ... OK",
  "> Loading encryption modules...",
  "> Mounting cipher database (12 algorithms)",
  "> Checking security protocols...",
  "> Verifying certificate chain ... TRUSTED",
  "> Initializing cryptographic systems...",
  "> Seeding entropy pool ... 4096 bits",
  "> Spinning up sandboxed runtime",
  "> All systems operational.",
];
const RAIN_CHARS = "01{}[]<>/#$%&*+=01";

type Stage = "boot" | "breach" | "recover" | "welcome";

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [pct, setPct] = useState(0);
  const [stage, setStage] = useState<Stage>("boot");
  const doneRef = useRef(false);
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
      const sparks = Array.from({ length: 30 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.5 + Math.random() * 0.9,
        p: Math.random() * Math.PI * 2,
        s: 0.005 + Math.random() * 0.014,
      }));
      let raf = 0;
      const tick = () => {
        const hostile = stageRef.current === "breach";
        const reveal = stageRef.current === "welcome";
        ctx.fillStyle = hostile ? "rgba(10,0,0,0.14)" : reveal ? "rgba(0,0,0,0.10)" : "rgba(0,0,0,0.16)";
        ctx.fillRect(0, 0, w, h);
        ctx.font = `${fs}px ui-monospace, monospace`;
        ctx.textAlign = "center";
        for (const d of drops) {
          const ch = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
          if (reveal) d.x += (w / 2 - d.x) * 0.004;
          const a = reveal ? Math.min(0.6, d.a * 2.2) : d.a;
          ctx.fillStyle = hostile
            ? `rgba(248,113,113,${Math.min(0.5, d.a + 0.1)})`
            : `rgba(103,232,249,${a.toFixed(3)})`;
          ctx.fillText(ch, d.x, d.y);
          if (!reduced) {
            d.y += d.v * fs * (hostile ? 1.7 : reveal ? 1.35 : 1);
            if (d.y > h + fs) {
              d.y = -fs;
              d.v = 0.35 + Math.random() * 0.85;
              d.a = 0.10 + Math.random() * 0.24;
            }
          }
        }
        if (reveal) {
          for (const sp of sparks) {
            sp.p += sp.s;
            sp.y -= 0.25;
            if (sp.y < -10) { sp.y = h + 10; sp.x = Math.random() * w; }
            const tw = 0.3 + 0.7 * Math.abs(Math.sin(sp.p));
            const dg = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sp.r * 4);
            dg.addColorStop(0, `rgba(200,248,255,${(0.42 * tw).toFixed(3)})`);
            dg.addColorStop(1, "rgba(34,211,238,0)");
            ctx.fillStyle = dg;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.r * 4, 0, Math.PI * 2);
            ctx.fill();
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

  const breach = stage === "breach";
  const recover = stage === "recover";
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
        @keyframes halo-breathe {
          0%, 100% { opacity: .5; transform: translateX(-50%) scale(.9); }
          50%      { opacity: 1;   transform: translateX(-50%) scale(1.08); }
        }
        .welcome-ring {
          position: absolute; left: 0; top: 0; width: 180px; height: 180px; margin: -90px 0 0 -90px;
          border-radius: 9999px; border: 2px solid rgba(34,211,238,.8);
          animation: ring-out 2s cubic-bezier(.15,.7,.3,1) infinite;
        }
        @keyframes ring-out {
          0%   { transform: scale(.32); opacity: 0; border-width: 3px; }
          16%  { opacity: .95; }
          100% { transform: scale(2.35); opacity: 0; border-width: 1px; }
        }
        .welcome-shine {
          position: absolute; top: -45%; left: -70%; width: 48%; height: 190%;
          background: linear-gradient(105deg, transparent 0%, rgba(255,255,255,.9) 45%, rgba(255,255,255,0) 72%);
          filter: blur(7px); mix-blend-mode: screen;
          animation: shine-sweep 2.8s cubic-bezier(.4,0,.2,1) .4s infinite;
        }
        @keyframes shine-sweep {
          0%   { transform: translateX(-120%) rotate(9deg); opacity: 0; }
          22%  { opacity: .85; }
          58%  { transform: translateX(330%) rotate(9deg); opacity: 0; }
          100% { transform: translateX(330%) rotate(9deg); opacity: 0; }
        }
        .welcome-letter {
          display: inline-block;
          font-size: clamp(24px, 7.3vw, 42px);
          font-weight: 800;
          letter-spacing: .1em;
          color: #eafdff;
          text-shadow: 0 0 16px rgba(34,211,238,.9), 0 0 44px rgba(34,211,238,.5);
          animation: letter-in .6s cubic-bezier(.2,.9,.3,1.35) both;
        }
        @keyframes letter-in {
          0%   { opacity: 0; transform: translateY(16px) scale(1.4); filter: blur(7px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes fade-up {
          0%   { opacity: 0; transform: translateY(9px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes line-grow {
          0%   { transform: scaleX(0); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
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
          background: welcome
            ? "radial-gradient(62% 46% at 50% 44%, rgba(4,26,42,0.55) 0%, rgba(0,0,0,0.42) 62%, transparent 100%)"
            : "radial-gradient(52% 42% at 50% 46%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 58%, transparent 100%)",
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

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6" dir="ltr">
        {welcome ? (
          <div className="relative flex flex-col items-center" style={{ animation: "welcome-in .6s cubic-bezier(.2,.8,.3,1) both" }}>
            {/* cyan halo behind the mark */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2"
              style={{
                top: "-40px",
                width: "min(92vw, 470px)",
                height: "min(92vw, 470px)",
                background:
                  "radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(34,211,238,0.16) 38%, rgba(34,211,238,0) 70%)",
                animation: "halo-breathe 3.2s ease-in-out infinite",
              }}
            />
            {/* shockwave rings off the logo */}
            <div aria-hidden className="pointer-events-none absolute" style={{ left: "50%", top: "84px", width: 0, height: 0 }}>
              <div className="welcome-ring" style={{ animationDelay: "0s" }} />
              <div className="welcome-ring" style={{ animationDelay: ".3s" }} />
              <div className="welcome-ring" style={{ animationDelay: ".6s" }} />
            </div>
            {/* logo with glow + light sweep */}
            <div className="relative" style={{ animation: "logo-pop .95s cubic-bezier(.2,.8,.3,1) both" }}>
              <img
                src={LOGO_S_TRANSPARENT_URL}
                alt=""
                draggable={false}
                className="h-[168px] w-[168px] object-contain sm:h-[214px] sm:w-[214px]"
                style={{
                  filter:
                    "drop-shadow(0 0 24px rgba(34,211,238,.85)) drop-shadow(0 0 68px rgba(34,211,238,.45))",
                }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="welcome-shine" />
              </div>
            </div>
            <div className="mt-7 text-center">
              <div
                className="mono text-[11px] uppercase"
                style={{ letterSpacing: "0.5em", color: "rgba(125,240,255,.98)", animation: "fade-up .6s ease .22s both" }}
              >
                Welcome to
              </div>
              <div className="mt-3 flex items-center justify-center" style={{ fontFamily: "var(--font-display)" }}>
                {"SHADOW PROTOCOL".split("").map((ch, i) => (
                  <span key={i} className="welcome-letter" style={{ animationDelay: `${0.42 + i * 0.045}s` }}>
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                ))}
              </div>
              <div
                className="mx-auto mt-5 h-[2px] w-[70%] max-w-[270px]"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(34,211,238,.9), transparent)",
                  animation: "line-grow .9s ease .95s both",
                }}
              />
              <div
                className="mono mt-4 text-[10px] uppercase"
                style={{ letterSpacing: "0.34em", color: "rgba(203,225,245,.96)", animation: "fade-up .7s ease 1.15s both" }}
              >
                Cryptographic Training Ground
              </div>
            </div>
          </div>
        ) : breach ? (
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
            <div
              className="mono text-[10px] tracking-[0.34em] uppercase"
              style={{ color: recover ? "rgba(110,231,183,0.85)" : "rgba(103,232,249,0.75)", animation: "boot-in .5s ease .2s both" }}
            >
              Shadow Protocol // System Boot
            </div>

            {recover ? (
              <h1
                className="mt-5 text-center text-[26px] font-extrabold leading-[1.2] tracking-[0.06em] sm:text-[38px]"
                style={{ fontFamily: "var(--font-display)", animation: "recover-in .5s cubic-bezier(.2,.8,.3,1) both, recover-glow 1.6s ease-in-out .5s infinite" }}
              >
                <span style={{ color: "#34d399" }}>SECURITY PROTOCOL ENGAGED</span>
                <br />
                <span className="text-white text-[0.62em] tracking-[0.14em]">THREAT NEUTRALIZED</span>
              </h1>
            ) : (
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
            )}

            {!recover && (
              <div className="mono mt-7 w-full max-w-[340px] text-start text-[11.5px] leading-[1.9]">
                {LOGS.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      color: i === LOGS.length - 1 ? "rgba(110,231,183,0.95)" : "rgba(103,232,249,0.8)",
                      animation: `boot-in .45s ease ${0.75 + i * 0.3}s both`,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7 w-full max-w-[340px]" style={{ animation: "boot-in .5s ease 1.1s both" }}>
              <div className="mono mb-2 flex items-center justify-between text-[10px] tracking-[0.24em] uppercase"
                style={{ color: recover ? "rgba(110,231,183,0.9)" : "rgba(103,232,249,0.85)" }}>
                <span>{recover ? "Restoring System" : "System Loading"}</span>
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
