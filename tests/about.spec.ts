import { expect, test } from "@playwright/test";

const production = "http://127.0.0.1:4173/";

for (const viewport of [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
]) {
  for (const mode of ["no JavaScript", "reduced motion"] as const) {
    test.describe(`${viewport.name}, ${mode}`, () => {
      test.use({
        viewport: { width: viewport.width, height: viewport.height },
        javaScriptEnabled: mode !== "no JavaScript",
        contextOptions: {
          reducedMotion: mode === "reduced motion" ? "reduce" : "no-preference",
        },
      });

      test("shows the factual biography, illustration and contact links", async ({
        page,
      }) => {
        await page.goto(production);
        const about = page.locator("#about");
        await expect(
          about.getByRole("heading", { level: 2, name: "About" }),
        ).toBeVisible();
        const bio = about.locator(".bio");
        await expect(bio.locator("p").first()).toHaveText(
          "Most people watch the car. I watch the pit wall.",
        );
        await expect(about).toContainText("3rd year of B.Tech");
        await expect(about).toContainText("an AI intern");
        await expect(bio).toContainText(/Jaipur/i);
        await expect(bio).toContainText(/build AI/i);

        const figure = about.locator("figure");
        await expect(figure.locator('svg[role="img"]')).toHaveAccessibleName(
          /.+/,
        );
        await expect(figure.locator("figcaption")).toBeVisible();
        const bioBox = await bio.boundingBox();
        const figureBox = await figure.boundingBox();
        expect(bioBox).not.toBeNull();
        expect(figureBox).not.toBeNull();
        if (!bioBox || !figureBox)
          throw new Error("About content has no layout box");
        if (viewport.name === "phone") {
          expect(figureBox.y).toBeGreaterThanOrEqual(bioBox.y + bioBox.height);
        } else {
          expect(figureBox.x).toBeGreaterThanOrEqual(bioBox.x + bioBox.width);
          expect(figureBox.y).toBeLessThan(bioBox.y + bioBox.height);
        }

        const contact = page.locator("footer#contact");
        await expect(
          contact.getByRole("link", { name: /github/i }),
        ).toHaveAttribute("href", "https://github.com/Bhavesh-exe");
        await expect(
          contact.getByRole("link", { name: /back to top/i }),
        ).toHaveAttribute("href", "#top");
      });
    });
  }
}
