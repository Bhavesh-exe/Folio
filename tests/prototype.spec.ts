import { expect, test } from "@playwright/test";

const production = "http://127.0.0.1:4173/";
const fixtures = (count: number) => `http://127.0.0.1:5173/?fixtures=${count}`;

test("production shows planned projects without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(production);
  await expect(
    page.getByText("Bhavesh Soni", { exact: false }).first(),
  ).toBeVisible();
  await expect(page.locator('a[href*="github.com"]').first()).toBeVisible();
  await expect(page.locator("#about")).toBeVisible();
  await expect(page.locator("#work")).toBeVisible();
  await expect(page.locator('a[href="#work"]').first()).toBeVisible();
  await expect(page.locator("#work article[data-status=planned]")).toHaveCount(
    3,
  );
  for (const details of await page.locator("#work details").all()) {
    await details.locator("summary").click();
    await expect(details.locator("p")).toBeVisible();
  }
  await expect(page.locator("canvas")).toHaveCount(0);
  await context.close();
});

for (const [environment, url] of [
  ["production", production],
  ["development", "http://127.0.0.1:5173/"],
] as const) {
  test(`${environment} presents three planned projects`, async ({ page }) => {
    await page.goto(url);
    const work = page.locator("#work");
    await expect(
      work.getByRole("heading", { level: 2, name: "Selected work" }),
    ).toBeVisible();
    await expect(work.locator("article")).toHaveCount(3);
    for (const [id, title] of [
      ["sessionshift", "SessionShift"],
      ["recut", "ReCut"],
      ["aftermath", "Aftermath"],
    ] as const) {
      const article = work.locator(`article#${id}[data-status="planned"]`);
      await expect(
        article.getByRole("heading", { level: 3, name: title, exact: true }),
      ).toBeVisible();
      await expect(article).toContainText("Planned");
      await expect(article).toContainText("Planned stack");
      await expect(article.locator("a")).toHaveCount(0);
    }
    await expect(work.locator('input[name="depth"]')).toHaveCount(0);
    await expect(
      page.getByText("Box, box. I've got an idea", { exact: false }),
    ).toBeVisible();
  });
}

for (const count of [1, 3, 6]) {
  test(`${count} local fixtures have project anchors and native depth controls`, async ({
    page,
  }) => {
    await page.goto(fixtures(count));
    const articles = page.locator("#work article");
    await expect(articles).toHaveCount(count);
    await expect(page.locator('a[href="#work"]').first()).toBeVisible();
    for (const article of await articles.all()) {
      const id = await article.getAttribute("id");
      expect(id).toBeTruthy();
      await expect(article.locator("h2, h3").first()).toBeVisible();
    }
    const medium = page.locator('input[name="depth"][value="medium"]');
    await expect(medium).toBeChecked();
    const hard = page.locator('input[name="depth"][value="hard"]');
    await hard.check();
    await expect(hard).toBeChecked();
    await expect(hard).toBeFocused();
    await expect(articles.first().locator("h2, h3").first()).toBeVisible();
    await page.locator('input[name="depth"][value="soft"]').check();
    await expect(
      page.locator('input[name="depth"][value="soft"]'),
    ).toBeChecked();
  });
}

test("deep links and browser back retain native navigation", async ({
  page,
}) => {
  await page.goto(fixtures(3));
  const article = page.locator("#work article").last();
  const id = await article.getAttribute("id");
  expect(id).toBeTruthy();
  await page.goto(`${fixtures(3)}#${id}`);
  await expect(article).toBeInViewport();
  await page.locator('a[href="#about"]').first().click();
  await expect(page.locator("#about")).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await expect(article).toBeInViewport();
});

test("reduced motion starts disabled and the toggle remains available", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const models: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".glb")) models.push(request.url());
  });
  await page.goto(fixtures(1));
  const toggle = page.locator("#motion");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(models).toEqual([]);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#work article")).toBeVisible();
  await context.close();
});

test("motion can be switched off while content stays readable", async ({
  page,
}) => {
  await page.goto(fixtures(1));
  const toggle = page.locator("#motion");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#work article")).toBeVisible();
});

for (const viewport of [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`content fits at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(production);
    await expect(page.locator("#about")).toBeVisible();
    await expect(
      page.locator("#work article[data-status=planned]"),
    ).toHaveCount(3);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}

test("enhanced view creates a canvas when WebGL is available", async ({
  page,
}) => {
  await page.goto(fixtures(1));
  const supported = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  });
  test.skip(!supported, "This browser cannot create a WebGL context");
  await expect(page.locator("#motion")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.locator("#work article")).toBeVisible();
});

for (const [width, height, tier] of [
  [390, 844, "phone"],
  [1440, 900, "desktop"],
] as const) {
  test(`loads only the ${tier} car across resize and motion toggles`, async ({
    page,
  }) => {
    const models: string[] = [];
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (path.endsWith(".glb")) models.push(path);
    });
    await page.setViewportSize({ width, height });
    await page.goto(production);
    await expect(page.locator("canvas")).toBeVisible();
    await page.setViewportSize({ width: height, height: width });
    await page.locator("#motion").click();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.locator("#motion").click();
    await expect(page.locator("canvas")).toBeVisible();
    expect(models).toEqual([`/car-${tier}.glb`]);
  });
}

test("failed car download retains the poster and navigation", async ({
  page,
}) => {
  await page.route("**/*.glb", (route) => route.abort());
  await page.goto(production);
  await expect(page.locator("#motion")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.locator("#poster")).toBeVisible();
  await page.locator('header a[href="#about"]').click();
  await expect(page.locator("#about")).toBeInViewport();
});
