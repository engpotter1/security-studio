import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Lock } from "lucide-react";
import { UI } from "./i18n/ui";
import type { Lang } from "./data/types";
import { ALGORITHMS, DEFAULT_TEXT, byId } from "./data/algorithms";
import { defaultKey, type AlgorithmId, type KeyState, type Mode } from "./lib/ciphers";
import Ambient from "./components/Ambient";
import Navbar, { type View } from "./components/Navbar";
import Home from "./components/Home";
import Playground from "./components/Playground";
import About from "./components/About";
import Studio, { type Tab } from "./components/Studio";
import { themedAccent } from "./lib/accent";


/* Startup intro carried over from the supplied static build:
   #intro-screen markup + the .boot-* rules from style.css + the timing in
   script.js (matrix rain 45ms, terminal lines 850ms, progress 1% per 60ms,
   welcome reveal at 100%, fade out 2.2s later). Self-contained: its own
   styles, canvas and timers, so nothing else on the page is affected. */

const MESSAGES = [
  "> Establishing secure connection...",
  "> Loading encryption modules...",
  "> Checking security protocols...",
  "> Initializing cryptographic systems...",
  "> All systems operational.",
];

const CSS = `
#intro-screen {
  --neon-blue: #00e5ff;
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: #020813;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  opacity: 1;
  visibility: visible;
  transition: opacity 1s ease, visibility 1s ease;
}
#intro-screen.intro-hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
#matrix-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.35;
}
#intro-screen .intro-content {
  position: relative;
  z-index: 2;
  width: 90%;
  max-width: 850px;
  text-align: center;
  color: var(--neon-blue);
  font-family: 'Orbitron', sans-serif;
}
#intro-screen .boot-label {
  font-size: 13px;
  letter-spacing: 4px;
  margin-bottom: 35px;
  color: var(--neon-blue);
  text-shadow: 0 0 12px var(--neon-blue);
}
#intro-screen .boot-title {
  font-size: clamp(18px, 4vw, 32px);
  font-weight: bold;
  margin-bottom: 25px;
  letter-spacing: 2px;
}
#intro-screen .boot-title span,
#intro-screen #intro-welcome span {
  color: #ffffff;
  text-shadow: 0 0 15px var(--neon-blue);
}
#intro-screen .boot-terminal {
  min-height: 85px;
  text-align: left;
  font-family: monospace;
  font-size: 14px;
  color: var(--neon-blue);
  line-height: 1.8;
  margin: 20px auto;
  max-width: 600px;
}
#intro-screen .boot-terminal p { margin: 4px 0; }
#intro-screen .boot-progress {
  width: 100%;
  max-width: 600px;
  height: 8px;
  margin: 20px auto 10px;
  background: rgba(0, 229, 255, 0.12);
  border: 1px solid var(--neon-blue);
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.3);
  overflow: hidden;
}
#intro-screen #boot-progress-bar {
  width: 0%;
  height: 100%;
  background: var(--neon-blue);
  box-shadow: 0 0 15px var(--neon-blue);
}
#intro-screen .boot-percent {
  font-family: monospace;
  font-size: 13px;
  letter-spacing: 2px;
  color: #8baab8;
  text-align: right;
  max-width: 600px;
  margin: 0 auto;
}
#intro-screen .boot-percent span { color: var(--neon-blue); }
#intro-screen #intro-welcome {
  opacity: 0;
  transform: scale(0.9);
  margin-top: 45px;
  font-size: clamp(25px, 6vw, 48px);
  letter-spacing: 3px;
  transition: opacity 0.8s ease, transform 0.8s ease;
  font-family: 'Orbitron', sans-serif;
  font-style: normal;
  font-weight: 700;
  line-height: 1.25;
}
#intro-screen #intro-welcome.show-welcome {
  opacity: 1;
  transform: scale(1);
}
@media (max-width: 600px) {
  #intro-screen .boot-label { font-size: 10px; letter-spacing: 2px; }
  #intro-screen .boot-terminal { font-size: 11px; }
  #intro-screen .boot-title { font-size: 18px; }
}
`;

/* Recovered from the original intro (IntroBootScreen): every cell starts as a
   flipping 0/1 and resolves into the real letter, so the word forms out of binary. */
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
                  width: isSpace ? "0.32em" : undefined,
                  overflow: "visible",
                  animation: done ? "flip-decode .34s cubic-bezier(.2,.8,.3,1) both" : undefined,
                  color: done ? undefined : "rgba(150,240,255,0.6)",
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

function ZipIntro({ onDone, ready }: { onDone: () => void; ready: Promise<void> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const welcomeRef = useRef<HTMLHeadingElement>(null);
  const [hidden, setHidden] = useState(false);
  const [gone, setGone] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const stopRef = useRef<(() => void) | null>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const exitRef = useRef(false);

  /* Leave the intro only once the page underneath has painted: wait for the
     background art and fonts, then two frames, then cross-fade over the live page. */
  const beginExit = () => {
    if (exitRef.current) return;
    exitRef.current = true;
    Promise.resolve(readyRef.current).then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setHidden(true);
        window.setTimeout(() => {
          setGone(true);
          doneRef.current();
        }, 1000);
      }));
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const bar = barRef.current;
    const percent = percentRef.current;
    const terminal = terminalRef.current;
    const welcome = welcomeRef.current;
    if (!canvas || !bar || !percent || !terminal || !welcome) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    /* Cinematic rain: three depth layers, far streams slow and dim, near streams
       fast with a bloomed head, so the field reads as depth instead of one flat sheet. */
    const characters = "01SHADOWPROTOCOL<>/{}[]";
    type RainLayer = { size: number; speed: number; alpha: number; blur: number; gap: number; drops: number[] };
    const layers: RainLayer[] = [
      { size: 10, speed: 0.42, alpha: 0.16, blur: 0, gap: 1.6, drops: [] },
      { size: 15, speed: 0.85, alpha: 0.34, blur: 5, gap: 1.45, drops: [] },
      { size: 22, speed: 1.45, alpha: 0.62, blur: 12, gap: 1.9, drops: [] },
    ];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      layers.forEach((l) => {
        const cols = Math.ceil(canvas.width / (l.size * l.gap));
        l.drops = Array.from({ length: cols }, () => Math.random() * (canvas.height / l.size) - l.size);
      });
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawMatrix = () => {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(2, 8, 19, 0.085)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      layers.forEach((l) => {
        const step = l.size * l.gap;
        ctx.font = `700 ${l.size}px "JetBrains Mono", ui-monospace, monospace`;
        for (let i = 0; i < l.drops.length; i++) {
          const y = l.drops[i] * l.size;
          if (y > -l.size) {
            const ch = characters[Math.floor(Math.random() * characters.length)];
            const head = Math.random() > 0.72;
            ctx.shadowBlur = head ? l.blur : 0;
            ctx.shadowColor = "rgba(0, 229, 255, 0.9)";
            ctx.fillStyle = head ? `rgba(235, 254, 255, ${Math.min(1, l.alpha + 0.28)})` : `rgba(0, 229, 255, ${l.alpha})`;
            ctx.fillText(ch, i * step, y);
          }
          l.drops[i] += l.speed;
          if (y * l.size > canvas.height && Math.random() > 0.975) l.drops[i] = -Math.random() * 12;
        }
      });
      ctx.shadowBlur = 0;
    };
    const matrixInterval = setInterval(drawMatrix, 45);

    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      if (messageIndex < MESSAGES.length) {
        messageIndex++;
        setLines(MESSAGES.slice(0, messageIndex));
      }
    }, 850);

    const timers: number[] = [];
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += 1;
      bar.style.width = progress + "%";
      percent.textContent = progress + "%";
      if (progress >= 100) {
        clearInterval(progressInterval);
        clearInterval(messageInterval);
        welcome.classList.add("show-welcome");
        timers.push(
          window.setTimeout(() => {
            clearInterval(matrixInterval);
            window.removeEventListener("resize", resizeCanvas);
            beginExit();
          }, 2200),
        );
      }
    }, 60);

    stopRef.current = () => {
      clearInterval(matrixInterval);
      clearInterval(messageInterval);
      clearInterval(progressInterval);
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener("resize", resizeCanvas);
    };

    return () => {
      clearInterval(matrixInterval);
      clearInterval(messageInterval);
      clearInterval(progressInterval);
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  const skip = () => {
    if (exitRef.current) return;
    stopRef.current?.();
    beginExit();
  };

  if (gone) return null;

  return (
    <>
      <style>{CSS}</style>
      <style>{`#intro-screen{cursor:pointer}
        #intro-screen .boot-title,#intro-screen #intro-welcome{font-family:"Playfair Display",Georgia,serif;font-style:italic;letter-spacing:.01em}
        #intro-screen .boot-label{font-family:"Playfair Display",Georgia,serif;font-style:italic;letter-spacing:.18em}
        #intro-screen .boot-terminal{margin-bottom:20px}
        .intro-skip{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:5;cursor:pointer;font-family:"Orbitron",system-ui,sans-serif;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:rgba(0,229,255,.72);background:rgba(2,8,19,.5);border:1px solid rgba(0,229,255,.35);border-radius:999px;padding:8px 18px;transition:color .25s,border-color .25s}
        .intro-skip:hover{color:#00e5ff;border-color:rgba(0,229,255,.75)}
        #intro-screen .boot-binary{display:flex;flex-direction:column;align-items:center;margin:6px 0 18px;padding:0;background:none}#intro-screen .boot-binary h1{font-family:var(--font-display);font-style:italic;font-weight:800;font-size:24px;line-height:1.34;letter-spacing:.05em;text-align:center;margin:0}#intro-screen .boot-binary .bb-1{display:block;color:#22d3ee;text-shadow:0 0 14px rgba(34,211,238,.38)}#intro-screen .boot-binary .bb-2{display:block;color:#ffffff;text-shadow:0 0 12px rgba(255,255,255,.22)}@media(min-width:641px){#intro-screen .boot-binary h1{font-size:36px}}@keyframes flip-decode{0%{opacity:.35;transform:translateY(-.12em) scale(.92)}100%{opacity:1;transform:none}}
        #intro-screen .digit-word{display:block;width:100%;max-width:352px;filter:drop-shadow(0 0 7px rgba(0,229,255,.9)) drop-shadow(0 0 22px rgba(0,229,255,.35))}
        #intro-screen .binary-word{margin:0;font-family:"JetBrains Mono",ui-monospace,monospace;font-weight:700;line-height:1;letter-spacing:0;color:#00e5ff;text-shadow:0 0 10px rgba(0,229,255,.65);white-space:pre}
        #intro-screen #intro-welcome{opacity:0;visibility:hidden}
        #intro-screen #intro-welcome.show-welcome{opacity:1;visibility:visible}
        #intro-screen #intro-welcome .wline{display:block;opacity:0}
        #intro-screen #intro-welcome.show-welcome .wline{animation:welcome-in .95s cubic-bezier(.22,.8,.24,1) both}
        #intro-screen #intro-welcome.show-welcome .wline-2{animation-delay:.2s}
        #intro-screen #intro-welcome .wline-1{color:var(--neon-blue);text-shadow:0 0 18px rgba(0,229,255,.55)}
        #intro-screen #intro-welcome .wline-2{color:#fff;text-shadow:0 0 26px rgba(0,229,255,.85),0 0 60px rgba(0,229,255,.35)}
        @keyframes welcome-in{0%{opacity:0;transform:translateY(20px) scale(.94);filter:blur(10px)}55%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;filter:none}}
        #intro-screen .intro-content{padding-bottom:96px}
        @media(max-width:600px){#intro-screen .boot-terminal{margin-bottom:16px;padding-bottom:6px}
          .intro-skip{bottom:calc(16px + env(safe-area-inset-bottom,0px));font-size:10px;padding:7px 15px}}
        @media(max-height:720px){#intro-screen .intro-content{padding-bottom:84px;gap:0}
          #intro-screen .boot-title{font-size:clamp(17px,5.4vw,26px)}
          #intro-screen .boot-terminal{max-height:32vh;overflow-y:auto;margin-bottom:12px}
          #intro-screen #intro-welcome{font-size:clamp(22px,7vw,40px);margin-top:8px}
          #intro-screen .boot-progress{margin-top:10px}}`}</style>
      <div id="intro-screen" className={hidden ? "intro-hidden" : undefined} role="button" tabIndex={0} onClick={skip} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); skip(); } }} aria-label="Shadow Protocol startup screen, click or press Enter to skip">
        <canvas id="matrix-canvas" ref={canvasRef} />
        <div className="intro-content">
          <div className="boot-binary">
            <h1>
              <span className="bb-1"><DecodeBlock lines={["INSTALL"]} /></span>
              <span className="bb-2"><DecodeBlock lines={["SECURITY SYSTEM"]} scrambleMs={980} /></span>
            </h1>
          </div>
          <div className="boot-terminal" id="boot-terminal" ref={terminalRef}>
            {lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          <div className="boot-progress">
            <div id="boot-progress-bar" ref={barRef} />
          </div>
          <div className="boot-percent">
            SYSTEM LOADING <span id="boot-percent" ref={percentRef}>0%</span>
          </div>
          <button type="button" className="intro-skip" onClick={(e) => { e.stopPropagation(); skip(); }}>Skip to enter · تخطي</button>
          <h1 id="intro-welcome" ref={welcomeRef}>
            <span className="wline wline-1">WELCOME TO</span>
            <span className="wline wline-2">SHADOW PROTOCOL</span>
          </h1>
        </div>
      </div>
    </>
  );
}
type LabState = { text: string; mode: Mode; key: KeyState };

const CYAN = "#22d3ee";

type Route = { view: View; current: AlgorithmId | null };

/** Each page has its own hash so a refresh or a shared link lands on the same screen. */
function readRoute(): Route {
  if (typeof window === "undefined") return { view: "home", current: null };
  const h = window.location.hash.replace(/^#\/?/, "").trim();
  if (!h || h === "home") return { view: "home", current: null };
  if (h === "tools" || h === "about") return { view: h, current: null };
  const found = ALGORITHMS.find((a) => a.id === h);
  return found ? { view: "tools", current: found.id } : { view: "home", current: null };
}

/** The hash a screen lives at: #/ for home, #/tools, #/about, #/<cipher>. */
function routeUrl(current: AlgorithmId | null, view: View): string {
  return current ? `#/${current}` : view === "home" ? "#/" : `#/${view}`;
}

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [lang, setLang] = useState<Lang>("en"); // English is always the default; Arabic is a toggle
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try { return localStorage.getItem("shadow-theme") === "light" ? "light" : "dark"; } catch { return "dark"; }
  });
  const initialRoute = useMemo(readRoute, []);
  const [view, setView] = useState<View>(initialRoute.view);
  const [current, setCurrent] = useState<AlgorithmId | null>(initialRoute.current); // deep-dive studio
  const [tab, setTab] = useState<Tab>("explain");
  const [labs, setLabs] = useState<Partial<Record<AlgorithmId, LabState>>>({});

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  const t = UI[lang];
  const meta = current ? byId(current) : null;
  const accent = themedAccent(meta?.accent ?? CYAN, theme === "light");

  /* ---------- direction + document language ---------- */
  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.setAttribute("dir", dir);
  }, [lang]);

  /* ---------- theme class ---------- */
  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    try { localStorage.setItem("shadow-theme", theme); } catch { /* private mode */ }
  }, [theme]);

  /* ---------- URL routing: every screen has its own hash and its own history entry ----------
     Screens are pushed (not replaced), so the browser back button walks back through the site:
     cipher -> cipher list -> home. Back from home leaves the site, which is what a visitor expects. */
  const syncUrl = useCallback((nextCurrent: AlgorithmId | null, nextView: View, mode: "push" | "replace") => {
    const url = routeUrl(nextCurrent, nextView);
    if ((window.location.hash || "#/") === url) return;
    if (mode === "push") window.history.pushState({ route: url }, "", url);
    else window.history.replaceState({ route: url }, "", url);
  }, []);

  /* A bare URL gets the home hash without adding an entry, so the first back press still leaves. */
  useEffect(() => {
    syncUrl(initialRoute.current, initialRoute.view, "replace");
  }, [initialRoute, syncUrl]);

  /* Back/forward (popstate) and hand-edited hashes (hashchange) only read the URL; they never push. */
  useEffect(() => {
    const onHistory = () => {
      const r = readRoute();
      setCurrent(r.current);
      setView(r.current ? "tools" : r.view);
    };
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
    };
  }, []);

  /* ---------- per-algorithm lab state (deep-dive studio) ---------- */
  const lab: LabState = useMemo(() => {
    if (!current) return { text: "", mode: "encrypt", key: defaultKey };
    return labs[current] ?? { text: DEFAULT_TEXT[current], mode: "encrypt", key: { ...defaultKey } };
  }, [current, labs]);

  const patchLab = useCallback(
    (patch: Partial<LabState>) => {
      if (!current) return;
      setLabs((prev) => {
        const base = prev[current] ?? { text: DEFAULT_TEXT[current], mode: "encrypt" as Mode, key: { ...defaultKey } };
        return { ...prev, [current]: { ...base, ...patch } };
      });
    },
    [current]
  );

  const goView = useCallback((v: View) => {
    setCurrent(null);
    setView(v);
    syncUrl(null, v, "push");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [syncUrl]);

  const openDeep = useCallback((id: AlgorithmId) => {
    setCurrent(id);
    setTab("explain");
    syncUrl(id, "tools", "push");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [syncUrl]);

  const closeDeep = useCallback(() => {
    setCurrent(null);
    setView("tools");
    syncUrl(null, "tools", "push");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [syncUrl]);

  /* ---------- keyboard navigation inside the deep-dive ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (!current) return;
      const i = ALGORITHMS.findIndex((a) => a.id === current);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        openDeep(ALGORITHMS[(i + (lang === "ar" ? -1 : 1) + ALGORITHMS.length) % ALGORITHMS.length].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        openDeep(ALGORITHMS[(i + (lang === "ar" ? 1 : -1) + ALGORITHMS.length) % ALGORITHMS.length].id);
      } else if (e.key === "Escape") {
        closeDeep();
      } else if (e.key.toLowerCase() === "l") {
        setTab("lab");
      } else if (e.key.toLowerCase() === "e") {
        setTab("explain");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, lang, openDeep, closeDeep]);

  /* Warm the page art and fonts while the boot lines run, so the handoff from the
     intro to the site never shows an unpainted frame. */
  const pageReady = useMemo(() => {
    const art = ["bg-dark-wide.jpg", "bg-dark-tall.jpg", "bg-light-wide.jpg", "bg-light-tall.jpg"].map(
      (src) =>
        new Promise<void>((res) => {
          const im = new Image();
          im.onload = () => {
            if (im.decode) im.decode().then(() => res()).catch(() => res());
            else res();
          };
          im.onerror = () => res();
          im.src = src;
        }),
    );
    const fonts: Promise<unknown> = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    const all = Promise.all([...art, fonts]).then(() => undefined);
    const cap = new Promise<void>((res) => window.setTimeout(res, 3000));
    return Promise.race([all, cap]);
  }, []);

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
      <ZipIntro onDone={() => setIntroDone(true)} ready={pageReady} />

      <motion.div className="scroll-progress" style={{ scaleX: progress }} />

      <Ambient accent={accent} theme={theme} />

      <Navbar
        t={t}
        lang={lang}
        view={view}
        deep={current !== null}
        onView={goView}
        onToggleLang={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
        theme={theme}
        onToggleTheme={() => setTheme((th) => (th === "dark" ? "light" : "dark"))}
      />

      <AnimatePresence mode="wait">
        <motion.main
          key={current ?? view}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: [0.22, 0.8, 0.24, 1] }}
          className="w-full max-w-full overflow-x-hidden"
        >
          {meta ? (
            <Studio
              meta={meta}
              lang={lang}
              t={t}
              tab={tab}
              setTab={setTab}
              onBack={closeDeep}
              onPick={openDeep}
              text={lab.text}
              setText={(s) => patchLab({ text: s })}
              mode={lab.mode}
              setMode={(m) => patchLab({ mode: m })}
              keyState={lab.key}
              setKeyState={(k) => patchLab({ key: k })}
            />
          ) : view === "tools" ? (
            <Playground t={t} lang={lang} onDeep={openDeep} />
          ) : view === "about" ? (
            <About t={t} />
          ) : (
            <Home t={t} lang={lang} onStart={() => goView("tools")} onDeep={() => openDeep(ALGORITHMS[0].id)} />
          )}
        </motion.main>
      </AnimatePresence>

      {/* footer */}
      <footer className="relative mt-6 border-t border-cyan-400/15 py-8 light:border-teal-600/20">
        <div className="mono flex items-center justify-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.4em] text-cyan-300/70 light:text-teal-700" dir="ltr">
          <Lock size={13} className="text-cyan-400" style={{ filter: "drop-shadow(0 0 6px rgba(34,211,238,0.9))" }} />
          {t.footer2.tag}
        </div>
      </footer>
    </div>
  );
}
