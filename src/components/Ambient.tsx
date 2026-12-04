import { useEffect, useRef, useState } from "react";
import { BG_DARK_DESK, BG_DARK_PHONE } from "../assets-bg-dark";
import { BG_LIGHT_DESK, BG_LIGHT_PHONE } from "../assets-bg-light";

type P = { x: number; y: number; vx: number; vy: number; r: number };

export default function Ambient({ accent = "#22d3ee", theme = "dark" }: { accent?: string; theme?: "dark" | "light" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef(accent);
  accentRef.current = accent;
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: P[] = [];
    type Col = { x: number; y: number; speed: number; size: number; chars: string[] };
    let cols: Col[] = [];
    const mouse = { x: -9999, y: -9999 };
    let raf = 0;

    const seed = () => {
      const count = Math.max(34, Math.min(84, Math.round((w * h) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
      }));
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      const colCount = Math.max(14, Math.min(40, Math.round(w / 20)));
      const gap = w / colCount;
      cols = Array.from({ length: colCount }, (_, i) => {
        const size = 12;
        const len = 6 + Math.floor(Math.random() * 10);
        return {
          x: gap * i + gap / 2,
          y: Math.random() * h,
          speed: 0.55 + Math.random() * 0.8,
          size,
          chars: Array.from({ length: len }, () => (Math.random() > 0.5 ? "1" : "0")),
        };
      });
    };

    const hexToRgb = (hex: string) => {
      const n = parseInt(hex.replace("#", ""), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const isLight = themeRef.current === "light";
      const [cr, cg, cb] = isLight ? [13, 148, 136] : hexToRgb(accentRef.current);

      // binary rain: soft drifting 0/1 columns
      const rainAlpha = isLight ? 0.28 : 0.34;
      ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      for (const c of cols) {
        if (!reduced) {
          c.y += c.speed;
          if (c.y - c.chars.length * c.size > h + 40) {
            c.y = -20;
            if (Math.random() > 0.6) c.chars = c.chars.map(() => (Math.random() > 0.5 ? "1" : "0"));
          }
        }
        for (let k = 0; k < c.chars.length; k++) {
          const cy = c.y - k * c.size;
          if (cy < -20 || cy > h + 20) continue;
          const fade = 1 - k / c.chars.length;
          const head = k === 0;
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${(head ? Math.min(0.85, rainAlpha * 2.2) : rainAlpha * fade).toFixed(3)})`;
          ctx.fillText(c.chars[k], c.x, cy);
        }
      }

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000 && d2 > 0.01) {
            const f = 1 - d2 / 16000;
            p.x += (dx / Math.sqrt(d2)) * f * 0.9;
            p.y += (dy / Math.sqrt(d2)) * f * 0.9;
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < 145) {
            const alpha = (1 - d / 145) * (isLight ? 0.22 : 0.2);
            ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${isLight ? 0.55 : 0.5})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    draw();

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const isLight = theme === "light";
  const [phone, setPhone] = useState(() => window.innerWidth <= 700);
  useEffect(() => {
    const onR = () => setPhone(window.innerWidth <= 700);
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);
  const scene = isLight ? (phone ? BG_LIGHT_PHONE : BG_LIGHT_DESK) : (phone ? BG_DARK_PHONE : BG_DARK_DESK);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-500 ${
        isLight ? "bg-[#F5F3EC]" : "bg-[#0B0D14]"
      }`}
    >
      <div className="anim-camfloat absolute inset-0">
        <img
          src={scene}
          alt=""
          aria-hidden
          draggable={false}
          className="anim-kenburns absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "50% 38%" }}
        />
      </div>
      {/* glow pulse over the laptop lock */}
      <div
        aria-hidden
        className="anim-lockpulse absolute rounded-full mix-blend-screen"
        style={{
          left: "58%", top: "52%", width: "18vw", height: "18vw", minWidth: 120, minHeight: 120,
          background: "radial-gradient(circle, rgba(56,224,255,0.5), transparent 65%)",
          filter: "blur(18px)",
        }}
      />
      {/* diagonal light sweep across the scene */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          aria-hidden
          className="anim-lightsweep absolute inset-y-[-10%] w-[34%]"
          style={{
            background: isLight
              ? "linear-gradient(90deg, transparent, rgba(13,148,136,0.14) 45%, rgba(255,255,255,0.3) 50%, rgba(13,148,136,0.14) 55%, transparent)"
              : "linear-gradient(90deg, transparent, rgba(56,224,255,0.10) 45%, rgba(160,240,255,0.22) 50%, rgba(56,224,255,0.10) 55%, transparent)",
            filter: "blur(6px)",
            mixBlendMode: "screen",
          }}
        />
      </div>
      {/* drifting scan line */}
      <div
        aria-hidden
        className="anim-scanline absolute inset-x-0 h-[3px] opacity-40"
        style={{ background: "linear-gradient(90deg, transparent, rgba(103,232,249,0.8) 50%, transparent)" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(120% 90% at 50% 0%, rgba(226,232,244,0.06) 0%, rgba(214,224,240,0.42) 100%)"
            : "radial-gradient(120% 90% at 50% 0%, rgba(4,5,9,0.18) 0%, rgba(4,5,9,0.62) 100%)",
        }}
      />
      <div
        className={`anim-grid-drift absolute -inset-[44px] grid-bg ${isLight ? "opacity-50" : "opacity-40"}`}
      />
      <div
        className="anim-orb-a absolute -top-[22vh] start-[8vw] h-[60vh] w-[60vw] rounded-full opacity-[0.16] blur-[130px]"
        style={{ background: `radial-gradient(circle, ${accent}, transparent 68%)` }}
      />
      <div
        className="anim-orb-b absolute bottom-[-24vh] end-[-10vw] h-[62vh] w-[52vw] rounded-full opacity-[0.12] blur-[140px]"
        style={{ background: `radial-gradient(circle, ${isLight ? "#0EA5A4" : "#38BDF8"}, transparent 70%)` }}
      />
      <div
        className="anim-orb-c absolute top-[38vh] start-[-14vw] h-[46vh] w-[46vw] rounded-full opacity-[0.10] blur-[120px]"
        style={{ background: "radial-gradient(circle, #22D3EE, transparent 72%)" }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/45 to-transparent" />
      <canvas ref={ref} className="absolute inset-0" />
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(120% 90% at 50% 0%, transparent 55%, rgba(214,224,240,0.28) 100%)"
            : "radial-gradient(120% 90% at 50% 0%, transparent 46%, rgba(4,5,9,0.6) 100%)",
        }}
      />
    </div>
  );
}
