/**
 * Cipher engine — real, working implementations of the ten studio algorithms
 * (Caesar, Rail Fence, Playfair, Vigenère, One-Time Pad, Hill, Jefferson Disk,
 * AES, RSA, SHA-2) with validation and per-step execution traces for the Lab.
 */
import { sha256Detailed, sha256 } from "./sha256";
import { sha512Detailed, sha512 } from "./sha512";
import { aesEcbDecrypt, aesEcbEncrypt, expandKey, type AesRoundState } from "./aes";
import { chunkBytes, generateRsaKey, rsaDecryptHex, rsaEncryptBytes, type RsaKey } from "./rsa";
import { bytesToHex, hexToBytes, randomHex, textToBytes } from "./bytes";

export type Mode = "encrypt" | "decrypt";
export type AlgorithmId =
  | "caesar"
  | "railfence"
  | "playfair"
  | "vigenere"
  | "otp"
  | "hill"
  | "jefferson"
  | "aes"
  | "rsa"
  | "sha2";

export type TraceStep = {
  idx: number;
  label: string;
  math: string;
  output: string;
  rule?: string;
  kind?: "ok" | "skip" | "pad" | "warn";
  row?: number;
  col?: number;
};

export type KeyState = {
  shift: number;
  keyword: string;
  rails: number;
  offset: number;
  size: 2 | 3;
  matrix: number[];
  /** One-Time Pad key, hex */
  otpKey: string;
  /** AES key, hex (16 / 24 / 32 bytes) */
  aesKey: string;
  aesSize: 128 | 192 | 256;
  /** RSA key pair, decimal BigInt strings */
  rsaN: string;
  rsaE: string;
  rsaD: string;
  rsaBits: 512 | 768 | 1024;
  shaVariant: "256" | "512";
};

export type CipherResult = {
  output: string;
  trace: TraceStep[];
  errorCode?: "matrix" | "emptyKey" | "keyword" | "oneway" | "badFormat" | "empty" | "keyLength" | "badHex" | "rsaKey";
  errorDetail?: string;
  extras?: Record<string, unknown>;
};

export const defaultKey: KeyState = {
  shift: 3,
  keyword: "SECURITY",
  rails: 3,
  offset: 0,
  size: 2,
  matrix: [3, 3, 2, 5],
  otpKey: "",
  aesKey: "000102030405060708090a0b0c0d0e0f",
  aesSize: 128,
  rsaN: "",
  rsaE: "",
  rsaD: "",
  rsaBits: 512,
  shaVariant: "256",
};

/* ------------------------------------------------------------------ */
/* math helpers                                                        */
/* ------------------------------------------------------------------ */
export const mod = (n: number, m: number) => ((n % m) + m) % m;

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

export function egcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0];
  const [g, x, y] = egcd(b, a % b);
  return [g, y, x - Math.floor(a / b) * y];
}

export function modInverse(a: number, m: number): number | null {
  const [g, x] = egcd(mod(a, m), m);
  if (g !== 1) return null;
  return mod(x, m);
}

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const charIndex = (c: string) => ALPHABET.indexOf(c.toUpperCase());
const toLetter = (i: number) => ALPHABET[mod(i, 26)];
export const isAlpha = (c: string) => /^[A-Za-z]$/.test(c);
export const isUpper = (c: string) => c >= "A" && c <= "Z";

const MAX_TRACE = 420;

export const newOtpKey = (bytes: number) => randomHex(Math.max(1, bytes));

/* ------------------------------------------------------------------ */
/* 1 · Caesar — shift substitution                                     */
/* ------------------------------------------------------------------ */
function shiftCipher(text: string, mode: Mode, shift: number, trace: TraceStep[]): string {
  const eff = mode === "decrypt" ? -shift : shift;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!isAlpha(ch)) {
      out += ch;
      if (trace.length < MAX_TRACE)
        trace.push({ idx: i, label: ch === " " ? "␣" : ch, math: "—", output: ch, rule: "nonAlpha", kind: "skip" });
      continue;
    }
    const x = charIndex(ch);
    const y = mod(x + eff, 26);
    const res = isUpper(ch) ? ALPHABET[y] : ALPHABET[y].toLowerCase();
    out += res;
    if (trace.length < MAX_TRACE)
      trace.push({
        idx: i,
        label: res,
        math: mode === "decrypt" ? `(${x} − ${shift}) mod 26 = ${y}` : `(${x} + ${shift}) mod 26 = ${y}`,
        output: res,
        rule: "shift",
        kind: "ok",
        row: x,
        col: y,
      });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 2 · Vigenère — polyalphabetic keyword substitution                  */
/* ------------------------------------------------------------------ */
export function cleanKeyword(k: string) {
  return k.toUpperCase().replace(/[^A-Z]/g, "");
}

function vigenereCipher(text: string, mode: Mode, keyword: string, trace: TraceStep[]): string {
  const kw = cleanKeyword(keyword);
  let out = "";
  let k = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!isAlpha(ch)) {
      out += ch;
      if (trace.length < MAX_TRACE)
        trace.push({ idx: i, label: ch === " " ? "␣" : ch, math: "—", output: ch, rule: "nonAlpha", kind: "skip" });
      continue;
    }
    const kc = kw[k % kw.length];
    const s = charIndex(kc);
    const x = charIndex(ch);
    const y = mode === "decrypt" ? mod(x - s, 26) : mod(x + s, 26);
    const res = isUpper(ch) ? ALPHABET[y] : ALPHABET[y].toLowerCase();
    out += res;
    if (trace.length < MAX_TRACE)
      trace.push({
        idx: i,
        label: res,
        math: mode === "decrypt" ? `(${x} − ${s}) mod 26 = ${y}   [K ${kc}]` : `(${x} + ${s}) mod 26 = ${y}   [K ${kc}]`,
        output: res,
        rule: "vigenere",
        kind: "ok",
        row: x,
        col: y,
      });
    k++;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 3 · Playfair — 5×5 digraph matrix                                   */
/* ------------------------------------------------------------------ */
export type PlayfairGrid = { cells: string[]; pos: Record<string, [number, number]> };

export function buildPlayfairGrid(keyword: string): PlayfairGrid {
  const kw = cleanKeyword(keyword).replace(/J/g, "I");
  const seq: string[] = [];
  for (const c of kw + ALPHABET.replace("J", "")) if (!seq.includes(c)) seq.push(c);
  const pos: Record<string, [number, number]> = {};
  seq.forEach((c, i) => (pos[c] = [Math.floor(i / 5), i % 5]));
  return { cells: seq, pos };
}

function preparePlayfair(text: string, mode: Mode): { chars: string[]; injected: number[] } {
  let clean = text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "").split("");
  const injected: number[] = [];
  if (mode === "encrypt") {
    const out: string[] = [];
    let i = 0;
    while (i < clean.length) {
      const a = clean[i];
      const b = clean[i + 1];
      out.push(a);
      if (b === undefined) {
        out.push(a === "X" ? "Q" : "X");
        injected.push(out.length - 1);
        i += 1;
      } else if (a === b) {
        out.push(a === "X" ? "Q" : "X");
        injected.push(out.length - 1);
        i += 1;
      } else {
        out.push(b);
        i += 2;
      }
    }
    clean = out;
  } else if (clean.length % 2 === 1) {
    clean.push("X");
    injected.push(clean.length - 1);
  }
  return { chars: clean, injected };
}

function playfairCipher(text: string, mode: Mode, trace: TraceStep[], grid: PlayfairGrid): string {
  const { chars, injected } = preparePlayfair(text, mode);
  const dir = mode === "decrypt" ? -1 : 1;
  let out = "";
  for (let p = 0; p < chars.length; p += 2) {
    const a = chars[p];
    const b = chars[p + 1];
    const [r1, c1] = grid.pos[a];
    const [r2, c2] = grid.pos[b];
    let ra = r1;
    let ca = c1;
    let rb = r2;
    let cb = c2;
    let rule: string;
    if (r1 === r2) {
      ca = mod(c1 + dir, 5);
      cb = mod(c2 + dir, 5);
      rule = "sameRow";
    } else if (c1 === c2) {
      ra = mod(r1 + dir, 5);
      rb = mod(r2 + dir, 5);
      rule = "sameCol";
    } else {
      ca = c2;
      cb = c1;
      rule = "rectangle";
    }
    const oa = grid.cells[ra * 5 + ca];
    const ob = grid.cells[rb * 5 + cb];
    out += oa + ob;
    if (trace.length < MAX_TRACE) {
      trace.push({
        idx: p,
        label: `${a}${b}`,
        math:
          rule === "sameRow"
            ? `row ${r1 + 1}: col ${c1 + 1} → ${ca + 1}, col ${c2 + 1} → ${cb + 1}`
            : rule === "sameCol"
              ? `col ${c1 + 1}: row ${r1 + 1} → ${ra + 1}, row ${r2 + 1} → ${rb + 1}`
              : `(${r1 + 1},${c1 + 1})×(${r2 + 1},${c2 + 1}) → corners swap`,
        output: `${oa}${ob}`,
        rule,
        kind: injected.includes(p) || injected.includes(p + 1) ? "pad" : "ok",
        row: r1,
        col: c1,
      });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 4 · Rail Fence — zig-zag transposition                              */
/* ------------------------------------------------------------------ */
export function railOf(i: number, rails: number, offset: number) {
  const cycle = 2 * (rails - 1);
  const p = mod(i + offset, cycle);
  return p < rails ? p : cycle - p;
}

function railEncrypt(text: string, rails: number, offset: number, trace: TraceStep[]) {
  const rows: string[][] = Array.from({ length: rails }, () => []);
  const path: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const r = railOf(i, rails, offset);
    rows[r].push(text[i]);
    path.push(r);
    if (trace.length < MAX_TRACE)
      trace.push({
        idx: i,
        label: text[i] === " " ? "␣" : text[i],
        math: `rail ${r + 1}`,
        output: text[i] === " " ? "␣" : text[i],
        rule: "rail",
        kind: "ok",
        row: r,
      });
  }
  const out = rows.map((r) => r.join("")).join("");
  return { out, path, rows };
}

function railDecrypt(ct: string, rails: number, offset: number, trace: TraceStep[]) {
  const n = ct.length;
  const lengths = new Array(rails).fill(0);
  const path: number[] = [];
  for (let i = 0; i < n; i++) {
    const r = railOf(i, rails, offset);
    path.push(r);
    lengths[r]++;
  }
  const rows: string[][] = [];
  let cursor = 0;
  for (let r = 0; r < rails; r++) {
    rows.push(ct.slice(cursor, cursor + lengths[r]).split(""));
    cursor += lengths[r];
  }
  const ptr = new Array(rails).fill(0);
  let out = "";
  for (let i = 0; i < n; i++) {
    const r = path[i];
    out += rows[r][ptr[r]++];
    if (trace.length < MAX_TRACE)
      trace.push({
        idx: i,
        label: out[out.length - 1] === " " ? "␣" : out[out.length - 1],
        math: `rail ${r + 1} → slot ${i + 1}`,
        output: out[out.length - 1],
        rule: "rail",
        kind: "ok",
        row: r,
      });
  }
  return { out, path, rows };
}

/* ------------------------------------------------------------------ */
/* 5 · Hill — matrix multiplication mod 26                             */
/* ------------------------------------------------------------------ */
export function matDet(M: number[][], n: number): number {
  if (n === 1) return M[0][0];
  if (n === 2) return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  let det = 0;
  for (let j = 0; j < n; j++) {
    const minor = M.slice(1).map((row) => row.filter((_, c) => c !== j));
    det += (j % 2 === 0 ? 1 : -1) * M[0][j] * matDet(minor, n - 1);
  }
  return det;
}

export function matInverseMod26(M: number[][], n: number): number[][] | null {
  const det = matDet(M, n);
  const detMod = mod(det, 26);
  if (detMod === 0 || gcd(detMod, 26) !== 1) return null;
  const detInv = modInverse(detMod, 26)!;
  const inv: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const minor = M.map((row) => row.filter((_, c) => c !== i)).filter((_, r) => r !== j);
      const cof = ((i + j) % 2 === 0 ? 1 : -1) * matDet(minor, n - 1);
      inv[i][j] = mod(cof * detInv, 26);
    }
  }
  return inv;
}

export function toMatrix(flat: number[], n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => mod(flat[i * n + j] ?? 0, 26)));
}

function hillCipher(text: string, mode: Mode, M: number[][], n: number, trace: TraceStep[]) {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, "").split("");
  while (clean.length % n !== 0) clean.push("X");
  const work = mode === "decrypt" ? matInverseMod26(M, n) : M;
  if (!work) return { out: "", invalid: true };
  let out = "";
  for (let s = 0; s < clean.length; s += n) {
    const block = clean.slice(s, s + n).map(charIndex);
    const res = work.map((row) => mod(row.reduce((acc, v, j) => acc + v * block[j], 0), 26));
    const letters = res.map(toLetter);
    out += letters.join("");
    if (trace.length < MAX_TRACE) {
      const math = work
        .map((row, i) => `${row.map((v, j) => `${v}·${block[j]}`).join(" + ")} = ${res[i]}`)
        .join("   |   ");
      trace.push({
        idx: s / n,
        label: block.map(toLetter).join(""),
        math: `${math}  (mod 26)`,
        output: letters.join(""),
        rule: "hill",
        kind: clean.slice(s, s + n).some((c, i) => c === "X" && s + i >= text.replace(/[^A-Za-z]/g, "").length) ? "pad" : "ok",
      });
    }
  }
  return { out, invalid: false, work };
}

/* ------------------------------------------------------------------ */
/* 6 · Jefferson disk / wheel cipher                                   */
/* ------------------------------------------------------------------ */
const JEFFERSON_DISK_COUNT = 20;
const JEFFERSON_OFFSET = 7;

function seededShuffle(seed: number): string[] {
  const arr = ALPHABET.split("");
  let s = (seed * 2654435761) >>> 0;
  const rnd = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const JEFFERSON_DISKS: string[] = Array.from({ length: JEFFERSON_DISK_COUNT }, (_, d) => seededShuffle(d + 11).join(""));

export function jeffersonOrder(keyword: string): number[] {
  const kw = cleanKeyword(keyword);
  return kw.split("").map((ch) => charIndex(ch) % JEFFERSON_DISK_COUNT);
}

function jeffersonCipher(text: string, mode: Mode, keyword: string, trace: TraceStep[]): string {
  const order = jeffersonOrder(keyword);
  let out = "";
  let ki = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!isAlpha(ch)) {
      out += ch;
      if (trace.length < MAX_TRACE)
        trace.push({ idx: i, label: ch === " " ? "␣" : ch, math: "—", output: ch, rule: "nonAlpha", kind: "skip" });
      continue;
    }
    const diskNo = order[ki % order.length];
    const disk = JEFFERSON_DISKS[diskNo];
    const pos = disk.indexOf(ch.toUpperCase());
    const resPos = mode === "decrypt" ? mod(pos - JEFFERSON_OFFSET, 26) : mod(pos + JEFFERSON_OFFSET, 26);
    const res = disk[resPos];
    out += isUpper(ch) ? res : res.toLowerCase();
    if (trace.length < MAX_TRACE)
      trace.push({
        idx: i,
        label: ch,
        math: `disk ${diskNo + 1}: pos ${pos} ${mode === "decrypt" ? "−" : "+"} ${JEFFERSON_OFFSET} = ${resPos}`,
        output: res,
        rule: "jefferson",
      });
    ki++;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 7 · One-Time Pad — key as long as the message, used once            */
/* ------------------------------------------------------------------ */
function otpRun(text: string, mode: Mode, keyHex: string, trace: TraceStep[]): CipherResult {
  const key = hexToBytes(keyHex);
  if (!key || key.length === 0) return { output: "", trace, errorCode: "emptyKey" };
  if (text.trim().length === 0) return { output: "", trace, errorCode: "empty" };

  let data: Uint8Array;
  if (mode === "encrypt") {
    data = textToBytes(text);
  } else {
    const parsed = hexToBytes(text);
    if (!parsed) return { output: "", trace, errorCode: "badFormat", errorDetail: "hex" };
    data = parsed;
  }
  if (key.length < data.length) return { output: "", trace, errorCode: "keyLength", errorDetail: `${key.length} / ${data.length}` };

  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ key[i];

  const shown = Math.min(data.length, 64);
  for (let i = 0; i < shown; i++) {
    const p = data[i];
    const k = key[i];
    const o = out[i];
    trace.push({
      idx: i,
      label: mode === "decrypt" ? String.fromCharCode(o) : String.fromCharCode(p),
      math: `${p.toString(2).padStart(8, "0")} ⊕ ${k.toString(2).padStart(8, "0")} = ${o.toString(2).padStart(8, "0")}`,
      output: o.toString(16).padStart(2, "0"),
      rule: "otp",
      kind: "ok",
    });
  }

  return {
    output: mode === "decrypt" ? new TextDecoder().decode(out) : bytesToHex(out),
    trace,
    extras: { keyHex, keyBytes: key.length, dataBytes: data.length, cipherHex: bytesToHex(out) },
  };
}

/* ------------------------------------------------------------------ */
/* 8 · AES — Rijndael 128/192/256 in ECB mode                          */
/* ------------------------------------------------------------------ */
export const AES_KEYS: Record<128 | 192 | 256, string> = {
  128: "000102030405060708090a0b0c0d0e0f",
  192: "000102030405060708090a0b0c0d0e0f1011121314151617",
  256: "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f",
};

export const AES_VECTOR = { plain: "00112233445566778899aabbccddeeff", cipher128: "69c4e0d86a7b0430d8cdb78070b4c55a" };

function aesRun(text: string, mode: Mode, keyHex: string, bits: 128 | 192 | 256, trace: TraceStep[]): CipherResult {
  const key = hexToBytes(keyHex);
  if (!key || key.length === 0) return { output: "", trace, errorCode: "emptyKey" };
  if (key.length !== bits / 8) return { output: "", trace, errorCode: "keyLength", errorDetail: `${key.length * 8} / ${bits}` };
  if (text.trim().length === 0) return { output: "", trace, errorCode: "empty" };

  const roundStates: AesRoundState[] = [];
  let out: number[] = [];
  let blocks = 1;

  if (mode === "encrypt") {
    const data = textToBytes(text);
    const r = aesEcbEncrypt(Array.from(key), Array.from(data), roundStates);
    out = r.out;
    blocks = r.blocks;
  } else {
    const data = hexToBytes(text);
    if (!data || data.length % 16 !== 0) return { output: "", trace, errorCode: "badFormat", errorDetail: "hex16" };
    const r = aesEcbDecrypt(Array.from(key), Array.from(data), roundStates);
    out = r.out;
    blocks = data.length / 16;
  }

  const nr = expandKey(Array.from(key)).length - 1;
  roundStates.forEach((rs) => {
    trace.push({
      idx: rs.round,
      label: `R${rs.round}`,
      math: rs.round === nr ? "SubBytes → ShiftRows → AddRoundKey" : "SubBytes → ShiftRows → MixColumns → AddRoundKey",
      output: bytesToHex(rs.state.slice(0, 8)),
      rule: "round",
      kind: "ok",
    });
  });

  return {
    output: mode === "decrypt" ? new TextDecoder().decode(new Uint8Array(out)) : bytesToHex(out),
    trace,
    extras: {
      rounds: roundStates,
      keyHex: bytesToHex(key),
      keyBits: bits,
      nr,
      blocks,
      cipherHex: bytesToHex(out),
    },
  };
}

/* ------------------------------------------------------------------ */
/* 9 · RSA — textbook RSA with a real generated key pair               */
/* ------------------------------------------------------------------ */
export type RsaKeyFields = Pick<KeyState, "rsaN" | "rsaE" | "rsaD" | "rsaBits">;

export function makeRsaKey(bits: 512 | 768 | 1024): RsaKeyFields {
  const k = generateRsaKey(bits);
  return { rsaN: k.n, rsaE: k.e, rsaD: k.d, rsaBits: bits };
}

function rsaRun(text: string, mode: Mode, key: KeyState, trace: TraceStep[]): CipherResult {
  if (!key.rsaN || !key.rsaE || !key.rsaD) return { output: "", trace, errorCode: "rsaKey" };
  if (text.trim().length === 0) return { output: "", trace, errorCode: "empty" };
  const k: RsaKey = { p: "", q: "", n: key.rsaN, e: key.rsaE, d: key.rsaD, bits: key.rsaBits };

  if (mode === "encrypt") {
    const data = textToBytes(text);
    const { hex, chunks } = rsaEncryptBytes(data, k);
    chunks.slice(0, 40).forEach((c, i) => {
      trace.push({
        idx: i,
        label: `m${i + 1}`,
        math: `c = m^e mod n = ${c.input.toString()} ^${k.e} mod n`,
        output: c.hex.slice(0, 24) + (c.hex.length > 24 ? "…" : ""),
        rule: "rsa",
        kind: "ok",
      });
    });
    return { output: hex, trace, extras: { chunks: chunks.length, chunkBytes: chunkBytes(k), keyBytes: Math.ceil(k.bits / 8) } };
  }

  const r = rsaDecryptHex(text, k);
  if (r.bad) return { output: "", trace, errorCode: "badFormat", errorDetail: `hex × ${Math.ceil(k.bits / 8) * 2}` };
  r.chunks.slice(0, 40).forEach((c, i) => {
    trace.push({
      idx: i,
      label: `c${i + 1}`,
      math: `m = c^d mod n = ${c.input.toString().slice(0, 18)}… ^d mod n`,
      output: c.output.toString().slice(0, 18),
      rule: "rsa",
      kind: "ok",
    });
  });
  return { output: r.text, trace, extras: { chunks: r.chunks.length } };
}

/* ------------------------------------------------------------------ */
/* 10 · SHA-2 family — SHA-256 and SHA-512                             */
/* ------------------------------------------------------------------ */
function countBits(a: string, b: string) {
  let diff = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      diff += x & 1;
      x >>= 1;
    }
  }
  return diff;
}

function sha2Run(text: string, variant: "256" | "512", mode: Mode, trace: TraceStep[]): CipherResult {
  if (mode === "decrypt") return { output: "", trace, errorCode: "oneway" };
  if (text.length === 0) return { output: "", trace, errorCode: "empty" };

  const mutated = text.slice(0, -1) + String.fromCharCode(text.charCodeAt(text.length - 1) + 1);

  if (variant === "512") {
    const d = sha512Detailed(text);
    d.rounds.forEach((r, i) => {
      if (i % 8 === 0 && trace.length < MAX_TRACE)
        trace.push({
          idx: r.i,
          label: `t=${r.i}`,
          math: `W=${r.W.toString(16).padStart(16, "0")}  T1=${r.T1.toString(16).padStart(16, "0")}`,
          output: r.T2.toString(16).padStart(16, "0").slice(0, 16),
          rule: "round",
          kind: "ok",
        });
    });
    return {
      output: d.hex,
      trace,
      extras: {
        variant,
        hex: d.hex,
        byteLength: d.byteLength,
        bitLength: d.bitLength,
        blockCount: d.blockCount,
        paddedHex: d.paddedHex,
        words: d.firstBlockWords,
        rounds: d.rounds.length,
        avalanche: { mutated, hash: sha512(mutated), diffBits: countBits(d.hex, sha512(mutated)), total: 512 },
      },
    };
  }

  const d = sha256Detailed(text);
  d.rounds.forEach((r, i) => {
    if (i % 4 === 0 && trace.length < MAX_TRACE)
      trace.push({
        idx: r.i,
        label: `t=${r.i}`,
        math: `W=${r.W.toString(16).padStart(8, "0")}  T1=${r.T1.toString(16).padStart(8, "0")}  T2=${r.T2.toString(16).padStart(8, "0")}`,
        output: r.state.map((x) => x.toString(16).padStart(8, "0")).slice(0, 4).join(" "),
        rule: "round",
        kind: "ok",
      });
  });

  return {
    output: d.hex,
    trace,
    extras: {
      variant,
      hex: d.hex,
      byteLength: d.byteLength,
      bitLength: String(d.bitLength),
      blockCount: d.blockCount,
      paddedHex: d.paddedHex,
      words: d.firstBlockWords.map((w) => w.toString(16).padStart(8, "0")),
      rounds: d.rounds.length,
      avalanche: { mutated, hash: sha256(mutated), diffBits: countBits(d.hex, sha256(mutated)), total: 256 },
    },
  };
}

export function sha2BruteForce(target: string, variant: "256" | "512", maxLen = 3) {
  const hash = variant === "512" ? sha512 : sha256;
  const charset = "abcdefghijklmnopqrstuvwxyz0123456789";
  const t = target.toLowerCase().trim();
  let tries = 0;
  const cand: string[] = [""];
  for (let len = 1; len <= maxLen; len++) {
    const next: string[] = [];
    for (const pre of cand) {
      for (const c of charset) {
        const s = pre + c;
        tries++;
        if (hash(s) === t) return { found: s, tries };
        next.push(s);
      }
    }
    cand.length = 0;
    cand.push(...next);
  }
  return { found: null, tries };
}

/* ------------------------------------------------------------------ */
/* dispatcher                                                          */
/* ------------------------------------------------------------------ */
export function runCipher(id: AlgorithmId, mode: Mode, text: string, key: KeyState): CipherResult {
  const trace: TraceStep[] = [];
  switch (id) {
    case "caesar": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      return { output: shiftCipher(text, mode, mod(key.shift, 26), trace), trace };
    }
    case "vigenere": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      if (cleanKeyword(key.keyword).length === 0) return { output: "", trace, errorCode: "keyword" };
      return { output: vigenereCipher(text, mode, key.keyword, trace), trace };
    }
    case "playfair": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      if (cleanKeyword(key.keyword).length === 0) return { output: "", trace, errorCode: "keyword" };
      const grid = buildPlayfairGrid(key.keyword);
      return { output: playfairCipher(text, mode, trace, grid), trace, extras: { grid } };
    }
    case "railfence": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      const rails = Math.max(2, Math.min(12, key.rails));
      const r = mode === "decrypt" ? railDecrypt(text, rails, key.offset, trace) : railEncrypt(text, rails, key.offset, trace);
      return { output: r.out, trace, extras: { path: r.path, rails, rows: r.rows } };
    }
    case "hill": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      const n = key.size;
      const M = toMatrix(key.matrix, n);
      const det = mod(matDet(M, n), 26);
      if (det === 0 || gcd(det, 26) !== 1) return { output: "", trace, errorCode: "matrix", errorDetail: String(det) };
      const r = hillCipher(text, mode, M, n, trace);
      return { output: r.out, trace, extras: { det, work: r.work, matrix: M } };
    }
    case "jefferson": {
      if (text.length === 0) return { output: "", trace, errorCode: "empty" };
      if (cleanKeyword(key.keyword).length === 0) return { output: "", trace, errorCode: "keyword" };
      const order = jeffersonOrder(key.keyword);
      return { output: jeffersonCipher(text, mode, key.keyword, trace), trace, extras: { disks: JEFFERSON_DISKS, order } };
    }
    case "otp":
      return otpRun(text, mode, key.otpKey, trace);
    case "aes":
      return aesRun(text, mode, key.aesKey, key.aesSize, trace);
    case "rsa":
      return rsaRun(text, mode, key, trace);
    case "sha2":
      return sha2Run(text, key.shaVariant, mode, trace);
  }
}
