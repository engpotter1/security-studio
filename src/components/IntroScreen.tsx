import { useEffect, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";

/* Cinematic intro: 4 procedural Canvas2D scenes in our cyan/blue palette.
   globe + orbit rings -> light-tunnel fly-through -> server hall -> glowing
   console -> logo reveal. ~9s, tap to skip, CSS fail-safe at 13s. */

const EXIT_MS = 650;
const DONE_AT = 10000;
const S_GLOBE = 2300;
const S_TUNNEL = 4500;
const S_HALL = 6900;
const S_CONSOLE = 8600;
const FADE = 280; // black crossfade between scenes

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [logoPhase, setLogoPhase] = useState(false);
  const doneRef = useRef(false);
  const logoRef = useRef(false);
  const ref = useRef<HTMLCanvasElement>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    setTimeout(() => {
      setGone(true);
      onDone();
    }, EXIT_MS);
  };

  useEffect(() => {
    const t = setTimeout(finish, DONE_AT);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const canvas = ref.current;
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
      const cx = w / 2;
      const cy = h / 2;
      const F = Math.min(w, h) * 0.9; // focal length
      const CY = "#67E8F9";
      const BL = "#38BDF8";
      let raf = 0;
      const t0 = performance.now();

      const proj = (x: number, y: number, z: number): [number, number, number] => {
        const s = F / (F + z);
        return [cx + x * s, cy + y * s, s];
      };

      /* ---------- scene 1: wireframe globe + orbit rings ---------- */
      const drawGlobe = (t: number) => {
        const R = Math.min(w, h) * 0.30;
        const rotY = reduced ? 0.6 : t * 0.45;
        const tiltX = 0.42 + (reduced ? 0 : 0.06 * Math.sin(t * 0.4));
        const dist = R * 3.4;
        const rot = (x: number, y: number, z: number): [number, number, number] => {
          // rotate Y then tilt X
          const x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
          const z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
          const y2 = y * Math.cos(tiltX) - z1 * Math.sin(tiltX);
          const z2 = y * Math.sin(tiltX) + z1 * Math.cos(tiltX);
          return [x1, y2, z2];
        };
        // latitude + longitude wireframe
        ctx.lineWidth = 1;
        for (let lat = -60; lat <= 60; lat += 30) {
          const phi = (lat * Math.PI) / 180;
          ctx.beginPath();
          let started = false;
          for (let a = 0; a <= 360; a += 6) {
            const th = (a * Math.PI) / 180;
            const [x, y, z] = rot(R * Math.cos(phi) * Math.cos(th), R * Math.sin(phi), R * Math.cos(phi) * Math.sin(th));
            const [px, py] = proj(x, y, z + dist);
            const front = z < R * 0.1;
            if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            void front;
          }
          ctx.strokeStyle = "rgba(103,232,249,0.30)";
          ctx.stroke();
        }
        for (let lon = 0; lon < 180; lon += 30) {
          const th0 = (lon * Math.PI) / 180;
          ctx.beginPath();
          for (let a = 0; a <= 360; a += 6) {
            const ph = (a * Math.PI) / 180;
            const [x, y, z] = rot(R * Math.sin(ph) * Math.cos(th0), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th0));
            const [px, py] = proj(x, y, z + dist);
            if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = "rgba(103,232,249,0.22)";
          ctx.stroke();
        }
        // glowing point-cloud surface (front hemisphere)
        for (let i = 0; i < 160; i++) {
          const u = (i * 137.508) % 360;
          const v = ((i * 89.3) % 180) - 90;
          const th = (u * Math.PI) / 180;
          const ph = (v * Math.PI) / 180;
          const [x, y, z] = rot(R * Math.cos(ph) * Math.cos(th), R * Math.sin(ph), R * Math.cos(ph) * Math.sin(th));
          if (z > 0) continue;
          const [px, py, s] = proj(x, y, z + dist);
          const a = 0.25 + 0.55 * (-z / R);
          ctx.fillStyle = `rgba(160,240,255,${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.1 * s * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // orbit rings + streaks
        const rings = [
          { tilt: 0.5, spin: 0.9, rr: 1.45, dir: 1 },
          { tilt: -0.32, spin: -0.7, rr: 1.7, dir: -1 },
          { tilt: 1.05, spin: 0.55, rr: 1.28, dir: 1 },
        ];
        rings.forEach((rg, ri) => {
          const sp = reduced ? ri : t * rg.spin;
          ctx.beginPath();
          for (let a = 0; a <= 360; a += 4) {
            const th = (a * Math.PI) / 180;
            let x = R * rg.rr * Math.cos(th);
            let y = 0;
            let z = R * rg.rr * Math.sin(th);
            // tilt ring plane
            const y1 = y * Math.cos(rg.tilt) - z * Math.sin(rg.tilt);
            const z1 = y * Math.sin(rg.tilt) + z * Math.cos(rg.tilt);
            const [x2, y2, z2] = rot(x, y1, z1);
            const [px, py] = proj(x2, y2, z2 + dist);
            if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgba(56,189,248,${0.30 - ri * 0.05})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          // streak head + trail
          for (let k = 0; k < 9; k++) {
            const th = sp * rg.dir - k * 0.09 * rg.dir;
            let x = R * rg.rr * Math.cos(th);
            let z = R * rg.rr * Math.sin(th);
            const y1 = -z * Math.sin(rg.tilt);
            const z1 = z * Math.cos(rg.tilt);
            const [x2, y2, z2] = rot(x, y1, z1);
            const [px, py, s] = proj(x2, y2, z2 + dist);
            const fade = 1 - k / 9;
            ctx.fillStyle = `rgba(190,245,255,${(0.85 * fade).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, (k === 0 ? 2.6 : 1.6) * s * 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      };

      /* ---------- scene 2: light-tunnel fly-through ---------- */
      const drawTunnel = (t: number, lt: number) => {
        const N = 16;
        const spacing = 260;
        const travel = reduced ? 0 : (lt * 900) % spacing;
        const S = Math.min(w, h) * 0.55;
        for (let i = N; i >= 1; i--) {
          const z = i * spacing - travel;
          const rotA = z * 0.0012 + lt * 0.25;
          const depthFade = Math.max(0, 1 - i / (N + 2));
          const near = Math.max(0.06, 1 - z / (N * spacing));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rotA);
          const s = F / (F + z);
          const half = S * s;
          ctx.strokeStyle = `rgba(103,232,249,${(0.10 + near * 0.55).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, 2.2 * s);
          ctx.strokeRect(-half, -half, half * 2, half * 2);
          // inner accent square
          ctx.strokeStyle = `rgba(56,189,248,${(0.08 + near * 0.35).toFixed(3)})`;
          ctx.strokeRect(-half * 0.72, -half * 0.72, half * 1.44, half * 1.44);
          ctx.restore();
          void depthFade;
        }
        // corner rails
        ctx.strokeStyle = "rgba(103,232,249,0.18)";
        ctx.lineWidth = 1;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
          ctx.beginPath();
          ctx.moveTo(cx + sx * S * 0.72 * 0.06, cy + sy * S * 0.72 * 0.06);
          ctx.lineTo(cx + sx * w, cy + sy * h);
          ctx.stroke();
        }
        // center glow
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.3);
        g.addColorStop(0, "rgba(160,240,255,0.5)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };

      /* ---------- scene 3: server hall ---------- */
      const drawHall = (lt: number) => {
        const zOff = reduced ? 0 : (lt * 260) % 300;
        const vpx = cx;
        const vpy = cy * 0.94;
        // floor + ceiling guide lines
        ctx.strokeStyle = "rgba(103,232,249,0.16)";
        ctx.lineWidth = 1;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(vpx + i * w * 0.09, h);
          ctx.lineTo(vpx + i * w * 0.008, vpy);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(vpx + i * w * 0.09, 0);
          ctx.lineTo(vpx + i * w * 0.008, vpy);
          ctx.stroke();
        }
        // racks receding on both walls
        for (let i = 9; i >= 0; i--) {
          const z = i * 300 - zOff + 120;
          const [lx, , ls] = proj(-w * 0.5, 0, z);
          const [rx] = proj(w * 0.5, 0, z);
          const [ , ty] = proj(0, -h * 0.5, z);
          const [ , by] = proj(0, h * 0.5, z);
          const near = Math.max(0.08, 1 - z / 3200);
          // left + right rack faces
          for (const side of [-1, 1] as const) {
            const x0 = side < 0 ? lx : rx;
            const x1 = side < 0 ? proj(-w * 0.5, 0, z + 300)[0] : proj(w * 0.5, 0, z + 300)[0];
            const a = 0.12 + near * 0.5;
            ctx.strokeStyle = `rgba(103,232,249,${a.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, 1.6 * ls);
            ctx.strokeRect(Math.min(x0, x1), ty, Math.abs(x1 - x0), by - ty);
            // rack slots
            const slots = 6;
            for (let k2 = 1; k2 < slots; k2++) {
              const yy = ty + ((by - ty) * k2) / slots;
              ctx.strokeStyle = `rgba(103,232,249,${(a * 0.55).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(Math.min(x0, x1), yy);
              ctx.lineTo(Math.max(x0, x1), yy);
              ctx.stroke();
            }
            // LED dots
            for (let d = 0; d < 8; d++) {
              const seed = Math.sin(i * 37.7 + d * 91.3) * 43758.5453;
              const frac = seed - Math.floor(seed);
              const lx2 = Math.min(x0, x1) + frac * Math.abs(x1 - x0);
              const ly2 = ty + ((d + 0.5) / 8) * (by - ty);
              const blink = reduced ? 0.8 : 0.35 + 0.65 * Math.abs(Math.sin(lt * 2 + i * 3 + d));
              ctx.fillStyle = d % 3 === 0 ? `rgba(110,231,183,${(blink * near).toFixed(3)})` : `rgba(103,232,249,${(blink * near).toFixed(3)})`;
              ctx.fillRect(lx2, ly2, Math.max(1, 2.4 * ls), Math.max(1, 2.4 * ls));
            }
          }
          // ceiling light panel
          if (i % 2 === 0) {
            const [cx1, cy1] = proj(-w * 0.06, -h * 0.5, z);
            const [cx2, cy2] = proj(w * 0.06, -h * 0.5, z);
            const [cx3, cy3] = proj(w * 0.075, -h * 0.5, z + 300);
            const [cx4, cy4] = proj(-w * 0.075, -h * 0.5, z + 300);
            ctx.fillStyle = `rgba(200,245,255,${(0.14 + near * 0.5).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(cx1, cy1);
            ctx.lineTo(cx2, cy2);
            ctx.lineTo(cx3, cy3);
            ctx.lineTo(cx4, cy4);
            ctx.closePath();
            ctx.fill();
          }
        }
        void vpx; void vpy;
        // far glowing console wall + text
        const [sx0, sy0, ss] = proj(-w * 0.16, -h * 0.17, 3400);
        const [sx1, sy1] = proj(w * 0.16, h * 0.13, 3400);
        ctx.fillStyle = "rgba(8,20,32,0.92)";
        ctx.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
        ctx.strokeStyle = "rgba(103,232,249,0.7)";
        ctx.lineWidth = Math.max(1, 2 * ss);
        ctx.strokeRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
        ctx.font = `${Math.max(4, 9 * ss)}px ui-monospace, monospace`;
        ctx.textAlign = "left";
        const rows = 6;
        for (let r = 0; r < rows; r++) {
          const ly3 = sy0 + ((r + 1) / (rows + 1)) * (sy1 - sy0);
          const blink2 = reduced ? 0.9 : 0.4 + 0.6 * Math.abs(Math.sin(lt * 3 + r * 1.7));
          ctx.fillStyle = `rgba(140,235,255,${blink2.toFixed(3)})`;
          const wfrac = 0.45 + 0.5 * Math.abs(Math.sin(r * 12.9898));
          ctx.fillRect(sx0 + (sx1 - sx0) * 0.06, ly3, (sx1 - sx0) * 0.88 * wfrac, Math.max(1.5, 5 * ss));
        }
      };

      /* ---------- scene 4: console zoom (fills the screen) ---------- */
      const drawConsole = (lt: number) => {
        const zEnd = -0.55 * F; // screen grows to fill most of the viewport
        const z = 3400 - (lt / 1.7) * (3400 - zEnd); // fly at the screen
        const [sx0, sy0, ss] = proj(-w * 0.16, -h * 0.17, z);
        const [sx1, sy1] = proj(w * 0.16, h * 0.13, z);
        // glow halo
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.55);
        g.addColorStop(0, `rgba(103,232,249,${Math.min(0.5, ss * 0.4).toFixed(3)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(4,16,26,0.97)";
        ctx.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
        ctx.strokeStyle = CY;
        ctx.lineWidth = Math.max(1, 2.4 * ss);
        ctx.strokeRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
        // console text lines
        const lines = [
          "> SHADOW PROTOCOL v2.0",
          "> secure channel established",
          "> keys exchanged ... OK",
          "> perimeter scan ... CLEAN",
          "> ACCESS GRANTED",
        ];
        ctx.textAlign = "left";
        const fs2 = Math.max(7, (sx1 - sx0) / 24);
        ctx.font = `${fs2}px ui-monospace, monospace`;
        const shown = Math.min(lines.length, Math.floor(lt * 3.2) + 1);
        for (let i = 0; i < shown; i++) {
          const last = i === lines.length - 1;
          ctx.fillStyle = last ? "#6EE7B7" : "rgba(160,240,255,0.92)";
          ctx.fillText(lines[i], sx0 + (sx1 - sx0) * 0.07, sy0 + (sy1 - sy0) * (0.2 + i * 0.16));
        }
        // scanlines over screen
        ctx.fillStyle = "rgba(103,232,249,0.05)";
        for (let yy = sy0; yy < sy1; yy += Math.max(3, 6 * ss)) ctx.fillRect(sx0, yy, sx1 - sx0, 1);
        // final white-cyan bloom near the end
        const bloom = Math.max(0, (lt - 1.35) / 0.35);
        if (bloom > 0) {
          ctx.fillStyle = `rgba(190,245,255,${Math.min(1, bloom).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
      };

      const tick = (now: number) => {
        const t = (now - t0) / 1000;
        const ms = t * 1000;
        // deep space base
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#03060D");
        bg.addColorStop(1, "#071021");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // stars
        for (let i = 0; i < 60; i++) {
          const sx = ((i * 389.3) % 1000) / 1000 * w;
          const sy = ((i * 761.7) % 1000) / 1000 * h;
          const tw = reduced ? 0.5 : 0.2 + 0.5 * Math.abs(Math.sin(t * 1.4 + i));
          ctx.fillStyle = `rgba(180,230,255,${(tw * 0.5).toFixed(3)})`;
          ctx.fillRect(sx, sy, 1.4, 1.4);
        }

        if (ms < S_GLOBE) {
          drawGlobe(t);
        } else if (ms < S_TUNNEL) {
          drawTunnel(t, (ms - S_GLOBE) / 1000);
        } else if (ms < S_HALL) {
          drawHall((ms - S_TUNNEL) / 1000);
        } else if (ms < S_CONSOLE) {
          drawConsole((ms - S_HALL) / 1000);
        } else {
          if (!logoRef.current) {
            logoRef.current = true;
            setLogoPhase(true);
          }
        }

        // crossfades at scene boundaries
        const bounds = [S_GLOBE, S_TUNNEL, S_HALL, S_CONSOLE];
        for (const b of bounds) {
          const d = Math.abs(ms - b);
          if (d < FADE) {
            ctx.fillStyle = `rgba(2,6,14,${(0.85 * (1 - d / FADE)).toFixed(3)})`;
            ctx.fillRect(0, 0, w, h);
          }
        }
        // vignette
        const v = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.35, cx, cy, Math.max(w, h) * 0.75);
        v.addColorStop(0, "rgba(0,0,0,0)");
        v.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, w, h);

        if (ms < S_CONSOLE + 400) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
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
        background: "#03060D",
        display: gone ? "none" : undefined,
        pointerEvents: exiting ? "none" : "auto",
        animation: exiting ? `intro-exit ${EXIT_MS}ms cubic-bezier(.6,0,.8,.4) forwards` : undefined,
      }}
    >
      <style>{`
        @keyframes intro-exit {
          0% { opacity: 1; transform: scale(1); filter: blur(0); }
          100% { opacity: 0; transform: scale(1.22); filter: blur(14px); }
        }
        @keyframes intro-gone { to { visibility: hidden; } }
        .intro-failsafe { animation: intro-gone 0.01s linear 13s forwards; }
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
      `}</style>

      <canvas ref={ref} aria-hidden className="absolute inset-0" />

      {/* cinematic letterbox */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[7vh] bg-black/85" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[7vh] bg-black/85" />

      {logoPhase && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6" dir="ltr" style={{ background: "radial-gradient(60% 50% at 50% 46%, rgba(3,6,13,0.88) 0%, rgba(3,6,13,0.55) 60%, transparent 100%)" }}>
          <div className="flex flex-col items-center" style={{ animation: "welcome-in .7s cubic-bezier(.2,.8,.3,1) both" }}>
            <img
              src={LOGO_S_TRANSPARENT_URL}
              alt=""
              draggable={false}
              className="h-[130px] w-[130px] object-contain"
              style={{ animation: "logo-pop .8s cubic-bezier(.2,.8,.3,1) both" }}
            />
            <div
              className="mt-6 text-center text-[24px] font-extrabold tracking-[0.18em] text-white sm:text-[32px]"
              style={{ fontFamily: "var(--font-display)", animation: "welcome-glow 2s ease-in-out .2s infinite" }}
            >
              WELCOME TO
              <br />
              <span style={{ color: "#22d3ee" }}>SHADOW PROTOCOL</span>
            </div>
          </div>
        </div>
      )}

      <div
        className="absolute bottom-[8.5vh] inset-x-0 text-center mono text-[10px] tracking-[.35em] uppercase"
        style={{ color: "rgba(100,116,139,.9)" }}
      >
        tap anywhere to skip
      </div>
    </div>
  );
}
