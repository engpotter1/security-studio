import { useEffect, useRef } from "react";

/* Two holographic hands reach in from the top and the bottom, meet fingertip to
   fingertip inside a glowing ring, and the impact flash hands off to the S and
   the SHADOW PROTOCOL wordmark. Self-contained: SVG + CSS only, no images. */

export default function HandsBeat({
  accent = "#22d3ee",
  showReveal = true,
  onImpact,
}: {
  accent?: string;
  showReveal?: boolean;
  onImpact?: () => void;
}) {
  const fired = useRef(false);
  useEffect(() => {
    if (!onImpact) return;
    const t = window.setTimeout(() => {
      if (!fired.current) {
        fired.current = true;
        onImpact();
      }
    }, 1700);
    return () => window.clearTimeout(t);
  }, [onImpact]);

  const HAND =
    "M0 0 L60 7 C72 9 80 16 84 26 L118 28 C132 30 140 40 140 54 L140 82 C140 95 132 103 119 103 L58 95 C38 91 22 77 14 58 L3 22 Z";

  return (
    <div className="hb-root">
      <style>{`
        .hb-root{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;overflow:hidden}
        .hb-svg{width:min(80vmin,540px);height:min(80vmin,540px);overflow:visible}
        @keyframes hb-ring{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
        @keyframes hb-top{0%{transform:translate3d(30px,-300px,0) rotate(14deg);opacity:0}30%{opacity:.9}100%{transform:translate3d(0,0,0) rotate(0);opacity:1}}
        @keyframes hb-bot{0%{transform:translate3d(-30px,300px,0) rotate(14deg);opacity:0}30%{opacity:.9}100%{transform:translate3d(0,0,0) rotate(0);opacity:1}}
        @keyframes hb-flash{0%{opacity:0;transform:scale(.2)}16%{opacity:.95}55%{opacity:.45}100%{opacity:0;transform:scale(2.7)}}
        @keyframes hb-shock{0%{opacity:0;transform:scale(.45)}22%{opacity:.85}100%{opacity:0;transform:scale(2.2)}}
        @keyframes hb-reveal{0%{opacity:0;transform:scale(.55);filter:blur(16px)}55%{opacity:1}100%{opacity:1;transform:scale(1);filter:blur(0)}}
        @keyframes hb-letter{0%{opacity:0;transform:translateY(14px) scale(.8);filter:blur(8px)}100%{opacity:1;transform:none;filter:blur(0)}}
        .hb-ring{animation:hb-ring 1200ms ease-out 120ms both}
        .hb-ring-in{animation:hb-ring 1500ms ease-out 260ms both}
        .hb-hand-top{animation:hb-top 1500ms cubic-bezier(.22,.86,.26,1) 260ms both}
        .hb-hand-bot{animation:hb-bot 1500ms cubic-bezier(.22,.86,.26,1) 260ms both}
        .hb-flash{animation:hb-flash 1000ms ease-out 1680ms both}
        .hb-shock{animation:hb-shock 1150ms ease-out 1680ms both}
        .hb-reveal{animation:hb-reveal 1300ms cubic-bezier(.2,.8,.2,1) 2150ms both}
        .hb-letter{animation:hb-letter 700ms cubic-bezier(.2,.8,.2,1) both}
        @media (prefers-reduced-motion: reduce){
          .hb-hand-top,.hb-hand-bot,.hb-flash,.hb-shock,.hb-ring,.hb-ring-in{animation-duration:1ms!important}
        }
      `}</style>
      <svg className="hb-svg" viewBox="0 0 400 520" aria-hidden>
        <defs>
          <radialGradient id="hbFlash">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="45%" stopColor={accent} stopOpacity="0.7" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hbStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e8fbff" />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
          <filter id="hbGlow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#hbGlow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle className="hb-ring" cx="200" cy="260" r="150" stroke={accent} strokeWidth="1.6" strokeDasharray="1000" />
          <circle className="hb-ring-in" cx="200" cy="260" r="118" stroke={accent} strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 11" />
          <g className="hb-hand-top" style={{ transformOrigin: "200px 260px" }} transform="translate(200 260) rotate(-38)">
            <path d={HAND} stroke="url(#hbStroke)" strokeWidth="2.4" fill="rgba(34,211,238,0.06)" />
            <path d="M60 7 C74 4 84 10 86 22" stroke={accent} strokeWidth="1.2" strokeOpacity="0.7" />
            <path d="M58 30 C72 27 82 33 84 45" stroke={accent} strokeWidth="1.2" strokeOpacity="0.6" />
            <path d="M56 52 C70 49 80 55 82 67" stroke={accent} strokeWidth="1.2" strokeOpacity="0.5" />
            <path d="M14 58 C22 70 32 80 46 86" stroke={accent} strokeWidth="1.1" strokeOpacity="0.45" />
          </g>
          <g className="hb-hand-bot" style={{ transformOrigin: "200px 260px" }} transform="translate(200 260) rotate(142)">
            <path d={HAND} stroke="url(#hbStroke)" strokeWidth="2.4" fill="rgba(34,211,238,0.06)" />
            <path d="M60 7 C74 4 84 10 86 22" stroke={accent} strokeWidth="1.2" strokeOpacity="0.7" />
            <path d="M58 30 C72 27 82 33 84 45" stroke={accent} strokeWidth="1.2" strokeOpacity="0.6" />
            <path d="M56 52 C70 49 80 55 82 67" stroke={accent} strokeWidth="1.2" strokeOpacity="0.5" />
            <path d="M14 58 C22 70 32 80 46 86" stroke={accent} strokeWidth="1.1" strokeOpacity="0.45" />
          </g>
        </g>

        <circle className="hb-flash" cx="200" cy="260" r="62" fill="url(#hbFlash)" style={{ transformOrigin: "200px 260px" }} />
        <circle className="hb-shock" cx="200" cy="260" r="74" fill="none" stroke="#eafcff" strokeWidth="2" style={{ transformOrigin: "200px 260px" }} />

        {showReveal && (
          <g className="hb-reveal" style={{ transformOrigin: "200px 260px" }}>
            <path
              d="M232 196 C206 186 172 190 160 208 C148 226 164 240 196 250 C224 259 238 268 236 282 C234 298 214 306 190 302 C170 299 156 290 148 278"
              fill="none"
              stroke="#f2fdff"
              strokeWidth="9"
              strokeLinecap="round"
              filter="url(#hbGlow)"
            />
            <text x="200" y="352" textAnchor="middle" fill="#eafcff" fontSize="19" letterSpacing="5" fontFamily="ui-monospace,monospace">
              {"SHADOW PROTOCOL".split("").map((ch, i) => (
                <tspan key={i} className="hb-letter" style={{ animationDelay: `${2250 + i * 55}ms` }}>
                  {ch === " " ? "\u00a0" : ch}
                </tspan>
              ))}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
