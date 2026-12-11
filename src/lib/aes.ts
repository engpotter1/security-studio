/**
 * AES — pure TypeScript implementation of FIPS-197.
 * 128 / 192 / 256-bit keys, ECB block mode with PKCS#7 padding.
 * The S-box is derived from the GF(2^8) inverse + affine map instead of a
 * hand-copied table, so it can be verified against the standard.
 */

const rotl8 = (v: number, n: number) => ((v << n) | (v >> (8 - n))) & 0xff;

export function gfMul(a: number, b: number) {
  let p = 0;
  let x = a & 0xff;
  let y = b & 0xff;
  for (let i = 0; i < 8; i++) {
    if (y & 1) p ^= x;
    const hi = x & 0x80;
    x = (x << 1) & 0xff;
    if (hi) x ^= 0x1b;
    y >>= 1;
  }
  return p & 0xff;
}

const gfPow = (a: number, n: number) => {
  let r = 1;
  let base = a;
  let e = n;
  while (e > 0) {
    if (e & 1) r = gfMul(r, base);
    base = gfMul(base, base);
    e >>= 1;
  }
  return r;
};

export const SBOX = new Uint8Array(256);
export const INV_SBOX = new Uint8Array(256);
for (let x = 0; x < 256; x++) {
  const inv = x === 0 ? 0 : gfPow(x, 254);
  const s = (inv ^ rotl8(inv, 1) ^ rotl8(inv, 2) ^ rotl8(inv, 3) ^ rotl8(inv, 4) ^ 0x63) & 0xff;
  SBOX[x] = s;
  INV_SBOX[s] = x;
}

export const aesRounds = (keyBytes: number) => keyBytes / 4 + 6;

/** Round keys as byte arrays (16 bytes each), Nr + 1 of them. */
export function expandKey(key: number[]): number[][] {
  const Nk = key.length / 4;
  const Nr = Nk + 6;
  const w: number[][] = [];
  for (let i = 0; i < Nk; i++) w.push(key.slice(4 * i, 4 * i + 4));
  let rcon = 1;
  for (let i = Nk; i < 4 * (Nr + 1); i++) {
    let t = w[i - 1].slice();
    if (i % Nk === 0) {
      t = [t[1], t[2], t[3], t[0]].map((b) => SBOX[b]);
      t[0] ^= rcon;
      rcon = gfMul(rcon, 2);
    } else if (Nk > 6 && i % Nk === 4) {
      t = t.map((b) => SBOX[b]);
    }
    w.push(w[i - Nk].map((b, j) => b ^ t[j]));
  }
  const rk: number[][] = [];
  for (let r = 0; r <= Nr; r++) {
    const bytes: number[] = [];
    for (let c = 0; c < 4; c++) bytes.push(...w[4 * r + c]);
    rk.push(bytes);
  }
  return rk;
}

const addRoundKey = (s: number[], k: number[]) => {
  for (let i = 0; i < 16; i++) s[i] ^= k[i];
};

const subBytes = (s: number[], inv = false) => {
  const box = inv ? INV_SBOX : SBOX;
  for (let i = 0; i < 16; i++) s[i] = box[s[i]];
};

/** state index = 4·column + row */
const shiftRows = (s: number[], inv = false) => {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      const src = inv ? (c - r + 4) % 4 : (c + r) % 4;
      out[4 * c + r] = s[4 * src + r];
    }
  }
  for (let i = 0; i < 16; i++) s[i] = out[i];
};

const mixColumns = (s: number[], inv = false) => {
  for (let c = 0; c < 4; c++) {
    const a0 = s[4 * c];
    const a1 = s[4 * c + 1];
    const a2 = s[4 * c + 2];
    const a3 = s[4 * c + 3];
    if (!inv) {
      s[4 * c] = gfMul(a0, 2) ^ gfMul(a1, 3) ^ a2 ^ a3;
      s[4 * c + 1] = a0 ^ gfMul(a1, 2) ^ gfMul(a2, 3) ^ a3;
      s[4 * c + 2] = a0 ^ a1 ^ gfMul(a2, 2) ^ gfMul(a3, 3);
      s[4 * c + 3] = gfMul(a0, 3) ^ a1 ^ a2 ^ gfMul(a3, 2);
    } else {
      s[4 * c] = gfMul(a0, 14) ^ gfMul(a1, 11) ^ gfMul(a2, 13) ^ gfMul(a3, 9);
      s[4 * c + 1] = gfMul(a0, 9) ^ gfMul(a1, 14) ^ gfMul(a2, 11) ^ gfMul(a3, 13);
      s[4 * c + 2] = gfMul(a0, 13) ^ gfMul(a1, 9) ^ gfMul(a2, 14) ^ gfMul(a3, 11);
      s[4 * c + 3] = gfMul(a0, 11) ^ gfMul(a1, 13) ^ gfMul(a2, 9) ^ gfMul(a3, 14);
    }
  }
};

export type AesRoundState = { round: number; label: string; state: number[] };

export function encryptBlock(rk: number[][], block: number[], trace?: AesRoundState[]) {
  const s = block.slice();
  const Nr = rk.length - 1;
  addRoundKey(s, rk[0]);
  for (let r = 1; r <= Nr; r++) {
    subBytes(s);
    shiftRows(s);
    if (r !== Nr) mixColumns(s);
    addRoundKey(s, rk[r]);
    trace?.push({ round: r, label: r === Nr ? "final" : "round", state: s.slice() });
  }
  return s;
}

export function decryptBlock(rk: number[][], block: number[], trace?: AesRoundState[]) {
  const s = block.slice();
  const Nr = rk.length - 1;
  addRoundKey(s, rk[Nr]);
  for (let r = Nr - 1; r >= 0; r--) {
    shiftRows(s, true);
    subBytes(s, true);
    addRoundKey(s, rk[r]);
    if (r !== 0) mixColumns(s, true);
    trace?.push({ round: Nr - r, label: r === 0 ? "final" : "round", state: s.slice() });
  }
  return s;
}

export function pkcs7Pad(data: number[]) {
  const pad = 16 - (data.length % 16);
  const out = data.slice();
  for (let i = 0; i < pad; i++) out.push(pad);
  return out;
}

export function pkcs7Unpad(data: number[]): number[] | null {
  if (data.length === 0 || data.length % 16 !== 0) return null;
  const pad = data[data.length - 1];
  if (pad < 1 || pad > 16 || pad > data.length) return null;
  for (let i = data.length - pad; i < data.length; i++) if (data[i] !== pad) return null;
  return data.slice(0, data.length - pad);
}

export function aesEcbEncrypt(key: number[], data: number[], trace?: AesRoundState[]) {
  const rk = expandKey(key);
  const padded = pkcs7Pad(data);
  const out: number[] = [];
  for (let i = 0; i < padded.length; i += 16) {
    const blockTrace: AesRoundState[] = [];
    const c = encryptBlock(rk, padded.slice(i, i + 16), i === 0 ? blockTrace : undefined);
    out.push(...c);
    if (i === 0 && trace) trace.push(...blockTrace);
  }
  return { out, blocks: padded.length / 16 };
}

export function aesEcbDecrypt(key: number[], data: number[], trace?: AesRoundState[]) {
  if (data.length === 0 || data.length % 16 !== 0) return { out: [] as number[], bad: true };
  const rk = expandKey(key);
  const out: number[] = [];
  for (let i = 0; i < data.length; i += 16) {
    const blockTrace: AesRoundState[] = [];
    const p = decryptBlock(rk, data.slice(i, i + 16), i === 0 ? blockTrace : undefined);
    out.push(...p);
    if (i === 0 && trace) trace.push(...blockTrace);
  }
  const unpadded = pkcs7Unpad(out);
  return { out: unpadded ?? out, bad: unpadded === null };
}
