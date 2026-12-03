import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpenText, Copy, Eraser, Info, Play } from "lucide-react";
import type { Dict } from "../i18n/ui";
import type { Lang } from "../data/types";
import { ALGORITHMS, DEFAULT_TEXT, byId } from "../data/algorithms";
import { defaultKey, runCipher, type AlgorithmId, type KeyState, type Mode } from "../lib/ciphers";
import MasriCard from "./MasriCard";

const CYAN = "#22d3ee";
const HILL3 = [6, 24, 1, 13, 16, 10, 20, 17, 15];

export default function Playground({ t, lang, onDeep }: { t: Dict; lang: Lang; onDeep: (id: AlgorithmId) => void }) {
  const [id, setId] = useState<AlgorithmId>("caesar");
  const [mode, setMode] = useState<Mode>("encrypt");
  const [text, setText] = useState<string>(DEFAULT_TEXT.caesar);
  const [keyState, setKeyState] = useState<KeyState>({ ...defaultKey });
  const [result, setResult] = useState<{ out: string; error: string | null }>({ out: "", error: null });
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const meta = byId(id);
  const c = meta.content[lang];
  const isHash = meta.keyKind === "hash";

  const pickAlgo = (nid: AlgorithmId) => {
    setId(nid);
    setMode("encrypt");
    setText(DEFAULT_TEXT[nid]);
    setKeyState({ ...defaultKey });
    setResult({ out: "", error: null });
    setCopied(false);
  };

  const patchKey = (p: Partial<KeyState>) => setKeyState((k) => ({ ...k, ...p }));

  const run = () => {
    const r = runCipher(id, mode, text, keyState);
    if (r.errorCode) {
      setResult({ out: "", error: t.errors[r.errorCode] ?? r.errorDetail ?? r.errorCode });
    } else {
      setResult({ out: r.output, error: null });
    }
    setCopied(false);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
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
    "mono w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-[14px] text-cyan-100 outline-none transition-colors placeholder:text-white/25 focus:border-cyan-400/70 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)] light:border-slate-300 light:bg-white light:text-slate-900 light:placeholder:text-slate-400 light:focus:border-teal-600/60";
  const labelCls = "mono mb-1.5 block text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300/80 light:text-teal-700";

  const keyControls = useMemo(() => {
    switch (meta.keyKind) {
      case "shift":
        return (
          <div>
            <label className={labelCls}>{t.pg.keyShift}</label>
            <input type="number" min={0} max={25} value={keyState.shift} onChange={(e) => patchKey({ shift: Number(e.target.value) })} className={inputCls} dir="ltr" />
          </div>
        );
      case "keyword":
      case "columnKey":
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
      case "affine":
        return (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{t.pg.keyA}</label>
              <input type="number" value={keyState.a} onChange={(e) => patchKey({ a: Number(e.target.value) })} className={inputCls} dir="ltr" />
            </div>
            <div>
              <label className={labelCls}>{t.pg.keyB}</label>
              <input type="number" value={keyState.b} onChange={(e) => patchKey({ b: Number(e.target.value) })} className={inputCls} dir="ltr" />
            </div>
            <p className="mono col-span-2 text-[10.5px] text-white/35 light:text-slate-500" dir="ltr">{t.pg.validA}</p>
          </div>
        );
      case "matrix": {
        const n = keyState.size;
        const vals = n === 3 ? (keyState.matrix.length === 9 ? keyState.matrix : HILL3) : keyState.matrix.slice(0, 4);
        return (
          <div>
            <div className="mb-2 flex items-center gap-3">
              <label className={labelCls} style={{ margin: 0 }}>{t.pg.matrixSize}</label>
              <select
                value={n}
                onChange={(e) => {
                  const s = Number(e.target.value) as 2 | 3;
                  patchKey({ size: s, matrix: s === 3 ? [...HILL3] : [3, 3, 2, 5] });
                }}
                className={inputCls}
                style={{ width: "auto" }}
                dir="ltr"
              >
                <option value={2}>2 × 2</option>
                <option value={3}>3 × 3</option>
              </select>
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
      case "xor":
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>{t.pg.keyXor}</label>
              <input value={keyState.xorKey} onChange={(e) => patchKey({ xorKey: e.target.value })} className={inputCls} dir="ltr" placeholder="KEY" />
            </div>
            <div>
              <label className={labelCls}>{t.pg.keyXorFmt}</label>
              <select value={keyState.xorOut} onChange={(e) => patchKey({ xorOut: e.target.value as KeyState["xorOut"] })} className={inputCls} dir="ltr">
                <option value="hex">hex</option>
                <option value="base64">base64</option>
                <option value="bin">binary</option>
              </select>
            </div>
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
        className="text-center text-[22px] font-bold tracking-[0.18em] text-cyan-300 light:text-teal-700 sm:text-[28px]"
        style={{ fontFamily: "var(--font-display)", textShadow: "0 0 24px rgba(34,211,238,0.4)" }}
      >
        {t.pg.title}
      </motion.h2>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08 }}
        className="mt-8 rounded-3xl border border-cyan-400/20 bg-[#0a0e15]/90 p-5 sm:p-8 light:border-teal-600/20 light:bg-white light:shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)]"
        style={{ boxShadow: "0 24px 70px -40px rgba(0,0,0,1), inset 0 0 60px -50px rgba(34,211,238,0.4)" }}
      >
        {/* algorithm + operation */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t.pg.selectAlgo}</label>
            <select value={id} onChange={(e) => pickAlgo(e.target.value as AlgorithmId)} className={inputCls} dir="ltr">
              {ALGORITHMS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.n}. {a.content.en.name}
                </option>
              ))}
            </select>
          </div>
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
                    className={`mono flex-1 cursor-pointer px-3 py-2.5 text-[12.5px] font-bold uppercase tracking-[0.14em] transition-colors ${
                      mode === m ? "bg-cyan-400 text-black" : "bg-black/50 text-white/55 hover:text-white light:bg-slate-100 light:text-slate-500 light:hover:text-slate-900"
                    }`}
                  >
                    {m === "encrypt" ? t.pg.enc : t.pg.dec}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* message */}
        <div className="mt-5">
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
        <div className="mt-5">{keyControls}</div>

        {/* actions */}
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <motion.button
            onClick={run}
            whileTap={{ scale: 0.98 }}
            className="mono inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3 text-[13.5px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-cyan-300"
            style={{ boxShadow: "0 0 26px -8px rgba(34,211,238,0.8)" }}
          >
            <Play size={15} /> {runLabel}
          </motion.button>
          <button
            onClick={clear}
            className="mono inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/40 px-6 py-3 light:border-slate-300 light:bg-white text-[12.5px] font-bold uppercase tracking-[0.18em] text-white/60 transition hover:border-white/35 hover:text-white light:text-slate-600 light:hover:border-slate-400 light:hover:text-slate-900"
          >
            <Eraser size={15} /> {t.pg.clear}
          </button>
        </div>

        {/* result */}
        <div ref={resultRef} className="mt-7 rounded-2xl border border-dashed border-cyan-400/45 bg-cyan-400/[0.04] light:border-teal-600/45 light:bg-teal-50 p-4 sm:p-5">
          <div className={labelCls}>{t.pg.result}</div>
          <motion.div
            key={result.error ?? result.out ?? "empty"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className={`mono min-h-[54px] w-full rounded-xl bg-black px-4 py-3.5 text-[14px] leading-relaxed break-all ${
              result.error ? "text-rose-300" : result.out ? "text-cyan-200" : "text-white/30"
            }`}
            dir="auto"
          >
            {result.error ?? (result.out || t.pg.resultPh)}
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
        <div className="mt-7 rounded-2xl border border-cyan-400/25 bg-[#0a1018]/80 p-5 sm:p-6 light:border-teal-600/25 light:bg-slate-50">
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
      </motion.div>

      {/* Egyptian-Arabic simple explanation */}
      <div className="mt-8">
        <MasriCard id={id} accent={CYAN} />
      </div>
    </div>
  );
}
