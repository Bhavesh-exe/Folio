// Structural checks on emitted HTML. Browser focus and layout need Playwright.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import config from "../vite.config.ts";

const template = readFileSync("index.html", "utf8");
for (const count of [null, 0, 1, 3, 6]) {
  const html =
    count !== null
      ? config.plugins[0].transformIndexHtml.handler(template, {
          server: {},
          originalUrl: "/?fixtures=" + count,
        })
      : readFileSync("dist/index.html", "utf8");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, "Duplicate ID");
  for (const [, id] of html.matchAll(/(?:href="#|aria-labelledby=")([^"]+)"/g))
    assert(ids.includes(id), id);
  const target = count !== 0 ? "work" : "about";
  assert.match(html, new RegExp('<a class="skip" href="#' + target + '">'));
  assert.match(html, new RegExp('<section id="' + target + '" tabindex="-1"'));
  assert.match(
    html,
    /class="model-credit".*Abu Saif.*creativecommons.org\/licenses\/by\/4.0/,
  );
  assert.match(html, /<h1><span>Bhavesh Soni<\/span><svg/);
  assert.match(html, /Box, box. I've got an idea/);
  assert.match(html, /Got a seat open for an AI intern/);
  if (count === null) {
    const plans = [
      ...html.matchAll(
        /<article id="([^"]+)" data-status="planned">([\s\S]*?)<\/article>/g,
      ),
    ];
    assert.deepEqual(
      plans.map((m) => m[1]),
      ["sessionshift", "recut", "aftermath"],
    );
    for (const [, slug, body] of plans) {
      assert.match(body, /class="status">Planned/);
      assert.match(body, /Planned stack/);
      assert.match(body, /<details[\s\S]*?<summary>/);
      assert.doesNotMatch(body, /<a\b|<button|class="case-study"/, slug);
    }
    assert.doesNotMatch(html, /name="depth"/);
  }
  assert.match(
    html,
    /<header>[\s\S]*?href="https:\/\/github.com\/Bhavesh-exe"[\s\S]*?<\/header>/,
  );
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels.filter((n) => n === 1).length, 1);
  assert(levels.every((n, i) => n <= (levels[i - 1] ?? 0) + 1));
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g))
    assert.match(tag, /alt="[^"]+"/);
  for (const [svg] of html.matchAll(/<svg\b[^>]*role="img"[^>]*>/g)) assert.match(svg, /aria-label="[^"]+"/);
  assert.match(html, /class="garage-visual" aria-hidden="true"/);
  assert.equal((html.match(/<article /g) ?? []).length, count ?? 3);
  console.log(
    count ?? "3 planned",
    "projects: anchors, headings, skip destination and labels passed",
  );
}
function luminance(hex) {
  const values = hex
    .match(/../g)
    .map((pair) => parseInt(pair, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}
for (const [fg, bg, min] of [
  ["1e2226", "fafaf7", 4.5],
  ["444b49", "fafaf7", 4.5],
  ["ffffff", "d62828", 4.5],
  ["1762b3", "fafaf7", 3],
  ["1e2226", "e0e2df", 4.5],
]) {
  const a = luminance(fg),
    b = luminance(bg);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  console.log(fg, bg, ratio.toFixed(2));
  assert(ratio >= min);
}
