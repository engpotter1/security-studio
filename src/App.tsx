import { useCallback, useEffect, useMemo, useState } from "react";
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
import IntroScreen from "./components/IntroScreen";
import ErrorBoundary from "./components/ErrorBoundary";

type LabState = { text: string; mode: Mode; key: KeyState };

const CYAN = "#22d3ee";

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [lang, setLang] = useState<Lang>("en"); // English is always the default; Arabic is a toggle
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try { return localStorage.getItem("shadow-theme") === "light" ? "light" : "dark"; } catch { return "dark"; }
  });
  const [view, setView] = useState<View>("home");
  const [current, setCurrent] = useState<AlgorithmId | null>(null); // deep-dive studio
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openDeep = useCallback((id: AlgorithmId) => {
    setCurrent(id);
    setTab("explain");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const closeDeep = useCallback(() => {
    setCurrent(null);
    setView("tools");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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

  return (
    <ErrorBoundary>
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
      <IntroScreen onDone={() => setIntroDone(true)} t={t} />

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
            <Home t={t} lang={lang} onStart={() => goView("tools")} />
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
    </ErrorBoundary>
  );
}
