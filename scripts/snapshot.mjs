import { build } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
import config from "../vite.config.ts";
fs.mkdirSync(".preview", { recursive: true });
const built = await build({
  logLevel: "error",
  build: {
    write: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const outputs = built.output;
const js = outputs.filter((o) => o.type === "chunk");
assert.equal(js.length, 1);
const bundled = js[0].code.replace(
  /\/(car-desktop|car-phone|steering)\.glb/g,
  (_, tier) =>
    "data:model/gltf-binary;base64," +
    fs.readFileSync("public/" + tier + ".glb").toString("base64"),
);
assert(bundled.includes("data:model/gltf-binary"));
const script = bundled.replace(/<\/script/gi, "<\\/script");
const style = outputs
  .find((o) => o.fileName.endsWith(".css"))
  .source.replace(
    /\/(frame|phone)\.webp/g,
    (_, name) =>
      "data:image/webp;base64," +
      fs.readFileSync("public/" + name + ".webp").toString("base64"),
  )
  .replace(
    "/fonts/atkinson-hyperlegible-next-latin.woff2",
    "data:font/woff2;base64," +
      fs
        .readFileSync("public/fonts/atkinson-hyperlegible-next-latin.woff2")
        .toString("base64"),
  );
for (const count of [null, 0, 3]) {
  const template = fs.readFileSync("index.html", "utf8");
  const html = config.plugins[0].transformIndexHtml.handler(template, {
    server: {},
    originalUrl: count === null ? "/" : "/?fixtures=" + count,
  });
  const standalone = html
    .replace("/steering.webp", "data:image/webp;base64," +
      fs.readFileSync("public/steering.webp").toString("base64"))
    .replace(
      "/Bhavesh-Soni-Resume.pdf",
      "data:application/pdf;base64," +
        fs.readFileSync("public/Bhavesh-Soni-Resume.pdf").toString("base64"),
    )
    .replace(
      "/favicon.svg",
      "data:image/svg+xml;base64," +
        fs.readFileSync("public/favicon.svg").toString("base64"),
    )
    .replace(/<link rel="stylesheet".*?>/, () => "<style>" + style + "</style>")
    .replace(
      /<script.*?<\/script>/,
      () => '<script type="module">' + script + "</script>",
    );
  assert.equal(standalone.match(/<article id=/g)?.length ?? 0, count ?? 3);
  assert(!standalone.includes('src="/src/'));
  assert(!/url\(['"]?\//.test(standalone));
  assert(standalone.includes("data:font/woff2;base64,"));
  fs.writeFileSync(
    ".preview/" +
      (count === null ? "index" : count ? "lap" : "empty") +
      ".html",
    standalone,
  );
  console.log(count ?? "default", standalone.length);
}
