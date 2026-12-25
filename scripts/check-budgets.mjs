import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve("dist");
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
const all = files(root);
const js = all.filter((path) => path.endsWith(".js"));
const gzip = (path) => gzipSync(readFileSync(path)).length;
const sum = (paths, size) =>
  paths.reduce((total, path) => total + size(path), 0);
const bytes = (path) => statSync(path).size;
const html = readFileSync(join(root, "index.html"), "utf8");
const initial = new Set();
function addInitial(path) {
  path = resolve(path);
  if (!path.startsWith(root + "/") || !js.includes(path))
    throw new Error(`Missing local initial script: ${path}`);
  if (initial.has(path)) return;
  initial.add(path);
  const source = readFileSync(path, "utf8");
  for (const match of source.matchAll(
    /(?:\bimport\s*(?:[^'";]*?\sfrom\s*)?|\bexport\s+[^'";]*?\sfrom\s*)["']([^"']+)["']/g,
  )) {
    if (match[1].startsWith(".")) addInitial(resolve(dirname(path), match[1]));
  }
}
for (const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  if (
    !/^<script\b/i.test(tag[0]) &&
    !/\brel\s*=\s*["']modulepreload["']/i.test(tag[0])
  )
    continue;
  const url = tag[0].match(/\b(?:src|href)\s*=\s*["']([^"']+)["']/i)?.[1];
  if (url && !/^(?:https?:)?\/\//i.test(url))
    addInitial(resolve(root, url.replace(/^\//, "").split(/[?#]/)[0]));
}
if (!initial.size)
  throw new Error("No initial scripts found in dist/index.html");
const lazy = js.filter((path) => !initial.has(path));
const initialGzip = sum([...initial], gzip);
const glbs = all.filter((path) => path.endsWith(".glb"));
const wheel = join(root, "steering.glb");
const wheelBytes = bytes(wheel);
const glbBytes = sum(glbs.filter(path => path !== wheel), bytes);
const poster = join(root, "frame.webp");
const posterBytes = bytes(poster);
const decoder = resolve(
  "node_modules/three/examples/jsm/libs/meshopt_decoder.module.js",
);
console.log(`Initial JS: ${initialGzip} gzip bytes (limit 100000)`);
console.log(
  `Lazy JS: ${sum(lazy, gzip)} gzip bytes; total JS: ${sum(js, gzip)} gzip bytes`,
);
console.log(
  `Meshopt decoder source: ${bytes(decoder)} bytes, ${gzip(decoder)} gzip bytes (included in bundled JS; not an additional transfer)`,
);
console.log(
  `Steering wheel: ${wheelBytes} bytes (limit <1500000); car GLBs: ${glbBytes} bytes (limit <2000000); shared poster: ${posterBytes} bytes (target 180000)`,
);
const markers = [
  "Spoor",
  "p5.min.js",
  "Local fixture ",
  "Synthetic project for local interaction testing.",
  "A placeholder problem for testing.",
  "This fixture is not a real project.",
  "https://example.com/fixture",
];
const leaks = [];
for (const path of all.filter((path) =>
  /\.(?:html?|js|css|json|map|xml|txt)$/i.test(path),
)) {
  const content = readFileSync(path, "utf8");
  for (const marker of markers)
    if (content.includes(marker)) leaks.push(`${path}: ${marker}`);
}
console.log(`Private fixture markers: ${leaks.length} found`);
if (leaks.length) console.error(leaks.join("\n"));
if (
  initialGzip > 100_000 ||
  wheelBytes >= 1_500_000 ||
  glbBytes >= 2_000_000 ||
  posterBytes > 180_000 ||
  leaks.length ||
  !["desktop", "phone"].every((tier) =>
    glbs.includes(join(root, "car-" + tier + ".glb")),
  )
)
  process.exitCode = 1;
