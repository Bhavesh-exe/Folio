import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { build } from "vite";

const read = (file) => readFileSync("dist/" + file, "utf8");
const config = JSON.parse(readFileSync("vercel.json", "utf8"));
assert.equal(config.outputDirectory, "dist");
const headers = (source) =>
  Object.fromEntries(
    config.headers
      .find((r) => r.source === source)
      .headers.map((h) => [h.key, h.value]),
  );
assert.equal(headers("/(.*)")["X-Content-Type-Options"], "nosniff");
assert.match(
  headers("/(.*)")["Content-Security-Policy"],
  /frame-ancestors 'none'/,
);
assert.match(headers("/assets/(.*)")["Cache-Control"], /immutable/);
assert.match(headers("/")["Cache-Control"], /must-revalidate/);
assert.match(read("404.html"), /noindex/);
assert.match(read("404.html"), /href="\/"/);
assert.match(read("favicon.svg"), /<svg/);
const image = readFileSync("dist/social.png");
assert.equal(image.readUInt32BE(16), 1200);
assert.equal(image.readUInt32BE(20), 630);
assert.match(read("index.html"), /name="description" content="[^"]+"/);
assert.match(read("index.html"), /href="\/favicon.svg"/);
for (const path of readdirSync("dist", { recursive: true }))
  assert(
    !/\.map$|\.blend|\.env|\.md$|\.ts$|fixtures|assets-source|\.preview/.test(
      path,
    ),
    path,
  );

// Exercise both hosted environments without writing to dist or contacting Vercel.
const origin = "https://portfolio.example";
for (const env of ["production", "preview"]) {
  process.env.VERCEL_ENV = env;
  process.env.SITE_ORIGIN = origin;
  const { output } = await build({
    logLevel: "error",
    build: { write: false },
  });
  const file = (name) =>
    output.find((asset) => asset.fileName === name)?.source;
  const html = file("index.html");
  if (env === "production") {
    assert(!html.includes("noindex"));
    assert(html.includes(`rel="canonical" href="${origin}/"`));
    assert(html.includes(`property="og:image" content="${origin}/social.png"`));
    assert(file("robots.txt").includes(origin + "/sitemap.xml"));
    assert(file("sitemap.xml").includes(`<loc>${origin}/</loc>`));
  } else {
    assert(html.includes("noindex"));
    assert(!html.includes(origin));
    assert.equal(file("sitemap.xml"), undefined);
  }
  console.log(env, "metadata and indexing passed");
}
