// Materialize binary assets that are stored in the repo as base64 text.
// The GitHub Pages workflow does this with shell steps; this script makes the
// same assets exist in any build (Vercel included), writing into dist/.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const dec = (p) => Buffer.from(readFileSync(p, "utf8").replace(/\s+/g, ""), "base64");
const write = (out, buf) => {
  mkdirSync(join(dist, out.split("/").slice(0, -1).join("/")), { recursive: true });
  writeFileSync(join(dist, out), buf);
};
const list = (dir) => (existsSync(dir) ? readdirSync(dir).sort() : []);
const concat = (files) => Buffer.concat(files.map(dec));

mkdirSync(dist, { recursive: true });

// background art
if (existsSync("bg-b64")) {
  for (const name of ["bg-dark-tall", "bg-dark-wide", "bg-light-tall", "bg-light-wide"]) {
    const f = join("bg-b64", name + ".txt");
    if (existsSync(f)) write(name + ".jpg", dec(f));
  }
  if (existsSync("bg-b64/dark.txt")) write("bg-dark.jpg", dec("bg-b64/dark.txt"));
  const lightParts = list("bg-b64").filter((n) => /^light-0\d+\.txt$/.test(n));
  if (lightParts.length) write("bg-light.jpg", concat(lightParts.map((n) => join("bg-b64", n))));
}

// icons
const icons = list("icons-b64");
if (icons.length) {
  mkdirSync(join(dist, "icons"), { recursive: true });
  for (const n of icons) writeFileSync(join(dist, "icons", n), dec(join("icons-b64", n)));
  const fav = join(dist, "icons", "favicon-48.png");
  if (existsSync(fav)) copyFileSync(fav, join(dist, "favicon.png"));
}

// intro video parts
const vids = list("video-b64");
if (vids.length) {
  const pick = (re) => vids.filter((n) => re.test(n)).map((n) => join("video-b64", n));
  const part = pick(/^part-.*\.txt$/);
  if (part.length) write("intro.mp4", concat(part));
  const phone = pick(/^phone-.*\.txt$/);
  if (phone.length) write("intro-phone.mp4", concat(phone));
  const desk = pick(/^desk-.*\.txt$/);
  if (desk.length) write("intro-desktop.mp4", concat(desk));
}

console.log("materialize: assets written into " + dist + " (bg, icons, video)");

// service worker: give every build its own cache name so a stale shell cannot
// survive a deploy, and let activate drop the previous cache.
if (existsSync(join(dist, "sw.js")) && existsSync(join(dist, "index.html"))) {
  const stamp = createHash("sha1").update(readFileSync(join(dist, "index.html"))).digest("hex").slice(0, 10);
  const swPath = join(dist, "sw.js");
  const src = readFileSync(swPath, "utf8");
  const next = src.replace(/const CACHE = "[^"]*";/, 'const CACHE = "shadow-' + stamp + '";');
  writeFileSync(swPath, next);
  console.log("service worker cache:", "shadow-" + stamp);
}
