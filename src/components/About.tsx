import { motion } from "framer-motion";
import { Crown, Shield, Sparkles, Users } from "lucide-react";
import type { Dict } from "../i18n/ui";
import { HAMZA_AVATAR_URL } from "../assets-avatar-hamza";
import { MAHMOUD_AVATAR_URL } from "../assets-avatar-mahmoud";
import { IBRAHIM_AVATAR_URL } from "../assets-avatar-ibrahim";
import { OMAR_AVATAR_URL } from "../assets-avatar-omar";
import { SELEEMA_AVATAR_URL } from "../assets-avatar-seleema";

const TEAM: { name: string; photo?: string; pos?: string }[] = [
  { name: "Hamza Nashy", photo: HAMZA_AVATAR_URL, pos: "50% 45%" },
  { name: "Mahmoud Emam", photo: MAHMOUD_AVATAR_URL, pos: "50% 46%" },
  { name: "Mohammed Ebrahim", photo: IBRAHIM_AVATAR_URL, pos: "55% 30%" },
  { name: "Omar Mahmoud", photo: OMAR_AVATAR_URL, pos: "50% 38%" },
];

const initials = (name: string) =>
  name === "Hamza Nashy" ? "HN" : name.split(" ").map((w) => w[0]).join("");

/** Avatar with a rotating conic halo ring + soft glow. */
function HaloAvatar({
  size,
  photo,
  name,
  pos = "50% 50%",
  delay = 0,
}: {
  size: number;
  photo?: string;
  name: string;
  pos?: string;
  delay?: number;
}) {
  return (
    <span
      className="relative inline-grid place-items-center rounded-full"
      style={{ width: size + 10, height: size + 10 }}
    >
      <span
        className="absolute inset-0 rounded-full about-halo"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(34,211,238,.95) 55deg, rgba(125,211,252,.55) 110deg, transparent 170deg, transparent 360deg)",
          animationDelay: `${delay}s`,
        }}
      />
      <span className="about-avatar-disc absolute inset-[2px] rounded-full" />
      <span
        className="relative grid place-items-center overflow-hidden rounded-full border border-cyan-300/40 light:border-teal-600/40"
        style={{
          width: size,
          height: size,
          boxShadow: "0 0 26px -6px rgba(34,211,238,.65), inset 0 0 18px -8px rgba(34,211,238,.5)",
        }}
      >
        {photo ? (
          <img
            src={photo}
            alt={name}
            className="h-full w-full object-cover"
            style={{ objectPosition: pos }}
            draggable={false}
          />
        ) : (
          <span
            className="font-bold text-cyan-200 light:text-teal-700"
            style={{ fontSize: size * 0.34, fontFamily: "var(--font-display)" }}
          >
            {initials(name)}
          </span>
        )}
      </span>
    </span>
  );
}

export default function About({ t }: { t: Dict }) {
  return (
    <div className="relative mx-auto w-full max-w-[980px] px-5 py-14 sm:px-8 sm:py-20">
      <style>{`
        @keyframes about-halo-spin { to { transform: rotate(360deg); } }
        .about-halo { animation: about-halo-spin 5.5s linear infinite; }
        @keyframes about-sheen {
          0% { transform: translateX(-160%) skewX(-16deg); }
          100% { transform: translateX(320%) skewX(-16deg); }
        }
        .about-card { position: relative; overflow: hidden; }
        .about-card::before {
          content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
          background: linear-gradient(135deg, rgba(34,211,238,.55), rgba(34,211,238,.06) 35%, rgba(34,211,238,.06) 65%, rgba(125,211,252,.45));
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          pointer-events: none;
        }
        .about-card .sheen {
          position: absolute; top: 0; bottom: 0; width: 34%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.10), transparent);
          transform: translateX(-160%) skewX(-16deg); pointer-events: none;
        }
        .about-card:hover .sheen { animation: about-sheen 1.1s ease; }
        .about-card { transition: transform .35s cubic-bezier(.2,.8,.3,1), box-shadow .35s; }
        .about-card:hover { transform: translateY(-5px); box-shadow: 0 24px 60px -28px rgba(34,211,238,.45); }
        .about-avatar-disc { background: rgba(4,10,16,.92); }
        html.light .about-avatar-disc { background: linear-gradient(160deg, #f0fdfa 0%, #ccfbf1 55%, #a7f3d0 100%); }
      `}</style>

      {/* ambient ornaments */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[380px] overflow-hidden">
        <div className="absolute left-1/2 top-[-140px] h-[300px] w-[560px] -translate-x-1/2 rounded-full bg-cyan-400/12 blur-[110px] light:bg-teal-500/15" />
      </div>

      {/* ---------- hero ---------- */}
      <div className="relative text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mono inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/8 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-300 light:border-teal-600/30 light:bg-teal-600/8 light:text-teal-700"
        >
          <Shield size={12} /> Shadow Protocol
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="mt-5 text-[26px] font-extrabold tracking-[0.14em] sm:text-[36px]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(100deg, #67e8f9 10%, #22d3ee 40%, #a5f3fc 60%, #0ea5e9 90%)",
              backgroundSize: "200% 100%",
              animation: "about-title-shimmer 6s linear infinite",
              textShadow: "none",
            }}
          >
            {t.about2.title}
          </span>
        </motion.h2>
        <style>{`@keyframes about-title-shimmer { 0%{background-position:0% 0} 100%{background-position:200% 0} }`}</style>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mx-auto mt-5 flex max-w-[300px] items-center gap-3"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-400/60 light:to-teal-600/50" />
          <Sparkles size={13} className="text-cyan-300 light:text-teal-600" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-400/60 light:to-teal-600/50" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.22 }}
          className="mx-auto mt-6 max-w-[700px] text-[15px] leading-[2] text-white/70 light:text-slate-600"
        >
          {t.about2.body}
        </motion.p>
      </div>

      {/* ---------- team ---------- */}
      <div className="mt-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-center gap-3 text-[16px] font-bold tracking-[0.22em] text-cyan-300 light:text-teal-700"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-cyan-400/60 light:to-teal-600/50" />
          <Users size={18} /> {t.about2.team}
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-cyan-400/60 light:to-teal-600/50" />
        </motion.div>

        {/* leader card */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="about-card mx-auto mt-9 max-w-[380px] rounded-3xl bg-gradient-to-b from-cyan-400/12 via-[#0b0f16]/95 to-[#0b0f16]/95 px-6 py-8 text-center light:from-teal-500/10 light:via-white light:to-white"
          style={{ boxShadow: "0 0 70px -18px rgba(34,211,238,.55)" }}
        >
          <span className="sheen" />
          <motion.span
            initial={{ opacity: 0, y: -8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="mono inline-flex items-center gap-1.5 rounded-full border border-cyan-300/50 bg-cyan-400/12 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-cyan-200 light:border-teal-600/40 light:bg-teal-600/10 light:text-teal-700"
            style={{ boxShadow: "0 0 22px -6px rgba(34,211,238,.6)" }}
          >
            <Crown size={12} /> {t.about2.leader}
          </motion.span>
          <div className="mt-5 flex justify-center">
            <HaloAvatar size={96} name="Mohammed Seleema" photo={SELEEMA_AVATAR_URL} pos="50% 32%" />
          </div>
          <span
            className="mt-4 block text-[19px] font-extrabold tracking-wide text-white light:text-slate-900"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Mohammed Seleema
          </span>
          <span className="mono mt-1.5 block text-[10px] uppercase tracking-[0.3em] text-cyan-300/70 light:text-teal-700/70">
            Shadow Protocol
          </span>
        </motion.div>

        {/* member grid - full-bleed portrait cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {TEAM.map((m, i) => (
            <motion.div
              key={m.name}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.5, delay: 0.12 + i * 0.09 }}
              className="about-card group relative overflow-hidden rounded-3xl light:shadow-[0_18px_44px_-28px_rgba(15,23,42,.35)]"
              style={{ aspectRatio: "3 / 4.2" }}
            >
              <span className="sheen" />
              {m.photo ? (
                <img
                  src={m.photo}
                  alt={m.name}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                  style={{ objectPosition: m.pos ?? "50% 50%" }}
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_100%_at_50%_0%,#0f2b31_0%,#0a1017_55%,#070b10_100%)] light:bg-[radial-gradient(120%_100%_at_50%_0%,#f0fdfa_0%,#ffffff_55%,#e6fffb_100%)]">
                  <span className="absolute inset-6 rounded-full border border-cyan-300/15 light:border-teal-600/15" />
                  <span
                    className="relative font-black tracking-tight text-cyan-200/85 light:text-teal-700/80"
                    style={{ fontSize: "clamp(30px,9vw,46px)", fontFamily: "var(--font-display)" }}
                  >
                    {initials(m.name)}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <span className="block text-[13px] font-bold leading-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,.6)]">
                  {m.name}
                </span>
                <span className="mono mt-1 block text-[8px] uppercase tracking-[0.24em] text-cyan-200/80">
                  Shadow Protocol
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
