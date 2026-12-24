import { expect, test } from "@playwright/test";

const production = "http://127.0.0.1:4173/";
const fixtures = "http://127.0.0.1:5173/?fixtures=3";

for (const [name, url, target] of [
  ["no projects", "http://127.0.0.1:5173/?fixtures=0", "about"],
  ["planned projects", production, "work"],
  ["projects", fixtures, "work"],
] as const) {
  test(`keyboard skip reaches ${target} with ${name}`, async ({ page }) => {
    await page.goto(url);
    await page.keyboard.press("Tab");
    const skip = page.locator("a.skip");
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute("href", `#${target}`);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`#${target}$`));
    await expect(page.locator(`#${target}`)).toBeInViewport();
    await expect(page.locator(`#${target}`)).toBeFocused();
  });
}

test("reading depth follows native radio arrow keys", async ({ page }) => {
  await page.goto(fixtures);
  const medium = page.locator('input[name="depth"][value="medium"]');
  const hard = page.locator('input[name="depth"][value="hard"]');
  const soft = page.locator('input[name="depth"][value="soft"]');
  await medium.focus();
  await page.keyboard.press("ArrowRight");
  await expect(hard).toBeFocused();
  await expect(hard).toBeChecked();
  await expect(page.locator("#work")).toHaveAttribute("data-depth", "hard");
  await page.keyboard.press("ArrowRight");
  await expect(soft).toBeFocused();
  await expect(soft).toBeChecked();
  await expect(page.locator("#work")).toHaveAttribute("data-depth", "soft");
});

test("reduced motion during a slow car download leaves no canvas", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested!: () => void;
  const carRequested = new Promise<void>((resolve) => {
    requested = resolve;
  });
  await page.route("**/*.glb", async (route) => {
    requested();
    await gate;
    await route.continue();
  });
  await page.goto(production);
  const response = page.waitForResponse((res) =>
    new URL(res.url()).pathname.endsWith(".glb"),
  );
  try {
    await carRequested;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("#motion")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  } finally {
    release();
  }
  await response;
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#poster")).toBeVisible();
});

test("a direct About link defers the car until returning to the top", async ({
  page,
}) => {
  const models: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".glb"))
      models.push(request.url());
  });
  await page.goto(`${production}#about`, { waitUntil: "load" });
  await expect(page.locator("#about")).toBeInViewport();
  await page.waitForTimeout(600);
  expect(models).toEqual([]);
  await page.locator('footer a[href="#top"]').click();
  await expect.poll(() => models.length).toBe(1);
  await expect(page.locator("#stage canvas")).toBeVisible();
});

test("a corrupt success response can be retried", async ({ page }) => {
  let attempts = 0;
  await page.route("**/*.glb", (route) =>
    ++attempts === 1
      ? route.fulfill({ status: 200, body: "bad model" })
      : route.continue(),
  );
  await page.goto(production);
  await expect.poll(() => attempts).toBe(1);
  await expect(page.locator("#motion")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator("#motion").click();
  await expect(page.locator("#stage canvas")).toBeVisible();
  expect(attempts).toBe(2);
});
