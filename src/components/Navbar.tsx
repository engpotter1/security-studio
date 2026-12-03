import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, Languages, Moon, Sun, UserRound, Wrench } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { LOGO_URL } from "../assets-logo";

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
          scrolled
            ? theme === "light"
              ? "border-black/8 bg-[#F5F3EC]/85 backdrop-blur-xl"
              : "border-cyan-400/15 bg-black/85 backdrop-blur-xl"
            : theme === "light"
              ? "border-transparent bg-transparent"
              : "border-cyan-400/15 bg-black/70 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[66px] sm:gap-4 sm:px-6">
          {/* brand */}
          <button onClick={() => onView("home")} className="group flex min-w-0 cursor-pointer items-center gap-2.5 text-start">
            <img src={LOGO_URL} alt="Shadow Protocol logo" className="h-9 w-9 shrink-0 rounded-md object-cover sm:h-10 sm:w-10" style={{ boxShadow: "0 0 14px -3px rgba(34,211,238,0.55)" }} />
            <span className="mono hidden min-[480px]:block truncate text-[13px] font-bold tracking-[0.18em] text-white sm:text-[15px]" dir="ltr">
              SHADOW <span className="text-cyan-400 italic">PROTOCOL</span>
            </span>
          </button>

          {/* links + toggles */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <nav className="flex items-center gap-1 rounded-2xl border border-cyan-400/25 bg-black/40 p-1 sm:gap-1.5 sm:px-1.5">
              {links.map((l) => {
                const active = !deep && view === l.v;
                return (
                  <button
                    key={l.v}
                    onClick={() => onView(l.v)}
                    className={`mono flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] transition-colors sm:px-3 sm:text-[12px] ${
                      active ? "bg-cyan-400/15 text-cyan-300" : "text-white/55 hover:text-white"
                    }`}
                  >
                    <l.icon size={13} className="shrink-0" />
                    <span className="hidden min-[420px]:inline">{l.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              onClick={onToggleLang}
              title={t.nav.langTitle}
              className="mono flex cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/25 bg-black/40 px-2 py-2 text-[11px] font-bold text-cyan-300 transition-colors hover:bg-cyan-400/10 sm:px-2.5"
            >
              <Languages size={14} />
              {t.nav.langBtn}
            </button>
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-xl border border-cyan-400/25 bg-black/40 text-cyan-300 transition-colors hover:bg-cyan-400/10"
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
