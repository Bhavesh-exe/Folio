import { studentSections } from "./src/student.ts";
import { fallbackFlow } from "./src/fallback.ts";
import { wordmark } from "./src/wordmark.ts";
import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import {
  profile,
  publishedProjects,
  renderContent,
  validateProjects,
} from "./src/content.ts";
import { fixtures } from "./tests/fixtures.ts";

function publicOrigin() {
  if (process.env.VERCEL_ENV !== "production" || !process.env.SITE_ORIGIN)
    return "";
  const url = new URL(process.env.SITE_ORIGIN);
  if (
    url.protocol !== "https:" ||
    url.href !== url.origin + "/" ||
    !/^[a-z0-9.-]+$/.test(url.hostname)
  )
    throw new Error("SITE_ORIGIN must be a bare HTTPS origin");
  return url.origin;
}
const origin = publicOrigin();

export default defineConfig({
  plugins: [
    {
      name: "portfolio-html",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source:
            "User-agent: *\nAllow: /\n" +
            (origin ? `Sitemap: ${origin}/sitemap.xml\n` : ""),
        });
        if (origin)
          this.emitFile({
            type: "asset",
            fileName: "sitemap.xml",
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>\n`,
          });
      },
      transformIndexHtml: {
        order: "pre",
        handler(html, context) {
          const query = new URL(context.originalUrl ?? "/", "http://localhost")
            .searchParams;
          const count = context.server && query.get("fixtures");
          const projects =
            count && ["0", "1", "3", "6"].includes(count)
              ? fixtures(Number(count))
              : validateProjects(publishedProjects).filter(
                  (project) => project.published,
                );

          for (const project of projects) {
            if (project.status === "planned") continue;
            const { image, slug } = project;
            if (
              image &&
              (!image.src.startsWith("/") || !existsSync("public" + image.src))
            ) {
              throw new Error("Missing local image for " + slug);
            }
          }
          const hasWork = projects.length > 0;
          const values: Record<string, string> = {
            ...profile,
            fallback: fallbackFlow(),
            wordmark: wordmark(),
            discovery:
              origin && !context.server
                ? `<link rel="canonical" href="${origin}/">
  <meta property="og:url" content="${origin}/">
  <meta property="og:image" content="${origin}/social.png">
  <meta name="twitter:image" content="${origin}/social.png">`
                : '<meta name="robots" content="noindex, nofollow">',
            description:
              "Explore Bhavesh Soni’s machine learning projects, tech stack and education. B.Tech computer science student in Jaipur seeking an AI internship.",
            skip: hasWork
              ? '<a class="skip" href="#work">Skip to projects</a>'
              : '<a class="skip" href="#about">Skip to About</a>',
            workLink: hasWork ? '<a href="#work">Work</a>' : "",
            target: hasWork ? "work" : "about",
            action: hasWork ? "View work" : "About me",
            work: renderContent(projects),
            student: studentSections(Boolean(context.server && query.get("draft") === "1")),
          };
          return html.replace(/{{(\w+)}}/g, (_, key) => values[key]);
        },
      },
    },
  ],
});
