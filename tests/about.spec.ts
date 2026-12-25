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

      test("shows the factual biography, car and contact links", async ({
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

        const car = about.locator(".about-car");
        await expect(car).toBeVisible();
        await expect(about.getByText(/early apex|late apex/i)).toHaveCount(0);
        const bioBox = await bio.boundingBox();
        const carBox = await car.boundingBox();
        expect(bioBox).not.toBeNull();
        expect(carBox).not.toBeNull();
        if (!bioBox || !carBox)
          throw new Error("About content has no layout box");
        expect(carBox.x).toBeGreaterThanOrEqual(bioBox.x + bioBox.width);
        expect(carBox.y).toBeLessThan(bioBox.y + bioBox.height);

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

test("tech stack and education remain while retired sections stay absent", async ({ page }) => {
  await page.goto(production + "#garage");
  const garage = page.locator("#garage");
  await expect(garage).toBeInViewport();
  await expect(garage.getByRole("heading", { name: /tech stack/i })).toBeVisible();
  await expect(garage.locator(".wheel img")).toBeVisible();
  await expect(page.locator("#academy")).toContainText("Poornima College of Engineering");
  await expect(page.locator("#academy")).toContainText("Computer Science");
  await expect(page.locator("#podium, #log, #source")).toHaveCount(0);
  await expect(page.getByText(/technical notes|public repositories|explore the notebooks/i)).toHaveCount(0);
  await expect(page.locator(".sample")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page.locator(".resume").click();
  expect((await download).suggestedFilename()).toBe("Bhavesh-Soni-Resume.pdf");
});

test("scrolling reverses the dark cut and Tech stack navigation skips it", async ({ page }) => {
  await page.goto(production);
  const canvas = page.locator("#stage canvas");
  await expect(canvas).toBeVisible();
  const garage = page.locator("#garage");
  const student = page.locator(".student");
  const about = page.locator("#about");
  await about.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(student).toHaveCSS("opacity", "0");
  await expect(canvas).toBeVisible();
  await garage.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(canvas).toBeHidden();
  await expect(garage.locator(".wheel canvas")).toBeVisible();
  await expect(student).toHaveCSS("opacity", "1");
  await about.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(canvas).toBeVisible();
  await expect(student).toHaveCSS("opacity", "0");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.getByRole("link", { name: "Tech stack" }).click();
  expect(Math.abs(await garage.evaluate(el => el.getBoundingClientRect().top))).toBeLessThan(2);
});
