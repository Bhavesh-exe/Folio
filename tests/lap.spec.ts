import { expect, test } from "@playwright/test";

const production = "http://127.0.0.1:4173/";

test("data saver uses animated fallback without requesting a car", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: true },
    });
  });
  const models: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".glb"))
      models.push(request.url());
  });
  await page.goto(production, { waitUntil: "load" });
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "flow");
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  // Observe beyond the load event, when deferred scene imports would otherwise start.
  await page.waitForTimeout(500);
  expect(models).toEqual([]);
});

test("unavailable WebGL retains the poster without requesting a car", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (
        type === "webgl2" ||
        type === "webgl" ||
        type === "experimental-webgl"
      )
        return null;
      return (original as Function).call(this, type, ...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  const models: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".glb"))
      models.push(request.url());
  });
  await page.goto(production, { waitUntil: "load" });
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "flow");
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  expect(models).toEqual([]);
  await expect(page.locator('header a[href="#about"]')).toBeVisible();
});

test("a real WebGL context loss restores the poster", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(production);
  const canvas = page.locator("#stage canvas");
  await expect(canvas).toBeVisible();
  const loss = await canvas.evaluate((element: HTMLCanvasElement) => {
    const gl = element.getContext("webgl2");
    const extension = gl?.getExtension("WEBGL_lose_context");
    if (!extension) throw new Error("WEBGL_lose_context is unavailable");
    return new Promise<boolean>((resolve) => {
      element.addEventListener("webglcontextlost", () => resolve(true), {
        once: true,
      });
      extension.loseContext();
    });
  });
  expect(loss).toBe(true);
  await expect(canvas).toHaveCount(0);
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "flow");
  await expect(page.locator('header a[href="#about"]')).toBeVisible();
});

test("desktop R toggles the surface at the hero and ignores typing, modifiers and repeats", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(production);
  const canvas = page.locator("#stage canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-surface", "dry");
  await page.keyboard.press("r");
  await expect(canvas).toHaveAttribute("data-surface", "wet");
  // Dispatch modifier combinations without triggering browser shortcuts such as reload.
  for (const modifier of [
    "ctrlKey",
    "altKey",
    "shiftKey",
    "metaKey",
  ] as const) {
    await page.evaluate((key) => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "r",
          code: "KeyR",
          bubbles: true,
          [key]: true,
        }),
      );
    }, modifier);
    await expect(canvas).toHaveAttribute("data-surface", "wet");
  }
  await page.evaluate(() => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "r",
        code: "KeyR",
        bubbles: true,
        repeat: true,
      }),
    );
  });
  await expect(canvas).toHaveAttribute("data-surface", "wet");
  for (const tag of ["input", "textarea", "div"] as const) {
    await page.evaluate((tagName) => {
      const element = document.createElement(tagName);
      if (tagName === "div") element.contentEditable = "true";
      element.id = "test-editable";
      document.body.append(element);
      element.focus();
    }, tag);
    await page.keyboard.press("r");
    await expect(canvas).toHaveAttribute("data-surface", "wet");
    await page
      .locator("#test-editable")
      .evaluate((element) => element.remove());
  }
  await page.keyboard.press("r");
  await expect(canvas).toHaveAttribute("data-surface", "dry");
});

test("mobile data saver uses the animated fallback without downloading a model", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: true },
    });
  });
  const models: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".glb"))
      models.push(request.url());
  });
  await page.goto(production);
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "flow");
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(models).toEqual([]);
});
