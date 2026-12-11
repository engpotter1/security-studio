import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenText, Check, ChevronDown, Copy, Eraser, Info, Play, RefreshCw, Sparkles } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { ALGORITHMS, DEFAULT_TEXT, byId } from "../data/algorithms";
import { AES_KEYS, defaultKey, makeRsaKey, newOtpKey, runCipher, type AlgorithmId, type KeyState, type Mode } from "../lib/ciphers";
import MasriCard from "./MasriCard";

const CYAN = "#22d3ee";
const HILL3 = [6, 24, 1, 13, 16, 10, 20, 17, 15];
const SCRC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>";

/* ---------- decode-style result reveal ---------- */
function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!text) { setShown(""); return; }
    let frame = 0;
    const total = Math.min(26, Math.max(12, Math.round(text.length * 0.6)));
    const iv = setInterval(() => {
      frame++;
      const solved = Math.floor((frame / total) * text.length);
      setShown(
        text
          .split("")
          .map((ch, i) => {
            if (i < solved || !/[A-Za-z0-9]/.test(ch)) return ch;
            return SCRC[Math.floor(Math.random() * SCRC.length)];
          })
          .join("")
      );
      if (frame >= total) { setShown(text); clearInterval(iv); }
    }, 28);
    return () => clearInterval(iv);
  }, [text]);
  return <span className={className}>{shown}</span>;
}

/* ---------- custom luxury dropdown (RTL-safe) ---------- */
function AlgoSelect({ value, onPick, label }: { value: AlgorithmId; onPick: (id: AlgorithmId) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const cur = byId(value);
  return (
    <div className="relative">
      <label className="lbl-fx mb-1.5 block font-bold text-cyan-300/80 light:text-teal-700">{label}</label>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.985 }}
        className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 transition-all hover:border-cyan-400/45 light:border-slate-300 light:bg-white light:hover:border-teal-600/50"
        style={{ boxShadow: open ? "0 0 0 3px rgba(34,211,238,0.14), 0 0 24px -10px rgba(34,211,238,0.5)" : undefined }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2.5" dir="ltr">
          <span className="mono grid h-6 w-6 shrink-0 place-items-center rounded-md border border-cyan-400/40 bg-cyan-400/10 text-[11px] font-bold text-cyan-300 light:border-teal-600/40 light:bg-teal-600/10 light:text-teal-700">{cur.n}</span>
          <span className="truncate text-[14px] font-semibold text-cyan-100 light:text-slate-900">{cur.content.en.name}</span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="shrink-0 text-cyan-300/70 light:text-teal-700">
          <ChevronDown size={16} />
        </motion.span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
            <motion.ul
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 0.8, 0.24, 1] }}
              role="listbox"
              className="absolute z-40 mt-2 max-h-[300px] w-full overflow-y-auto rounded-2xl border border-cyan-400/25 bg-[#070b12]/97 p-1.5 backdrop-blur-xl light:border-teal-600/25 light:bg-white/97"
              style={{ boxShadow: "0 24px 60px -20px rgba(0,0,0,0.9), 0 0 40px -18px rgba(34,211,238,0.45)" }}
              dir="ltr"
            >
              {ALGORITHMS.map((a) => {
                const active = a.id === value;
                return (
                  <li key={a.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => { onPick(a.id); setOpen(false); }}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${
                        active ? "bg-cyan-400/12 light:bg-teal-600/10" : "hover:bg-white/[0.05] light:hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className={`mono grid h-6 w-6 shrink-0 place-items-center rounded-md border text-[11px] font-bold ${
                          active
                            ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-300 light:border-teal-600/50 light:bg-teal-600/15 light:text-teal-700"
                            : "border-white/12 text-white/45 group-hover:border-cyan-400/35 group-hover:text-cyan-300/80 light:border-slate-300 light:text-slate-500"
                        }`}>{a.n}</span>
                        <span className={`truncate text-[13.5px] font-semibold ${active ? "text-cyan-200 light:text-teal-700" : "text-white/75 light:text-slate-700"}`}>
                          {a.content.en.name}
                        </span>
                      </span>
                      {active && <Check size={14} className="shrink-0 text-cyan-300 light:text-teal-600" />}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- small segmented pills (replaces native selects) ---------- */
function Pills<T extends string | number>({ options, value, onPick }: { options: { v: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="inline-flex overflow-hidden rounded-xl border border-white/12 light:border-slate-300" dir="ltr" role="group">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          onClick={() => onPick(o.v)}
          className={`mono cursor-pointer px-3.5 py-2 text-[12px] font-bold transition-colors ${
            value === o.v ? "bg-cyan-400 text-black" : "bg-black/50 text-white/55 hover:text-white light:bg-slate-100 light:text-slate-500 light:hover:text-slate-900"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Caesar shift visualization ---------- */
function ShiftViz({ shift }: { shift: number }) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const s = ((shift % 26) + 26) % 26;
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-cyan-400/20 bg-black/45 p-3 light:border-teal-600/20 light:bg-slate-50" dir="ltr">
      <div className="mono flex justify-between gap-[2px]">
        {abc.map((ch, i) => (
          <motion.div key={ch} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.018, duration: 0.3 }} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className={`text-[10px] font-bold sm:text-[11px] ${i === 0 ? "text-cyan-300 light:text-teal-700" : "text-white/45 light:text-slate-500"}`}>{ch}</span>
            <motion.span layout className="text-[8px] text-cyan-400/60 light:text-teal-600/60">↓</motion.span>
            <span className={`text-[10px] font-bold sm:text-[11px] ${i === 0 ? "text-cyan-300 light:text-teal-700" : "text-cyan-100/70 light:text-slate-700"}`}>{abc[(i + s) % 26]}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function Playground({ t, lang, onDeep }: { t: Dict; lang: Lang; onDeep: (id: AlgorithmId) => void }) {
  const [id, setId] = useState<AlgorithmId>("caesar");
  const [mode, setMode] = useState<Mode>("encrypt");
  const [text, setText] = useState<string>(DEFAULT_TEXT.caesar);
  const [keyState, setKeyState] = useState<KeyState>({ ...defaultKey });
  const [result, setResult] = useState<{ out: string; error: string | null }>({ out: "", error: null });
  const [copied, setCopied] = useState(false);
  const [running, setRunning] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const meta = byId(id);
  const c = meta.content[lang];
  const isHash = meta.keyKind === "hash";

  const pickAlgo = (nid: AlgorithmId) => {
    setId(nid);
    setMode("encrypt");
    setText(DEFAULT_TEXT[nid]);
    const next: KeyState = { ...defaultKey };
    if (nid === "otp") next.otpKey = newOtpKey(Math.max(1, new TextEncoder().encode(DEFAULT_TEXT[nid]).length));
    if (nid === "rsa") Object.assign(next, makeRsaKey(next.rsaBits));
    setKeyState(next);
    setResult({ out: "", error: null });
    setCopied(false);
  };

  const patchKey = (p: Partial<KeyState>) => setKeyState((k) => ({ ...k, ...p }));

  const run = () => {
    setRunning(true);
    setTimeout(() => {
      let ks = keyState;
      if (id === "otp" && mode === "encrypt") {
        const need = Math.max(1, new TextEncoder().encode(text).length);
        if (ks.otpKey.replace(/[^0-9a-fA-F]/g, "").length / 2 < need) {
          ks = { ...ks, otpKey: newOtpKey(need) };
          setKeyState(ks);
        }
      }
      const r = runCipher(id, mode, text, ks);
      if (r.errorCode) {
        setResult({ out: "", error: t.errors[r.errorCode] ?? r.errorDetail ?? r.errorCode });
      } else {
        setResult({ out: r.output, error: null });
      }
      setCopied(false);
      setRunning(false);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
    }, 320);
  };

  const clear = () => {
    setText("");
    setResult({ out: "", error: null });
    setCopied(false);
  };

  const copy = async () => {
    if (!result.out) return;
    try {
      await navigator.clipboard.writeText(result.out);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = result.out;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const runLabel = isHash ? t.pg.runHash : mode === "encrypt" ? t.pg.runEnc : t.pg.runDec;

  const inputCls =
    "mono w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-[14px] text-cyan-100 outline-none transition-all placeholder:text-white/25 focus:border-cyan-400/70 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12),0_0_24px_-10px_rgba(34,211,238,0.5)] light:border-slate-300 light:bg-white light:text-slate-900 light:placeholder:text-slate-400 light:focus:border-teal-600/60";
  const labelCls = "lbl-fx mb-1.5 block font-bold text-cyan-300/80 light:text-teal-700";

  const keyControls = useMemo(() => {
    switch (meta.keyKind) {
      case "shift":
        return (
          <div>
            <label className={labelCls}>{t.pg.keyShift}</label>
            <input type="number" min={0} max={25} value={keyState.shift} onChange={(e) => patchKey({ shift: Number(e.target.value) })} className={inputCls} dir="ltr" />
            <ShiftViz shift={keyState.shift} />
          </div>
        );
      case "keyword":
        return (
          <div>
            <label className={labelCls}>{t.pg.keyKeyword}</label>
            <input value={keyState.keyword} onChange={(e) => patchKey({ keyword: e.target.value })} className={inputCls} dir="ltr" placeholder="KEYWORD" />
          </div>
        );
      case "rails":
        return (
          <div>
            <label className={labelCls}>{t.pg.keyRails}</label>
            <input type="number" min={2} max={12} value={keyState.rails} onChange={(e) => patchKey({ rails: Number(e.target.value) })} className={inputCls} dir="ltr" />
          </div>
        );
      case "matrix": {
        const n = keyState.size;
        const vals = n === 3 ? (keyState.matrix.length === 9 ? keyState.matrix : HILL3) : keyState.matrix.slice(0, 4);
        return (
          <div>
            <div className="mb-2 flex items-center gap-3">
              <label className={labelCls} style={{ margin: 0 }}>{t.pg.matrixSize}</label>
              <Pills
                options={[{ v: 2, label: "2 × 2" }, { v: 3, label: "3 × 3" }]}
                value={n}
                onPick={(s) => patchKey({ size: s, matrix: s === 3 ? [...HILL3] : [3, 3, 2, 5] })}
              />
            </div>
            <label className={labelCls}>{t.pg.keyMatrix}</label>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))`, maxWidth: n === 3 ? 220 : 160 }} dir="ltr">
              {vals.map((v, i) => (
                <input
                  key={i}
                  type="number"
                  value={v}
                  onChange={(e) => {
                    const next = [...(n === 3 ? (keyState.matrix.length === 9 ? keyState.matrix : HILL3) : keyState.matrix.slice(0, 4))];
                    next[i] = Number(e.target.value);
                    patchKey({ matrix: next });
                  }}
                  className={`${inputCls} text-center`}
                />
              ))}
            </div>
          </div>
        );
      }
      case "otp":
        return (
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label className={labelCls}>{t.lab.otpKey}</label>
              <input value={keyState.otpKey} onChange={(e) => patchKey({ otpKey: e.target.value })} className={inputCls} dir="ltr" placeholder="a3f19c…" />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => patchKey({ otpKey: newOtpKey(Math.max(1, new TextEncoder().encode(text).length)) })}
                className="mono inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/50 px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-cyan-300 light:border-teal-600/50 light:text-teal-700"
              >
                <RefreshCw size={13} /> {t.lab.otpGen}
              </button>
            </div>
          </div>
        );
      case "aes":
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>{t.lab.aesSize}</label>
              <div>
                <Pills
                  options={[{ v: 128, label: "128" }, { v: 192, label: "192" }, { v: 256, label: "256" }]}
                  value={keyState.aesSize}
                  onPick={(v) => patchKey({ aesSize: v as 128 | 192 | 256, aesKey: AES_KEYS[v as 128 | 192 | 256] })}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>{t.lab.aesKey}</label>
              <input value={keyState.aesKey} onChange={(e) => patchKey({ aesKey: e.target.value })} className={inputCls} dir="ltr" />
            </div>
          </div>
        );
      case "rsa":
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className={labelCls} style={{ margin: 0 }}>{t.lab.rsaSize}</label>
              <Pills
                options={[{ v: 512, label: "512" }, { v: 768, label: "768" }, { v: 1024, label: "1024" }]}
                value={keyState.rsaBits}
                onPick={(v) => patchKey({ ...makeRsaKey(v as 512 | 768 | 1024), rsaBits: v as 512 | 768 | 1024 })}
              />
            </div>
            <button
              type="button"
              onClick={() => patchKey(makeRsaKey(keyState.rsaBits))}
              className="mono inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/50 px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-cyan-300 light:border-teal-600/50 light:text-teal-700"
            >
              <RefreshCw size={13} /> {t.lab.rsaGen}
            </button>
          </div>
        );
      default:
        return <p className="mono text-[11.5px] text-white/40 light:text-slate-500">{t.pg.noKey}</p>;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.keyKind, keyState, lang, t]);

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-10 sm:px-8 sm:py-14">
      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto w-fit max-w-full px-1 text-center text-[19px] font-bold tracking-[0.18em] text-cyan-100 light:text-teal-800 rtl:text-[22px] sm:px-0 sm:text-[28px] sm:rtl:text-[28px]"
        style={{ fontFamily: "var(--font-display)", textShadow: "0 1px 10px rgba(0,0,0,0.9), 0 0 26px rgba(34,211,238,0.55)" }}
      >
        <span className="inline-block rounded-full bg-[#03121b]/80 px-4 py-1.5 backdrop-blur-[2px] light:bg-white/80">
          {t.pg.title}
        </span>
      </motion.h2>

      {/* gradient-border luxury wrapper */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08 }}
        className="mt-8 rounded-[26px] bg-gradient-to-b from-cyan-400/45 via-cyan-400/12 to-transparent p-[1.5px] light:from-teal-600/45 light:via-teal-600/15"
        style={{ boxShadow: "0 30px 80px -45px rgba(34,211,238,0.35)" }}
      >
        <div className="relative overflow-hidden rounded-[25px] bg-[#0a0e15]/95 p-5 sm:p-8 light:bg-white light:shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)]">
          {/* corner glows + hairline */}
          <div className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full opacity-25 blur-[90px] light:opacity-15" style={{ background: "#22d3ee" }} />
          <div className="pointer-events-none absolute -start-24 -bottom-28 h-64 w-64 rounded-full opacity-15 blur-[100px] light:opacity-10" style={{ background: "#14b8a6" }} />
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

          {/* algorithm + operation */}
          <div className="relative grid gap-5 sm:grid-cols-2">
            <AlgoSelect value={id} onPick={pickAlgo} label={t.pg.selectAlgo} />
            <div>
              <label className={labelCls}>{t.pg.selectOp}</label>
              <div className="flex overflow-hidden rounded-xl border border-white/12 light:border-slate-300" role="group">
                {isHash ? (
                  <span className="mono flex-1 bg-cyan-400 px-3 py-2.5 text-center text-[12.5px] font-bold uppercase tracking-[0.14em] text-black">{t.pg.hashOp}</span>
                ) : (
                  (["encrypt", "decrypt"] as Mode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`mono relative flex-1 cursor-pointer px-3 py-2.5 text-[12.5px] font-bold uppercase tracking-[0.14em] transition-colors ${
                        mode === m ? "text-black" : "bg-black/50 text-white/55 hover:text-white light:bg-slate-100 light:text-slate-500 light:hover:text-slate-900"
                      }`}
                    >
                      {mode === m && <motion.span layoutId="pg-mode" className="absolute inset-0 bg-cyan-400" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                      <span className="relative">{m === "encrypt" ? t.pg.enc : t.pg.dec}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* message */}
          <div className="relative mt-5">
            <label className={labelCls}>{t.pg.message}</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder={t.pg.messagePh}
              className={`${inputCls} resize-y leading-relaxed`}
              dir="auto"
            />
          </div>

          {/* key */}
          <div className="relative mt-5">{keyControls}</div>

          {/* actions */}
          <div className="relative mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
            <motion.button
              onClick={run}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              className="mono inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-cyan-300 to-cyan-400 px-6 py-3 text-[13.5px] font-bold uppercase tracking-[0.2em] text-black transition hover:brightness-110"
              style={{ boxShadow: "0 0 30px -8px rgba(34,211,238,0.85), inset 0 1px 0 rgba(255,255,255,0.35)" }}
            >
              {running ? <Sparkles size={15} className="animate-pulse" /> : <Play size={15} />} {runLabel}
            </motion.button>
            <motion.button
              onClick={clear}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="mono inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/40 px-6 py-3 light:border-slate-300 light:bg-white text-[12.5px] font-bold uppercase tracking-[0.18em] text-white/60 transition hover:border-white/35 hover:text-white light:text-slate-600 light:hover:border-slate-400 light:hover:text-slate-900"
            >
              <Eraser size={15} /> {t.pg.clear}
            </motion.button>
          </div>

          {/* result */}
          <div ref={resultRef} className="relative mt-7 rounded-2xl border border-dashed border-cyan-400/45 bg-cyan-400/[0.04] light:border-teal-600/45 light:bg-teal-50 p-4 sm:p-5">
            <div className={labelCls}>{t.pg.result}</div>
            <motion.div
              key={result.error ?? (result.out ? "filled" : "empty")}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={`mono min-h-[54px] w-full rounded-xl border border-white/8 bg-black px-4 py-3.5 text-[14px] leading-relaxed break-all light:border-slate-200 ${
                result.error ? "text-rose-300" : result.out ? "text-cyan-200" : "text-white/30"
              }`}
              style={result.out ? { boxShadow: "inset 0 0 30px -18px rgba(34,211,238,0.6)", textShadow: "0 0 14px rgba(34,211,238,0.35)" } : undefined}
              dir="auto"
            >
              {result.error ?? (result.out ? <ScrambleText text={result.out} /> : t.pg.resultPh)}
            </motion.div>
            <button
              onClick={copy}
              disabled={!result.out}
              className={`mono mt-3 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.16em] transition ${
                result.out
                  ? "cursor-pointer border-cyan-400/60 text-cyan-300 hover:bg-cyan-400/10 light:border-teal-600/50 light:text-teal-700 light:hover:bg-teal-600/10"
                  : "cursor-not-allowed border-white/10 text-white/25 light:border-slate-200 light:text-slate-400"
              }`}
            >
              <Copy size={13} /> {copied ? t.pg.copied : t.pg.copy}
            </button>
          </div>

          {/* algorithm info */}
          <div className="relative mt-7 rounded-2xl border border-cyan-400/25 bg-[#0a1018]/80 p-5 sm:p-6 light:border-teal-600/25 light:bg-slate-50">
            <div className="flex items-center gap-2 text-[15px] font-bold tracking-[0.14em] text-cyan-300 light:text-teal-700" style={{ fontFamily: "var(--font-display)" }}>
              <Info size={17} /> {t.pg.infoTitle}
            </div>
            <div className="mt-4 space-y-4 text-[14px] leading-[1.85]">
              <div>
                <div className="mono mb-1 text-[12px] font-bold uppercase tracking-[0.14em] text-cyan-300/90 light:text-teal-700">{t.pg.history}</div>
                <p className="text-white/70 light:text-slate-700">{c.history}</p>
              </div>
              <div>
                <div className="mono mb-1 text-[12px] font-bold uppercase tracking-[0.14em] text-emerald-300/90 light:text-emerald-700">{t.pg.pros}</div>
                <p className="text-white/70 light:text-slate-700">{c.strengths.join(" ")}</p>
              </div>
              <div>
                <div className="mono mb-1 text-[12px] font-bold uppercase tracking-[0.14em] text-rose-300/90 light:text-rose-700">{t.pg.cons}</div>
                <p className="text-white/70 light:text-slate-700">{c.weaknesses.join(" ")}</p>
              </div>
            </div>
            <button
              onClick={() => onDeep(id)}
              className="mono mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/50 px-4 py-2.5 light:border-teal-600/50 text-[11.5px] font-bold uppercase tracking-[0.16em] text-cyan-300 transition hover:bg-cyan-400/10 light:text-teal-700 light:hover:bg-teal-600/10"
            >
              <BookOpenText size={14} /> {t.pg.deep}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Egyptian-Arabic simple explanation (Arabic mode only) */}
      {lang === "ar" && (
        <div className="mt-8">
          <MasriCard id={id} accent={CYAN} />
        </div>
      )}
    </div>
  );
}
