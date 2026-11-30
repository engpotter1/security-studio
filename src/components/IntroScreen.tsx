import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DURATION = 4200;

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

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="shadow-intro"
          dir="ltr"
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#020305] select-none"
        >
          {/* blurred, darkened copy of the artwork fills the screen on any aspect ratio */}
          <motion.img
            src="/shadow-protocol.jpg"
            alt=""
            aria-hidden
            draggable={false}
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 0.38, scale: 1.3 }}
            transition={{ duration: DURATION / 1000, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-2xl"
          />
          <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(2,3,5,0.15) 0%, rgba(2,3,5,0.85) 75%, #020305 100%)" }} />

          {/* gold halo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 0.35, 0.22], scale: [0.6, 1.1, 1] }}
            transition={{ duration: 2.6, ease: "easeOut" }}
            className="pointer-events-none absolute h-[300px] w-[300px] rounded-full blur-[100px] sm:h-[520px] sm:w-[520px]"
            style={{ background: "radial-gradient(circle, #F5B82E, transparent 70%)" }}
          />

          {/* the logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, filter: "blur(14px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative aspect-square w-[min(86vw,60vh,560px)] overflow-hidden rounded-[28px]"
            style={{ boxShadow: "0 0 0 1px rgba(245,184,46,0.35), 0 30px 120px -20px rgba(245,184,46,0.35)" }}
          >
            <motion.img
              src="/shadow-protocol.jpg"
              alt="Shadow Protocol — Learn, Hack, Protect"
              draggable={false}
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: DURATION / 1000, ease: "easeOut" }}
              className="h-full w-full object-cover"
            />
            <span className="pointer-events-none absolute inset-y-0 start-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ animation: "shine 2.2s 1.2s ease-in-out 1 both" }} />
          </motion.div>

          {/* progress line */}
          <div className="relative mt-7 h-[2px] w-[min(60vw,280px)] overflow-hidden rounded-full bg-white/10">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION / 1000 - 0.2, ease: "easeInOut" }}
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#a9781a] via-[#F5B82E] to-[#ffd97a]"
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1.6, duration: 0.6 }}
            className="mono mt-4 text-[9.5px] uppercase tracking-[0.28em] text-white"
          >
            tap anywhere to enter
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
