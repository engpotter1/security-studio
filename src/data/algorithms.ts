import type { AlgorithmId } from "../lib/ciphers";
import type { AlgorithmMeta, AlgoContent, Localized } from "./types";
import { contentA } from "./content-a";
import { contentB } from "./content-b";
import { contentC } from "./content-c";

const raw = { ...contentA, ...contentB, ...contentC } as Record<AlgorithmId, Localized<AlgoContent>>;

/** Cipher names always stay in English, even when the interface is Arabic. */
const content = Object.fromEntries(
  (Object.keys(raw) as AlgorithmId[]).map((id) => [id, { ...raw[id], ar: { ...raw[id].ar, name: raw[id].en.name } }])
) as Record<AlgorithmId, Localized<AlgoContent>>;

type Meta = Omit<AlgorithmMeta, "content">;

const meta: Meta[] = [
  { id: "caesar", n: 1, category: "mono", accent: "#22D3EE", glyph: "+k", keyKind: "shift", strength: 1, era: "100 BC", keyspace: "25 keys" },
  { id: "railfence", n: 2, category: "transposition", accent: "#0EA5E9", glyph: "∿", keyKind: "rails", strength: 1, era: "Antiquity", keyspace: "n − 2 rails" },
  { id: "playfair", n: 3, category: "digraph", accent: "#5EEAD4", glyph: "5×5", keyKind: "keyword", strength: 3, era: "1854", keyspace: "≈ 25!" },
  { id: "vigenere", n: 4, category: "poly", accent: "#2DD4BF", glyph: "Kⁿ", keyKind: "keyword", strength: 2, era: "1553", keyspace: "26ⁿ" },
  { id: "otp", n: 5, category: "modern", accent: "#67E8F9", glyph: "⊕", keyKind: "otp", strength: 5, era: "1918", keyspace: "2^(8n)" },
  { id: "hill", n: 6, category: "math", accent: "#7DD3FC", glyph: "Mₙ", keyKind: "matrix", strength: 2, era: "1929", keyspace: "|GL(n, ℤ₂₆)|" },
  { id: "jefferson", n: 7, category: "poly", accent: "#0A93B0", glyph: "36!", keyKind: "keyword", strength: 3, era: "1795", keyspace: "36! orders" },
  { id: "aes", n: 8, category: "modern", accent: "#38BDF8", glyph: "AES", keyKind: "aes", strength: 5, era: "2001", keyspace: "2^128 / 2^192 / 2^256" },
  { id: "rsa", n: 9, category: "modern", accent: "#14B8A6", glyph: "e·d", keyKind: "rsa", strength: 4, era: "1977", keyspace: "≈ 2^2048 (factoring)" },
  { id: "sha2", n: 10, category: "modern", accent: "#34D399", glyph: "SHA-2", keyKind: "hash", strength: 5, era: "2001", keyspace: "no key" },
];

export const ALGORITHMS: AlgorithmMeta[] = meta.map((m) => ({ ...m, content: content[m.id] }));

export const byId = (id: AlgorithmId): AlgorithmMeta => ALGORITHMS.find((a) => a.id === id) ?? ALGORITHMS[0];

export const CATEGORY_ORDER = ["mono", "poly", "digraph", "transposition", "math", "modern"] as const;

/** Default working text per algorithm, used to prefill the lab. */
export const DEFAULT_TEXT: Record<AlgorithmId, string> = {
  caesar: "MEET ME AT THE SENATE",
  railfence: "WE ARE DISCOVERED FLEE AT ONCE",
  playfair: "HIDE THE GOLD",
  vigenere: "ATTACK AT DAWN",
  otp: "ATTACK AT DAWN",
  hill: "HILL CIPHER BLOCKS",
  jefferson: "RETREAT AT SUNSET",
  aes: "MEET ME AT DAWN",
  rsa: "ATTACK AT DAWN",
  sha2: "The quick brown fox jumps over the lazy dog",
};
