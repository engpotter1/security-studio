/** Byte / hex / text helpers shared by the modern ciphers. */

export function bytesToHex(b: ArrayLike<number>) {
  return Array.from(b)
    .map((x) => (x & 0xff).toString(16).padStart(2, "0"))
    .join("");
}

export function bytesToHexSpaced(b: ArrayLike<number>) {
  return Array.from(b)
    .map((x) => (x & 0xff).toString(16).padStart(2, "0"))
    .join(" ");
}

export function hexToBytes(s: string): Uint8Array | null {
  const clean = s.replace(/[^0-9a-fA-F]/g, "");
  if (clean.length === 0 || clean.length % 2 !== 0) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}

export function bytesToBin(b: ArrayLike<number>) {
  return Array.from(b)
    .map((x) => (x & 0xff).toString(2).padStart(8, "0"))
    .join(" ");
}

export function textToBytes(s: string) {
  return new TextEncoder().encode(s);
}

export function bytesToText(b: ArrayLike<number>) {
  return new TextDecoder().decode(new Uint8Array(Array.from(b)));
}

export function randomHex(bytes: number) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}
