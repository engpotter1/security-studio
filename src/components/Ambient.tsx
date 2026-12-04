import { useEffect, useRef } from "react";

/* Fully procedural animated cyber scene — no images, fills any viewport edge to edge.
   Layers: base gradient, nebula glows, perspective grid floor, rotating holographic
   shield rings, circuit traces with light pulses, binary rain, particle network. */

type P = { x: number; y: number; vx: number; vy: number; r: number };
type Col = { x: number; y: number; speed: number; size: number; chars: string[] };
type Trace = { pts: number[]; len: number; speed: number; off: number };

function buildTrace(w: number, h: number): Trace {
  // Manhattan-style circuit path in the upper/side regions
  let x = Math.random() * w;
  let y = Math.random() * h * 0.45;
  const pts = [x, y];
  const segs = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < segs; i++) {
    if (Math.random() > 0.5) x += (Math.random() - 0.5) * w * 0.3;
    else y += (Math.random() - 0.3) * h * 0.22;
    x = Math.max(8, Math.min(w - 8, x));
    y = Math.max(8, Math.min(h * 0.62, y));
    pts.push(x, y);
  }
  let len = 0;
  for (let i = 2; i < pts.length; i += 2) len += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
  return { pts, len: Math.max(1, len), speed: 40 + Math.random() * 70, off: Math.random() };
}

function tracePoint(tr: Trace, d: number): [number, number] {
  let acc = 0;
  for (let i = 2; i < tr.pts.length; i += 2) {
    const dx = tr.pts[i] - tr.pts[i - 2];
    const dy = tr.pts[i + 1] - tr.pts[i - 1];
    const l = Math.hypot(dx, dy);
    if (acc + l >= d) {
      const f = (d - acc) / l;
      return [tr.pts[i - 2] + dx * f, tr.pts[i - 1] + dy * f];
    }
    acc += l;
  }
  return [tr.pts[tr.pts.length - 2], tr.pts[tr.pts.length - 1]];
}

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
    let particles: P[] = [];
    let cols: Col[] = [];
    let traces: Trace[] = [];
    const mouse = { x: -9999, y: -9999 };
    let raf = 0;
    const t0 = performance.now();

    const hexToRgb = (hex: string) => {
      const n = parseInt(hex.replace("#", ""), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      // laptops/desktops: 1x is enough for thin 0.3-0.55 opacity lines and far cheaper on weak iGPUs
      const dpr = Math.min(window.devicePixelRatio || 1, w >= 900 ? 1 : 1.5);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(30, Math.min(70, Math.round((w * h) / 32000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.5,
      }));

      const colCount = Math.max(14, Math.min(38, Math.round(w / 22)));
      const gap = w / colCount;
      cols = Array.from({ length: colCount }, (_, i) => {
        const size = 12;
        const len = 6 + Math.floor(Math.random() * 10);
        return {
          x: gap * i + gap / 2,
          y: Math.random() * h,
          speed: 0.5 + Math.random() * 0.75,
          size,
          chars: Array.from({ length: len }, () => (Math.random() > 0.5 ? "1" : "0")),
        };
      });

      traces = Array.from({ length: Math.max(6, Math.min(12, Math.round(w / 130))) }, () => buildTrace(w, h));
    };

    let lastDraw = 0;
    let gap = 31; // min ms between redraws; the loop backs off when drawing is expensive
    let costEma = 3;
    let lite = false; // drops the costliest decoration when the machine is struggling
    const draw = (now: number) => {
      if (document.hidden) {
        raf = requestAnimationFrame(draw);
        return;
      }
      if (now - lastDraw < gap) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const dtMs = Math.min(150, now - lastDraw || 33);
      // delta-time: motion stays at the same speed whatever the redraw rate
      const f = Math.max(0.5, Math.min(4, dtMs / 33.3));
      lastDraw = now;
      const costStart = performance.now();
      // clear each frame: the semi-transparent sky must not stack into an opaque layer
      ctx.clearRect(0, 0, w, h);
      const t = (now - t0) / 1000;
      const isLight = themeRef.current === "light";
      const [ar, ag, ab] = hexToRgb(accentRef.current);
      // palette: dark = cyan glow on deep navy; light = bright blue on pale sky
      const [pr, pg, pb] = isLight ? [37, 99, 235] : [ar, ag, ab]; // primary scene color
      const [sr, sg, sb] = isLight ? [13, 148, 136] : [56, 189, 248]; // secondary

      // ---- base sky gradient (covers everything, so the scene is always complete) ----
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        bg.addColorStop(0, "rgba(220,233,249,0.10)");
        bg.addColorStop(0.55, "rgba(232,241,252,0.14)");
        bg.addColorStop(1, "rgba(244,248,254,0.20)");
      } else {
        bg.addColorStop(0, "rgba(5,7,14,0.30)");
        bg.addColorStop(0.55, "rgba(8,12,24,0.36)");
        bg.addColorStop(1, "rgba(10,15,30,0.52)");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // ---- drifting nebula glows ----
      const nebs: [number, number, number, number, number, number, number][] = [
        [w * (0.22 + 0.06 * Math.sin(t * 0.11)), h * (0.24 + 0.05 * Math.cos(t * 0.09)), Math.min(w, h) * 0.55, pr, pg, pb, isLight ? 0.05 : 0.07],
        [w * (0.8 + 0.05 * Math.cos(t * 0.07)), h * (0.6 + 0.06 * Math.sin(t * 0.13)), Math.min(w, h) * 0.6, sr, sg, sb, isLight ? 0.04 : 0.06],
        [w * (0.5 + 0.07 * Math.sin(t * 0.05 + 2)), h * (0.85 + 0.04 * Math.cos(t * 0.08)), Math.min(w, h) * 0.5, 139, 92, 246, isLight ? 0.03 : 0.04],
      ];
      for (const [nx, ny, nr, cr, cg, cb, na] of nebs) {
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${na})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        // only the gradient's own disc has colour: no need to fill the whole viewport
        ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
      }

      // ---- perspective grid floor (bottom 45%, scrolling toward viewer) ----
      const horizon = h * 0.55;
      const gridA = isLight ? 0.26 : 0.19;
      ctx.lineWidth = 1;
      // verticals converging to vanishing point
      const vpx = w * 0.5;
      for (let i = -9; i <= 9; i++) {
        const xb = vpx + i * w * 0.11;
        const xt = vpx + i * w * 0.016;
        const fade = 1 - Math.abs(i) / 11;
        ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(gridA * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(xt, horizon);
        ctx.lineTo(xb, h);
        ctx.stroke();
      }
      // horizontals rushing forward
      const rows = 9;
      for (let k = 0; k < rows; k++) {
        const p = reduced ? k / rows : (k / rows + t * 0.09) % 1;
        const y = horizon + (h - horizon) * p * p; // ease-out spacing
        ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(gridA * (0.35 + p * 0.85)).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // horizon glow line
      const hg = ctx.createLinearGradient(0, horizon - 1, 0, horizon + 26);
      hg.addColorStop(0, `rgba(${sr},${sg},${sb},${isLight ? 0.22 : 0.3})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.fillRect(0, horizon - 1, w, 27);

      // ---- rotating holographic shield rings (upper center) ----
      const rcx = w * 0.5;
      const rcy = h * 0.36;
      const R = Math.min(w, h) * 0.27;
      const ringA = isLight ? 0.52 : 0.4;
      const rings: [number, number, number, number[]][] = [
        [R, 0.10, 1, [4, 10]],
        [R * 0.78, -0.16, 1, [14, 8]],
        [R * 0.56, 0.24, -1, [3, 7]],
      ];
      for (const [rr, sp, dir, dash] of rings) {
        ctx.setLineDash(dash);
        ctx.lineDashOffset = reduced ? 0 : t * sp * 60 * dir;
        ctx.strokeStyle = `rgba(${pr},${pg},${pb},${ringA})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // bright arc sweeping the outer ring
      if (!reduced) {
        const a0 = t * 0.5;
        ctx.strokeStyle = `rgba(${sr},${sg},${sb},${isLight ? 0.55 : 0.65})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rcx, rcy, R, a0, a0 + 0.9);
        ctx.stroke();
      }
      // shield hexagon + keyhole, gently breathing
      const pulse = reduced ? 0.6 : 0.45 + 0.25 * Math.sin(t * 1.6);
      const sr2 = R * 0.34;
      ctx.strokeStyle = `rgba(${sr},${sg},${sb},${(pulse + 0.15).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = rcx + sr2 * Math.cos(a);
        const py = rcy + sr2 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      const kh = ctx.createRadialGradient(rcx, rcy, 0, rcx, rcy, sr2 * 0.5);
      kh.addColorStop(0, `rgba(${sr},${sg},${sb},${(pulse * 0.55).toFixed(3)})`);
      kh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = kh;
      ctx.beginPath();
      ctx.arc(rcx, rcy, sr2 * 0.5, 0, Math.PI * 2);
      ctx.fill();
      // keyhole
      ctx.fillStyle = `rgba(${sr},${sg},${sb},${(pulse + 0.3).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(rcx, rcy - sr2 * 0.1, sr2 * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(rcx - sr2 * 0.045, rcy - sr2 * 0.05, sr2 * 0.09, sr2 * 0.3);

      // ---- circuit traces with traveling light pulses ----
      const traceA = isLight ? 0.3 : 0.22;
      for (const tr of traces) {
        ctx.strokeStyle = `rgba(${pr},${pg},${pb},${traceA})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tr.pts[0], tr.pts[1]);
        for (let i = 2; i < tr.pts.length; i += 2) ctx.lineTo(tr.pts[i], tr.pts[i + 1]);
        ctx.stroke();
        // node dots at corners
        ctx.fillStyle = `rgba(${pr},${pg},${pb},${traceA + 0.12})`;
        for (let i = 0; i < tr.pts.length; i += 2) {
          ctx.beginPath();
          ctx.arc(tr.pts[i], tr.pts[i + 1], 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!reduced) {
          const d = ((t * tr.speed) / tr.len + tr.off) % 1;
          const [px, py] = tracePoint(tr, d * tr.len);
          const pglow = ctx.createRadialGradient(px, py, 0, px, py, 9);
          pglow.addColorStop(0, `rgba(${sr},${sg},${sb},0.85)`);
          pglow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = pglow;
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${sr},${sg},${sb},0.95)`;
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ---- binary rain ----
      const rainAlpha = isLight ? 0.26 : 0.3;
      ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      for (const c of cols) {
        if (!reduced) {
          c.y += c.speed * f;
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
          ctx.fillStyle = `rgba(${sr},${sg},${sb},${(head ? Math.min(0.8, rainAlpha * 2.4) : rainAlpha * fade).toFixed(3)})`;
          ctx.fillText(c.chars[k], c.x, cy);
        }
      }

      // ---- particle network ----
      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx * f;
          p.y += p.vy * f;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000 && d2 > 0.01) {
            const mf = 1 - d2 / 16000;
            p.x += (dx / Math.sqrt(d2)) * mf * 0.9;
            p.y += (dy / Math.sqrt(d2)) * mf * 0.9;
          }
        }
      }
      const nLink = lite ? Math.floor(particles.length * 0.5) : particles.length;
      for (let i = 0; i < nLink; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < 130) {
            const alpha = (1 - d / 130) * (isLight ? 0.2 : 0.18);
            ctx.strokeStyle = `rgba(${pr},${pg},${pb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const p of particles) {
        ctx.fillStyle = `rgba(${sr},${sg},${sb},${isLight ? 0.5 : 0.5})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // adapt: back off the redraw rate and shed decoration when frames are expensive
      costEma = costEma * 0.85 + (performance.now() - costStart) * 0.15;
      if (costEma > 14) {
        gap = Math.min(66, gap + 6);
        lite = true;
      } else if (costEma > 8) {
        gap = Math.min(50, gap + 3);
      } else if (costEma < 4) {
        gap = Math.max(31, gap - 2);
        if (costEma < 2.5) lite = false;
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
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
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
  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${isLight ? "bg-[#C9D0D8]" : "bg-[#05070E]"}`}>
      <style>{`
        @keyframes amb-bg-drift {
          0%   { transform: scale(1.06) translate3d(-1.2%, 0.6%, 0); }
          50%  { transform: scale(1.13) translate3d(1.2%, -1.2%, 0); }
          100% { transform: scale(1.06) translate3d(-1.2%, 0.6%, 0); }
        }
        .amb-art {
          position: absolute;
          inset: -9%;
          background-position: center center;
          background-repeat: no-repeat;
          background-size: cover;
          animation: amb-bg-drift 34s ease-in-out infinite;
          will-change: transform;
          transform: translateZ(0);
        }
        .amb-art-dark { background-image: url("bg-dark-wide.jpg?v=4"); filter: saturate(1.06) contrast(1.04); }
        .amb-art-light { background-image: url("bg-light-wide.jpg?v=4"); filter: saturate(0.55) contrast(0.88) brightness(0.74) sepia(0.05); }
        @media (max-aspect-ratio: 1/1) {
          .amb-art-dark { background-image: url("bg-dark-tall.jpg?v=4"); filter: saturate(1.06) contrast(1.04); }
          /* light portrait: show the whole artwork instead of cropping it, and fade its top edge into the page */
          .amb-art-light {
            background-image: url("bg-light-tall.jpg?v=4");
            background-size: 100% auto;
            background-position: center bottom;
            background-repeat: no-repeat;
            background-color: #c9d0d8;
            filter: saturate(0.55) contrast(0.88) brightness(0.76) sepia(0.05);
            animation: none;
            -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 120px, rgba(0,0,0,1) 300px);
            mask-image: linear-gradient(180deg, rgba(0,0,0,0) 120px, rgba(0,0,0,1) 300px);
          }
          /* lighter veil on phones so the artwork keeps its contrast behind the hero copy */
          .amb-veil-light {
            background: linear-gradient(180deg, rgba(206,211,217,0.58) 0%, rgba(204,210,216,0.38) 16%, rgba(200,207,214,0.22) 34%, rgba(198,205,213,0.16) 52%, rgba(194,202,211,0.24) 74%, rgba(190,199,209,0.36) 100%) !important;
          }
        }
              /* light-mode polish: readable panels, scrollbars and gradient headings */
        html.light ::-webkit-scrollbar-thumb { background: rgba(11,37,64,0.25) !important; }
        html.light ::-webkit-scrollbar-thumb:hover { background: rgba(11,37,64,0.38) !important; }
        html.light ::-webkit-scrollbar-track { background: rgba(11,37,64,0.06) !important; }
        html.light * { scrollbar-color: rgba(11,37,64,0.35) rgba(11,37,64,0.05); }
        html.light .bg-black\\/55, html.light .bg-black\\/50, html.light .bg-black\\/45,
        html.light .bg-black\\/40, html.light .bg-black\\/35, html.light .bg-black\\/30 {
          background-color: rgba(226,230,235,0.82) !important;
        }
        html.light .bg-clip-text.text-transparent {
          background-image: linear-gradient(100deg,#0e7490 10%,#0891b2 40%,#155e75 60%,#0e7490 90%) !important;
        }
        html.light .mono.bg-black { background-color: rgba(222,227,232,0.94) !important; color: #0e7490 !important; }
`}</style>
      <div className={`amb-art ${isLight ? "amb-art-light" : "amb-art-dark"}`} />
      <canvas ref={ref} className={`absolute inset-0 ${isLight ? "opacity-[0.14]" : "opacity-[0.55]"}`} />
      {/* drifting scan line */}
      <div
        className="anim-scanline absolute inset-x-0 h-[3px] opacity-40"
        style={{ background: "linear-gradient(90deg, transparent, rgba(103,232,249,0.8) 50%, transparent)" }}
      />
      {/* readability veil: keeps text contrast high over the scene */}
      <div
        className={`absolute inset-0 ${isLight ? "amb-veil-light" : "amb-veil-dark"}`}
        style={{
          background: isLight
            ? "linear-gradient(180deg, rgba(206,211,217,0.70) 0%, rgba(204,210,216,0.54) 18%, rgba(200,207,214,0.40) 40%, rgba(198,205,213,0.36) 60%, rgba(194,202,211,0.52) 82%, rgba(190,199,209,0.64) 100%)"
            : "linear-gradient(180deg, rgba(4,5,9,0.36) 0%, rgba(4,5,9,0.30) 24%, rgba(4,5,9,0.20) 46%, rgba(4,5,9,0.34) 66%, rgba(4,5,9,0.62) 100%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/45 to-transparent" />
    </div>
  );
}
