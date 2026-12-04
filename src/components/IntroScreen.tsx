import { useEffect, useRef, useState } from "react";
import { LOGO_S_TRANSPARENT_URL } from "../assets-logo-intro";
import IntroBootScreen from "./IntroBootScreen";

/* Cinematic video intro (trimmed reference clip, watermark-free, 9s).
   Falls back to the coded boot/breach intro if the video can't play.
   Tap anywhere skips straight into the site. */

const EXIT_MS = 650;
/* INTRO SWITCH: "video" = cinematic clip (default). "boot" = coded boot/breach intro.
   Flip this one value and commit; the mirror rebuilds in about a minute. */
const INTRO_MODE: "video" | "boot" = "video";
const VIDEO_SRC_PHONE = "intro-phone.mp4";
const VIDEO_SRC_DESKTOP = "intro-desktop.mp4";
const LOGO_AT = 9600; // show logo reveal if onEnded hasn't fired
const DONE_AT = 11800; // hard auto-enter
const FAILSAFE_S = 15;

export default function IntroScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [logoPhase, setLogoPhase] = useState(false);
  const [videoDead, setVideoDead] = useState(false);
  const [src, setSrc] = useState<string>("");
  const doneRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const triedRef = useRef<string[]>([]);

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
    const t1 = setTimeout(() => setLogoPhase(true), LOGO_AT);
    const t2 = setTimeout(finish, DONE_AT);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pick the rendition for this orientation ourselves (media-query source
  // selection is unreliable across browsers), then nudge playback along
  useEffect(() => {
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    setSrc(portrait ? VIDEO_SRC_PHONE : VIDEO_SRC_DESKTOP);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;
    triedRef.current.push(src);
    const tryPlay = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") {
        // a rejection here is often just an interrupted load: retry once
        p.catch(() => setTimeout(() => { v.play().catch(() => {}); }, 700));
      }
    };
    tryPlay();
    v.addEventListener("loadeddata", tryPlay);
    return () => v.removeEventListener("loadeddata", tryPlay);
  }, [src]);

  // a real media error: try the other rendition once, then fall back to boot
  const onVideoError = () => {
    const other = src === VIDEO_SRC_PHONE ? VIDEO_SRC_DESKTOP : VIDEO_SRC_PHONE;
    if (!triedRef.current.includes(other)) {
      setSrc(other);
      return;
    }
    setVideoDead(true);
  };

  if (INTRO_MODE === "boot" || videoDead) return <IntroBootScreen onDone={onDone} />;

  return (
    <div
      onClick={finish}
      className="intro-failsafe fixed inset-0 z-[999] overflow-hidden cursor-pointer select-none bg-black"
      style={{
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
        .intro-failsafe { animation: intro-gone 0.01s linear ${FAILSAFE_S}s forwards; }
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

      {/* the cinematic clip, fullscreen cover, portrait/landscape renditions */}
      <div className="absolute inset-0">
        <video
          ref={videoRef}
          src={src || undefined}
          muted
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          onEnded={() => setLogoPhase(true)}
          onError={onVideoError}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: logoPhase ? 0.25 : 1, transition: "opacity .6s ease", objectPosition: "50% 50%" }}
        />
      </div>

      {logoPhase && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6" dir="ltr"
          style={{ background: "radial-gradient(60% 50% at 50% 46%, rgba(3,6,13,0.88) 0%, rgba(3,6,13,0.55) 60%, transparent 100%)" }}>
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
        className="absolute bottom-[6vh] inset-x-0 text-center mono text-[10px] tracking-[.35em] uppercase"
        style={{ color: "rgba(148,163,184,.85)" }}
      >
        tap anywhere to skip
      </div>
    </div>
  );
}
