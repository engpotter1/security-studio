/**
 * SHA-512 — pure TypeScript implementation of FIPS 180-4 (SHA-2, 64-bit words).
 * The 80 round constants and the 8 initial hash values are derived from the
 * fractional parts of the cube roots / square roots of the first primes,
 * exactly as the standard defines them, so there is no hand-copied table.
 */

const M64 = (1n << 64n) - 1n;

const rotr = (x: bigint, n: bigint) => ((x >> n) | (x << (64n - n))) & M64;

function firstPrimes(count: number): number[] {
  const out: number[] = [];
  for (let n = 2; out.length < count; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) out.push(n);
  }
  return out;
}

function isqrtBig(n: bigint): bigint {
  if (n < 2n) return n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}

function icbrtBig(n: bigint): bigint {
  if (n < 2n) return n;
  const bits = n.toString(2).length;
  let x = 1n << BigInt(Math.ceil(bits / 3) + 1);
  for (;;) {
    const y = (2n * x + n / (x * x)) / 3n;
    if (y >= x) break;
    x = y;
  }
  while (x * x * x > n) x -= 1n;
  while ((x + 1n) * (x + 1n) * (x + 1n) <= n) x += 1n;
  return x;
}

const PRIMES = firstPrimes(80);

/** Kₜ = first 64 bits of the fractional part of the cube root of the t-th prime. */
export const K512: bigint[] = PRIMES.map((p) => icbrtBig(BigInt(p) << 192n) & M64);

/** H₀…H₇ = first 64 bits of the fractional part of the square root of the first 8 primes. */
export const IV512: bigint[] = firstPrimes(8).map((p) => isqrtBig(BigInt(p) << 128n) & M64);

export type Sha512Round = { i: number; W: bigint; T1: bigint; T2: bigint };

export type Sha512Details = {
  hex: string;
  byteLength: number;
  bitLength: string;
  blockCount: number;
  paddedHex: string;
  firstBlockWords: string[];
  rounds: Sha512Round[];
};

export function sha512Bytes(data: Uint8Array, withDetails = false): Sha512Details {
  const bitLen = BigInt(data.length) * 8n;
  const paddedLen = Math.ceil((data.length + 17) / 128) * 128;
  const padded = new Uint8Array(paddedLen);
  padded.set(data);
  padded[data.length] = 0x80;
  for (let i = 0; i < 16; i++) padded[paddedLen - 1 - i] = Number((bitLen >> BigInt(8 * i)) & 0xffn);

  const H = IV512.slice();
  const w = new Array<bigint>(80).fill(0n);
  const blockCount = paddedLen / 128;
  const rounds: Sha512Round[] = [];
  let firstBlockWords: string[] = [];

  for (let b = 0; b < blockCount; b++) {
    const off = b * 128;
    for (let t = 0; t < 16; t++) {
      let v = 0n;
      for (let i = 0; i < 8; i++) v = (v << 8n) | BigInt(padded[off + t * 8 + i]);
      w[t] = v;
    }
    if (b === 0) firstBlockWords = w.slice(0, 16).map((x) => x.toString(16).padStart(16, "0"));

    for (let t = 16; t < 80; t++) {
      const s0 = rotr(w[t - 15], 1n) ^ rotr(w[t - 15], 8n) ^ (w[t - 15] >> 7n);
      const s1 = rotr(w[t - 2], 19n) ^ rotr(w[t - 2], 61n) ^ (w[t - 2] >> 6n);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) & M64;
    }

    let [a, bb, c, d, e, f, g, h] = H;

    for (let t = 0; t < 80; t++) {
      const S1 = rotr(e, 14n) ^ rotr(e, 18n) ^ rotr(e, 41n);
      const ch = (e & f) ^ (~e & M64 & g);
      const T1 = (h + S1 + ch + K512[t] + w[t]) & M64;
      const S0 = rotr(a, 28n) ^ rotr(a, 34n) ^ rotr(a, 39n);
      const maj = (a & bb) ^ (a & c) ^ (bb & c);
      const T2 = (S0 + maj) & M64;

      h = g;
      g = f;
      f = e;
      e = (d + T1) & M64;
      d = c;
      c = bb;
      bb = a;
      a = (T1 + T2) & M64;

      if (b === 0 && withDetails) rounds.push({ i: t, W: w[t], T1, T2 });
    }

    H[0] = (H[0] + a) & M64;
    H[1] = (H[1] + bb) & M64;
    H[2] = (H[2] + c) & M64;
    H[3] = (H[3] + d) & M64;
    H[4] = (H[4] + e) & M64;
    H[5] = (H[5] + f) & M64;
    H[6] = (H[6] + g) & M64;
    H[7] = (H[7] + h) & M64;
  }

  let hex = "";
  for (let i = 0; i < 8; i++) hex += H[i].toString(16).padStart(16, "0");

  let paddedHex = "";
  const limit = Math.min(padded.length, 384);
  for (let i = 0; i < limit; i++) paddedHex += padded[i].toString(16).padStart(2, "0");
  if (padded.length > limit) paddedHex += "…";

  return {
    hex,
    byteLength: data.length,
    bitLength: bitLen.toString(),
    blockCount,
    paddedHex,
    firstBlockWords,
    rounds,
  };
}

export function sha512(message: string): string {
  return sha512Bytes(new TextEncoder().encode(message)).hex;
}

export function sha512Detailed(message: string): Sha512Details {
  return sha512Bytes(new TextEncoder().encode(message), true);
}
