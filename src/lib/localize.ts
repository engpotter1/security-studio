import type { Lang } from "../data/types";

/** Values that live in the algorithm data are English; the Arabic UI shows Arabic equivalents. */
const AR_META: Record<string, string> = {
  "100 BC": "100 ق.م",
  Antiquity: "قديمًا",
  "25 keys": "25 مفتاح",
  "n − 2 rails": "n − 2 سكة",
  "≈ 25!": "≈ 25!",
  "2^(8n)": "2^(8n)",
  "36! orders": "36! ترتيب",
  "2^128 / 2^192 / 2^256": "2^128 / 2^192 / 2^256",
  "≈ 2^2048 (factoring)": "≈ 2^2048 (تحليل)",
  "no key": "بدون مفتاح",
};

export const localizeMeta = (value: string, lang: Lang) => (lang === "ar" ? AR_META[value] ?? value : value);
