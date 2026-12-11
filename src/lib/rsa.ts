/**
 * RSA — pure TypeScript with native BigInt.
 * Real key generation (Miller-Rabin primes), textbook RSA over UTF-8 chunks.
 */

const randBytes = (n: number) => {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
};

const toBig = (bytes: Uint8Array) => {
  let v = 0n;
  for (const b of bytes) v = (v << 8n) | BigInt(b);
  return v;
};

const randomBig = (bits: number) => {
  const bytes = Math.ceil(bits / 8);
  const b = randBytes(bytes);
  b[0] |= 0x80;
  let v = toBig(b);
  v |= 1n;
  return v >> BigInt(bytes * 8 - bits);
};

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

export function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function modInverseBig(a: bigint, m: bigint): bigint | null {
  let [oldR, r] = [((a % m) + m) % m, m];
  let [oldS, s] = [1n, 0n];
  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }
  if (oldR !== 1n) return null;
  return ((oldS % m) + m) % m;
}

const SMALL_PRIMES = [3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n];

export function isProbablePrime(n: bigint, rounds = 16): boolean {
  if (n < 2n) return false;
  for (const p of [2n, ...SMALL_PRIMES]) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let r = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    r++;
  }
  for (let i = 0; i < rounds; i++) {
    const a = 2n + (randomBig(Math.min(64, n.toString(2).length)) % (n - 3n));
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let j = 0; j < r - 1; j++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function randomPrime(bits: number): bigint {
  for (;;) {
    const candidate = randomBig(bits);
    if (candidate.toString(2).length !== bits) continue;
    if (isProbablePrime(candidate)) return candidate;
  }
}

export type RsaKey = { p: string; q: string; n: string; e: string; d: string; bits: number };

export function generateRsaKey(bits: 512 | 768 | 1024): RsaKey {
  const half = Math.floor(bits / 2);
  let p = randomPrime(half);
  let q = randomPrime(half);
  while (q === p) q = randomPrime(half);
  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  const e = 65537n;
  const d = modInverseBig(e, phi);
  if (!d) return generateRsaKey(bits);
  return { p: p.toString(), q: q.toString(), n: n.toString(), e: e.toString(), d: d.toString(), bits };
}

export const keyBytes = (key: RsaKey) => Math.ceil(key.bits / 8);
/** A chunk must stay strictly below n, so one byte of headroom is kept. */
export const chunkBytes = (key: RsaKey) => keyBytes(key) - 1;

const bytesOf = (m: bigint, len: number) => {
  const out = new Uint8Array(len);
  let v = m;
  for (let i = len - 1; i >= 0; i--) {
    out[i] = Number(v & 0xffn);
    v >>= 8n;
  }
  return out;
};

export function rsaEncryptBytes(data: Uint8Array, key: RsaKey) {
  const n = BigInt(key.n);
  const e = BigInt(key.e);
  const k = keyBytes(key);
  const size = chunkBytes(key);
  const chunks: { input: bigint; output: bigint; hex: string }[] = [];
  let hex = "";
  for (let i = 0; i < data.length; i += size) {
    const chunk = data.slice(i, i + size);
    const m = toBig(chunk);
    const c = modPow(m, e, n);
    const cBytes = bytesOf(c, k);
    chunks.push({ input: m, output: c, hex: Array.from(cBytes).map((b) => b.toString(16).padStart(2, "0")).join("") });
    hex += chunks[chunks.length - 1].hex;
  }
  return { hex, chunks };
}

const minimalBytes = (m: bigint) => {
  if (m === 0n) return [0];
  const out: number[] = [];
  let v = m;
  while (v > 0n) {
    out.unshift(Number(v & 0xffn));
    v >>= 8n;
  }
  return out;
};

export function rsaDecryptHex(hex: string, key: RsaKey) {
  const clean = hex.replace(/[^0-9a-fA-F]/g, "").toLowerCase();
  const n = BigInt(key.n);
  const d = BigInt(key.d);
  const k = keyBytes(key);
  if (clean.length === 0 || clean.length % (2 * k) !== 0) return { text: "", bytes: new Uint8Array(), chunks: [], bad: true };
  const bytes: number[] = [];
  const chunks: { input: bigint; output: bigint }[] = [];
  for (let i = 0; i < clean.length; i += 2 * k) {
    const c = BigInt("0x" + clean.slice(i, i + 2 * k));
    const m = modPow(c, d, n);
    chunks.push({ input: c, output: m });
    for (const b of minimalBytes(m)) bytes.push(b);
  }
  return { text: new TextDecoder().decode(new Uint8Array(bytes)).replace(/\u0000+$/g, ""), bytes: new Uint8Array(bytes), chunks, bad: false };
}

/** The classic textbook vector: p = 61, q = 53, e = 17, m = 65 → 2790. */
export const TEXTBOOK_KEY: RsaKey = { p: "61", q: "53", n: "3233", e: "17", d: "2753", bits: 12 };
