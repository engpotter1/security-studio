import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, Languages, Moon, Sun, UserRound, Wrench } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { LOGO_S_URL } from "../assets-logo-s";

export type View = "home" | "tools" | "about";

export default function Navbar({
  t,
  lang,
  view,
  deep,
  onView,
  onToggleLang,
  theme = "dark",
  onToggleTheme,
}: {
  t: Dict;
  lang: Lang;
  view: View;
  deep: boolean;
  onView: (v: View) => void;
  onToggleLang: () => void;
  theme?: "dark" | "light";
  onToggleTheme?: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links: { v: View; label: string; icon: typeof Home }[] = [
    { v: "home", label: t.nav2.home, icon: Home },
    { v: "tools", label: t.nav2.tools, icon: Wrench },
    { v: "about", label: t.nav2.about, icon: UserRound },
  ];

  return (
    <motion.header
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 0.8, 0.24, 1] }}
      className="sticky top-0 z-50 overflow-x-hidden"
    >
      <div
        className={`border-b transition-all duration-500 ${
          theme === "light"
            ? scrolled
              ? "border-black/8 bg-[#F5F3EC]/85 backdrop-blur-xl"
              : "border-transparent bg-transparent"
            : "border-cyan-400/15 bg-black/70 backdrop-blur-xl light:border-teal-600/20 light:bg-white/80"
        }`}
      >
        <div className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[64px] sm:gap-4 sm:px-6">
          {/* brand */}
          <button onClick={() => onView("home")} className="group flex min-w-0 shrink-0 cursor-pointer items-center gap-2.5 text-start">
            <span className="relative grid place-items-center">
              <span className="absolute h-9 w-9 rounded-full bg-cyan-400/25 blur-md transition-opacity sm:h-10 sm:w-10" aria-hidden />
              <img src={LOGO_S_URL} alt="Shadow Protocol logo" className="relative h-9 w-9 rounded-xl object-cover sm:h-10 sm:w-10" style={{ boxShadow: "0 0 16px -3px rgba(34,211,238,0.6)" }} />
            </span>
            <span className="mono hidden text-[14px] font-bold tracking-[0.16em] text-white light:text-slate-900 min-[560px]:block sm:text-[15px]" dir="ltr">
              SHADOW <span className="text-cyan-400 light:text-teal-600 italic">PROTOCOL</span>
            </span>
          </button>

          {/* links + toggles */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <nav className="flex items-center gap-0.5 rounded-full border border-cyan-400/25 bg-black/40 p-1 light:border-teal-600/25 light:bg-white/70 sm:gap-1">
              {links.map((l) => {
                const active = !deep && view === l.v;
                return (
                  <button
                    key={l.v}
                    onClick={() => onView(l.v)}
                    aria-label={l.label}
                    className={`mono flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] transition-all duration-300 sm:px-3.5 sm:text-[12px] ${
                      active ? "bg-cyan-400/15 text-cyan-300 shadow-[0_0_14px_-4px_rgba(34,211,238,0.7)] light:bg-teal-600/10 light:text-teal-700 light:shadow-none" : "text-white/55 hover:text-white light:text-slate-500 light:hover:text-slate-900"
                    }`}
                  >
                    <l.icon size={14} className="shrink-0" />
                    <span className="hidden sm:inline">{l.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              onClick={onToggleLang}
              title={t.nav.langTitle}
              className="mono flex cursor-pointer items-center gap-1 rounded-full border border-cyan-400/25 bg-black/40 px-2.5 py-2 text-[11px] font-bold text-cyan-300 transition-colors hover:bg-cyan-400/10 light:border-teal-600/25 light:bg-white/70 light:text-teal-700 light:hover:bg-teal-600/10"
            >
              <Languages size={14} />
              {t.nav.langBtn}
            </button>
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="hidden h-[34px] w-[34px] cursor-pointer place-items-center rounded-full border border-cyan-400/25 bg-black/40 text-cyan-300 transition-colors hover:bg-cyan-400/10 light:border-teal-600/25 light:bg-white/70 light:text-teal-700 min-[420px]:grid"
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
