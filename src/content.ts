import { renderConcept } from "./concepts.ts";

/** Public project fields only. Supporting evidence stays outside the client bundle. */
interface ProjectBase {
  slug: string;
  title: string;
  summary: string;
  published: boolean;
}

export interface PlannedProject extends ProjectBase {
  status: "planned";
  categories: string;
  description: string[];
  stack: string[];
  first?: boolean;
}

export interface Project extends ProjectBase {
  status?: "completed";
  problem: string;
  approach: string;
  result: string;
  repoUrl: string;
  architecture?: string;
  data?: string;
  evaluation?: string;
  limitations?: string;
  failureNotes?: string;
  image?: { src: string; alt: string };
  demoUrl?: string;
  recordingUrl?: string;
}

export const profile = {
  name: "Bhavesh Soni",
  role: "B.Tech CSE student",
  institution: "Poornima College of Engineering, Jaipur",
  headline: "Box, box. I've got an idea",
  github: "https://github.com/Bhavesh-exe",
} as const;

type Entry = Project | PlannedProject;

// Keep the slug when replacing a plan with a completed case study.
export const publishedProjects: Entry[] = [
  {
    slug: "sessionshift",
    title: "SessionShift",
    published: true,
    status: "planned",
    first: true,
    categories: "Recommendation systems · Machine learning · Python",
    summary: "Recommendations that change with you.",
    description: [
      "A session-based recommendation engine that tracks how shopping intent changes as a visitor clicks and adds products to their cart. The planned demo will replay real shopping sessions and compare recommendations from different models.",
    ],
    stack: ["Python", "XGBoost", "pandas", "FastAPI", "PostgreSQL", "Docker"],
  },
  {
    slug: "recut",
    title: "ReCut",
    published: true,
    status: "planned",
    categories: "Computer vision · Video retrieval · Multimodal AI",
    summary: "Find the footage behind the edit.",
    description: [
      "A reverse video search engine that identifies source footage from an indexed library and locates the original timestamps. The planned demo will reconstruct a short edit made from multiple clips, including footage that has been cropped or sped up.",
    ],
    stack: ["Python", "PyTorch", "OpenCV", "FFmpeg", "FAISS", "FastAPI"],
  },
  {
    slug: "aftermath",
    title: "Aftermath",
    published: true,
    status: "planned",
    categories: "Generative AI · AI agents · ML monitoring",
    summary: "When an ML system breaks, follow the evidence.",
    description: [
      "An AI investigation tool designed to diagnose failures in machine learning applications. It will inspect logs, metrics and database queries, then produce a report explaining the likely cause and the evidence behind it.",
      "The first demonstration will investigate controlled failures in SessionShift, such as missing shopping events or an outdated recommendation index.",
    ],
    stack: ["Python", "FastAPI", "LLM tool calling", "PostgreSQL", "Docker"],
  },
];

export function validateProjects(projects: Entry[]): Entry[] {
  const slugs = new Set([
    "top",
    "hero",
    "about",
    "about-heading",
    "contact",
    "contact-heading",
    "grid",
    "work",
    "work-heading",
    "stage",
    "motion",
    "poster",
  ]);
  for (const project of projects) {
    for (const key of ["slug", "title", "summary"] as const) {
      if (typeof project[key] !== "string" || !project[key].trim())
        throw new Error(`Project requires ${key}`);
    }
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ||
      slugs.has(project.slug)
    )
      throw new Error(`Invalid or duplicate project slug: ${project.slug}`);
    slugs.add(project.slug);
    if (typeof project.published !== "boolean")
      throw new Error(`Project ${project.slug} requires a publication status`);
    if (project.status === "planned") {
      if (!project.categories?.trim())
        throw new Error("Missing project categories");
      for (const items of [project.description, project.stack]) {
        if (
          !Array.isArray(items) ||
          !items.length ||
          items.some((item) => typeof item !== "string" || !item.trim())
        )
          throw new Error(
            "Missing plan description or stack for " + project.slug,
          );
      }
      continue;
    }
    for (const key of ["problem", "approach", "result", "repoUrl"] as const) {
      if (!project[key]?.trim()) throw new Error("Project requires " + key);
    }
    for (const url of [
      project.repoUrl,
      project.demoUrl,
      project.recordingUrl,
    ]) {
      if (url !== undefined) {
        try {
          if (!["http:", "https:"].includes(new URL(url).protocol))
            throw new Error();
        } catch {
          throw new Error(`Invalid URL in project ${project.slug}`);
        }
      }
    }
    if (
      project.image &&
      (!project.image.src.trim() || !project.image.alt.trim())
    )
      throw new Error(
        `Project ${project.slug} image requires a source and alt text`,
      );
  }
  return projects;
}

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );
const field = (label: string, value?: string): string =>
  value?.trim() ? `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>` : "";

/** Render semantic content at build time. An empty collection has no Work section. */
export function renderContent(projects: Entry[]): string {
  validateProjects(projects);
  if (!projects.length) return "";
  const planned = projects.every(project => project.status === "planned");
  const heading = planned ? "h2" : "h3";
  const articles = projects
    .map((project, index) =>
      project.status === "planned"
        ? `<article id="${project.slug}" data-status="planned">
      <div class="project-title">
        <span class="ordinal">Pit stop ${String(index + 1).padStart(2, "0")}</span>
        <span class="status">Planned${project.first ? " · First project" : ""}</span>
      </div>
      <${heading} tabindex="-1">${escapeHtml(project.title)}</${heading}>
      <p class="categories">${escapeHtml(project.categories)}</p>
      <p class="summary">${escapeHtml(project.summary)}</p>
      <div class="brief-content">
      ${project.description.map((text) => `<p>${escapeHtml(text)}</p>`).join("")}
      ${renderConcept(project.slug)}
      <p class="stack"><strong>Planned stack</strong>${project.stack.map(escapeHtml).join(" · ")}</p>
      </div>
    </article>`
        : `<article id="${escapeHtml(project.slug)}">
    <h3 tabindex="-1">${escapeHtml(project.title)}</h3>
    <p class="summary">${escapeHtml(project.summary)}</p>
    <div class="case-study">${field("Problem", project.problem)}${field("Approach", project.approach)}${field("Result", project.result)}</div>
    ${[project.architecture, project.data, project.evaluation, project.limitations, project.failureNotes].some((value) => value?.trim()) ? `<details class="technical"><summary>Technical details</summary>${field("Architecture", project.architecture)}${field("Data", project.data)}${field("Evaluation", project.evaluation)}${field("Limitations", project.limitations)}${field("Failures", project.failureNotes)}</details>` : ""}
    ${project.image ? `<img src="${escapeHtml(project.image.src)}" alt="${escapeHtml(project.image.alt)}">` : ""}
    <p><a href="${escapeHtml(project.repoUrl)}">Repository</a>${project.demoUrl ? ` · <a href="${escapeHtml(project.demoUrl)}">Live demo</a>` : ""}${project.recordingUrl ? ` · <a href="${escapeHtml(project.recordingUrl)}">Recorded demonstration</a>` : ""}</p>
  </article>`,
    )
    .join("\n");
  if (planned) return `<section id="work" tabindex="-1" class="pit-lane" aria-label="Projects">
    ${articles}
  </section>`;
  return `<section id="work" tabindex="-1" data-depth="medium" aria-labelledby="work-heading">
    <h2 id="work-heading">Selected work</h2>
    <nav aria-label="Projects">${projects.map((project) => `<a href="#${project.slug}">${escapeHtml(project.title)}</a>`).join("")}</nav>
    <fieldset><legend>Reading depth</legend>
      <label><input type="radio" name="depth" value="soft"> Soft / Summary</label>
      <label><input type="radio" name="depth" value="medium" checked> Medium / Case study</label>
      <label><input type="radio" name="depth" value="hard"> Hard / Technical</label>
    </fieldset>
    ${articles}
  </section>`;
}
