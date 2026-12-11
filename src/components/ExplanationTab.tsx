import { motion } from "framer-motion";
import {
  BookOpen,
  ChevronRight,
  Landmark,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  Skull,
  Swords,
} from "lucide-react";
import type { AlgorithmMeta, Lang } from "../data/types";
import type { Dict } from "../i18n/ui";
import MasriCard from "./MasriCard";
import HistoryProsCons from "./HistoryProsCons";
import { Chip, FormulaBox, Reveal, SectionHead, StrengthMeter } from "./ui";
import { useAccent } from "../lib/accent";
import { localizeMeta } from "../lib/localize";

function Bidi({ text }: { text: string }) {
  const parts = text.split(/([A-Za-z0-9][A-Za-z0-9 \u00d7\u00f7+\-\u2212=\u2261\u00b7^\u207b\u00b9\u00b2()\[\],.*<>\u2192/]*[A-Za-z0-9)\]])/);
  return (<>{parts.map((x, i) => (i % 2 ? <bdi key={i} dir="ltr">{x}</bdi> : x))}</>);
}

export default function ExplanationTab({ meta, lang, t }: { meta: AlgorithmMeta; lang: Lang; t: Dict }) {
  const c = meta.content[lang];
  const accent = useAccent(meta.accent);
  return (
    <div className="space-y-9">
      {/* ---------- historical strip ---------- */}
      <Reveal>
        <div className="glass relative overflow-hidden rounded-2xl p-5 sm:p-6">
          <div className="pointer-events-none absolute -end-10 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl" style={{ background: accent }} />
          <div className="flex flex-wrap items-center gap-2.5">
            <Chip color={accent} filled>
              <Landmark size={11} /> {meta.era}
            </Chip>
            <Chip color={accent}>{c.name}</Chip>
            <span className="chip mono max-w-full !whitespace-normal">{t.categories[meta.category]}</span>
            <span className="chip mono max-w-full !whitespace-normal">{t.home.keyspace} · {localizeMeta(meta.keyspace, lang)}</span>
          </div>
          <p className="mt-4 max-w-4xl text-[14.5px] leading-[1.95] text-white/62">{c.history}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-[11px] uppercase tracking-[0.16em] text-white/35">{t.sections.meter}</span>
            <StrengthMeter value={meta.strength} accent={accent} />
            <span className="mono text-[11px] text-white/35">{meta.strength}/5</span>
          </div>
        </div>
      </Reveal>

      {lang === "ar" && <MasriCard id={meta.id} accent={accent} />}
      <HistoryProsCons meta={meta} lang={lang} />

      {/* ---------- what is it ---------- */}
      <Reveal delay={0.05}>
        <section>
          <SectionHead kicker="01" title={t.sections.what} accent={accent} icon={<BookOpen size={17} />} />
          <div className="grid gap-4 lg:grid-cols-2">
            {c.what.map((p, i) => (
              <div key={i} className="glass relative rounded-2xl p-5">
                <span className="mono absolute end-4 top-3 text-[42px] font-bold leading-none opacity-[0.07]" style={{ color: accent }}>
                  {i + 1}
                </span>
                <p className={`text-[15px] leading-[2] text-white/78 ${i === 0 ? "font-semibold text-white/90" : ""}`}><Bidi text={p} /></p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* ---------- how it works ---------- */}
      <Reveal delay={0.05}>
        <section>
          <SectionHead kicker="02" title={t.sections.how} accent={accent} icon={<ChevronRight size={17} />} />
          <ol className="dense-card relative rounded-2xl border border-white/10 p-5 sm:p-7">
            {c.how.map((s, i) => (
              <li key={i} className="relative flex gap-4 pb-7 last:pb-0">
                {i < c.how.length - 1 && <span className="absolute start-[17px] top-10 bottom-0 w-px" style={{ background: `linear-gradient(${accent}88, ${accent}11)` }} />}
                <span className="mono relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-bold" style={{ background: accent, color: "#04121a", boxShadow: `0 0 18px -4px ${accent}` }}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <h4 className="text-[16.5px] font-bold text-white">{s.title}</h4>
                  <p className="mt-1.5 text-[14.5px] leading-[1.95] text-white/85"><Bidi text={s.body} /></p>
                  {s.math && (
                    <pre dir="ltr" className="ltr mono mt-3 overflow-x-auto rounded-xl border px-4 py-3 text-[13px] leading-7 whitespace-pre" style={{ borderColor: `${accent}40`, background: "#070910", color: "#e6f6fb" }}>
                      {s.math}
                    </pre>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      {/* ---------- formula ---------- */}
      <Reveal delay={0.05}>
        <section>
          <SectionHead kicker="03" title={t.sections.formula} accent={accent} icon={<Sigma size={17} />} />
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <FormulaBox text={c.formula.display} caption={c.formula.caption} accent={accent} />
            </div>
            <div className="glass rounded-2xl p-4 lg:col-span-2">
              <div className="section-label mb-3">{t.sections.symbols}</div>
              <ul className="space-y-2">
                {c.formula.symbols.map((s) => (
                  <li key={s.sym} className="flex items-baseline gap-3 border-b border-white/5 pb-2 last:border-0">
                    <span dir="ltr" className="ltr mono shrink-0 rounded-md px-2 py-0.5 text-[12.5px] font-bold" style={{ background: `${accent}14`, color: accent }}>
                      {s.sym}
                    </span>
                    <span className="text-[12.5px] leading-relaxed text-white/60">{s.meaning}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ---------- worked example (textbook layout) ---------- */}
      <Reveal delay={0.05}>
        <section id="example" className="scroll-mt-28">
          <SectionHead kicker="04" title={t.sections.example} accent={accent} icon={<Scale size={17} />} />
          <div className="dense-card overflow-hidden rounded-2xl border border-white/10">
            <div className="border-b border-white/10 p-5 sm:p-6">
              <div className="section-label mb-3">{lang === "ar" ? "المعطيات" : "Given"}</div>
              <div className="space-y-2">
                <Row label={t.sections.examplePlain} value={c.example.plaintext} accent="#38BDF8" />
                <Row label={c.example.keyLabel} value={c.example.keyValue} accent={accent} />
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="section-label mb-4">{lang === "ar" ? "الحل" : "Solution"}</div>
              <ol className="space-y-6">
                {c.example.steps.map((st, i) => (
                  <li key={i} className="flex gap-3.5">
                    <span className="mono mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[12px] font-bold" style={{ background: `${accent}22`, color: accent, border: `1px solid ${accent}55` }}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-[15.5px] font-bold text-white">{st.title}</h4>
                      <p className="mt-1 text-[14px] leading-[1.95] text-white/85"><Bidi text={st.body} /></p>
                      {st.math && (
                        <pre dir="ltr" className="ltr mono mt-2.5 overflow-x-auto rounded-xl border px-4 py-3 text-[13px] leading-7 whitespace-pre" style={{ borderColor: `${accent}40`, background: "#070910", color: "#e6f6fb" }}>
                          {st.math}
                        </pre>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-white/10 p-5 sm:p-6" style={{ background: "rgba(56,224,176,0.07)" }}>
              <div className="section-label mb-3">{lang === "ar" ? "الناتج" : "Answer"}</div>
              <Row label={t.sections.exampleCipher} value={c.example.ciphertext} accent="#38E0B0" strong />
            </div>
          </div>
        </section>
      </Reveal>

      {/* ---------- security analysis ---------- */}
      <Reveal delay={0.05}>
        <section>
          <SectionHead kicker="05" title={t.sections.security} accent={accent} icon={<ShieldCheck size={17} />} />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="dense-card relative overflow-hidden rounded-2xl border border-[#38E0B0]/40 p-5" style={{ ["--tint" as string]: "#38E0B01a" }}>
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#38E0B0]/15 text-[#38E0B0]">
                  <ShieldCheck size={16} />
                </span>
                <h4 className="text-[15px] font-bold text-[#7ef0cd]">{t.sections.strengths}</h4>
              </div>
              <ul className="space-y-2.5">
                {c.strengths.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-2.5 text-[13.5px] leading-[1.85] text-white/70"
                  >
                    <span className="mono mt-[3px] text-[#38E0B0]">✓</span>
                    <span>{s}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="dense-card relative overflow-hidden rounded-2xl border border-[#FF5D73]/40 p-5" style={{ ["--tint" as string]: "#FF5D731a" }}>
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FF5D73]/15 text-[#FF5D73]">
                  <ShieldAlert size={16} />
                </span>
                <h4 className="text-[15px] font-bold text-[#ff97a7]">{t.sections.weaknesses}</h4>
              </div>
              <ul className="space-y-2.5">
                {c.weaknesses.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-2.5 text-[13.5px] leading-[1.85] text-white/70"
                  >
                    <span className="mono mt-[3px] text-[#FF5D73]">⚠</span>
                    <span>{s}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass mt-4 overflow-hidden rounded-2xl">
            <div className="flex items-center gap-2.5 border-b border-white/6 px-5 py-3.5">
              <Swords size={16} className="text-[#FF5D73]" />
              <h4 className="text-[15px] font-bold text-white/90">{t.sections.attacks}</h4>
            </div>
            <div className="divide-y divide-white/5">
              {c.attacks.map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-5"
                >
                  <span className="mono grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#FF5D73]/30 bg-[#FF5D73]/10 text-[11px] font-bold text-[#FF5D73]">
                    <Skull size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold text-white/90">{a.name}</div>
                    <p className="mt-1 text-[13px] leading-[1.85] text-white/55">{a.desc}</p>
                  </div>
                  <div className="shrink-0">
                    <div className="mono text-[9px] uppercase tracking-[0.18em] text-white/30">{t.sections.attackCost}</div>
                    <div className="mono text-[12px] font-bold" style={{ color: accent }}>{a.cost}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

    </div>
  );
}

function Row({ label, value, accent, strong }: { label: string; value: string; accent: string; strong?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-[110px] shrink-0 text-[11.5px] uppercase tracking-[0.1em] text-white/70">{label}</span>
      <span
        dir="ltr"
        className={`ltr mono flex-1 overflow-x-auto whitespace-nowrap rounded-lg border px-3 py-2 text-[14px] ${strong ? "font-bold" : ""}`}
        style={{ borderColor: `${accent}33`, background: `${accent}0d`, color: accent }}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}
