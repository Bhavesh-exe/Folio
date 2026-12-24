import type { Project } from "../src/content.ts";

/** Synthetic records for local testing only; never import into production. */
export function fixtures(count: number): Project[] {
  if (![0, 1, 3, 6].includes(count))
    throw new Error("Fixture count must be 0, 1, 3 or 6");
  return Array.from({ length: count }, (_, index) => ({
    slug: `fixture-${index + 1}`,
    title: `Local fixture ${index + 1}`,
    summary: "Synthetic project for local interaction testing.",
    problem: "A placeholder problem for testing.",
    approach: "A placeholder approach for testing.",
    result: "A placeholder result for testing.",
    architecture: "Synthetic architecture detail.",
    evaluation: "Synthetic evaluation detail.",
    limitations: "This fixture is not a real project.",
    repoUrl: "https://example.com/fixture",
    published: true,
  }));
}
