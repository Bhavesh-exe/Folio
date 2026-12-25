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
  await expect(page.locator("#work .brief-content")).toHaveCount(3);
  for (const content of await page.locator("#work .brief-content").all()) {
    await expect(content).toBeVisible();
    await expect(content).toContainText("Planned stack");
  }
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
    await expect(work).toHaveAttribute("aria-label", "Projects");
    await expect(work.locator(":scope > h2, :scope > nav")).toHaveCount(0);
    await expect(work.locator("article")).toHaveCount(3);
    for (const [id, title] of [
      ["sessionshift", "SessionShift"],
      ["recut", "ReCut"],
      ["aftermath", "Aftermath"],
    ] as const) {
      const article = work.locator(`article#${id}[data-status="planned"]`);
      await expect(
        article.getByRole("heading", { level: 2, name: title, exact: true }),
      ).toBeVisible();
      await expect(article).toContainText("Planned");
      await expect(article.locator(".brief-content")).toContainText("Planned stack");
      await expect(article.locator("a")).toHaveCount(0);
    }
    await expect(work.locator('input[name="depth"]')).toHaveCount(0);
    await expect(
      page.getByText("Box, box. I've got an idea", { exact: false }),
    ).toBeVisible();
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`pit stops reveal full projects at ${viewport.width}px without locking scroll`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(production + "#recut");
    await expect(page.locator("#stage canvas")).toBeVisible();
    const recut = page.locator("#recut");
    await expect(recut).toBeInViewport();
    await expect(recut).toHaveCSS("opacity", "1");
    for (const id of ["aftermath", "sessionshift", "recut"]) {
      const article = page.locator("#" + id);
      await article.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
      await expect(article).toHaveClass(/arrived/);
      await expect(article).toHaveCSS("opacity", "1");
      await expect(article.locator("h2")).toHaveCSS("opacity", "1");
      await expect(article).toHaveCSS("translate", "none");
      await expect(article.locator(".summary")).toBeInViewport();
      await expect(article.locator(".brief-content")).toContainText("Planned stack");
      const box = await article.boundingBox();
      expect(Math.abs(box!.x + box!.width / 2 - viewport.width / 2)).toBeLessThan(2);
      expect(box!.y).toBeGreaterThan(Math.min(viewport.width, viewport.height) * 0.4);
      await expect(page.locator("dialog")).toHaveCount(0);
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    }
    await page.locator("#work").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await expect(recut).not.toHaveClass(/arrived/);
    await expect(recut.locator("h2")).toHaveCSS("opacity", "0");
  });
}

test("native scrolling holds the car through an expanded project", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(production);
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "scene");
  const intro = page.locator("#hero .intro");
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: "instant" }));
  await expect(intro).toHaveCSS("opacity", "0");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(intro).toHaveCSS("opacity", "1");

  const article = page.locator("#sessionshift");
  // Open the native disclosure before positioning the article, so its expanded
  // height participates in the hold and release measurements.
  await article.locator("details").evaluate((el: HTMLDetailsElement) => { el.open = true; });
  const viewportHeight = 844;
  const placeEdge = async (edge: "top" | "bottom", fraction: number) => {
    await article.evaluate((el, { edge, offset }) => {
      const rect = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + rect[edge] - offset, behavior: "instant" });
    }, { edge, offset: viewportHeight * fraction });
    // Allow scroll smoothing and the sheet's reveal transitions to settle.
    await page.waitForTimeout(1200);
  };
  const carImage = () => page.screenshot({
    clip: { x: 0, y: 406, width: 390, height: 35 },
    animations: "disabled",
  });

  // Sample inside the hold to avoid rounding the arrival to the previous pixel.
  await placeEdge("top", 0.75);
  await expect(article).not.toHaveClass(/arrived/);
  // On software WebGL the final approach can take several more frames.
  let stopped = await carImage();
  await expect.poll(async () => {
    const current = await carImage();
    const stable = current.equals(stopped);
    stopped = current;
    return stable;
  }, { intervals: [300] }).toBe(true);
  await placeEdge("top", 0.72);
  await expect(article).toHaveClass(/arrived/);
  expect((await carImage()).equals(stopped)).toBe(true);
  // The sheet can cover the car while its controls remain usable near the top.
  await placeEdge("top", 0.03);
  const heading = article.locator("h2");
  expect(await heading.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return document.elementFromPoint(rect.left + 10, rect.top + 10) === el;
  })).toBe(true);
  const summary = article.locator("summary");
  await expect(summary).toBeInViewport();
  expect(await summary.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return hit === el || el.contains(hit);
  })).toBe(true);
  await placeEdge("bottom", 0.03);
  expect((await carImage()).equals(stopped)).toBe(true);
  await placeEdge("bottom", -0.25);
  expect((await carImage()).equals(stopped)).toBe(false);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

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

test("reduced motion keeps the still view and content readable", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const models: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".glb")) models.push(request.url());
  });
  await page.goto(fixtures(1));
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "still");
  await expect(page.locator("#motion")).toHaveCount(0);
  expect(models).toEqual([]);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#work article")).toBeVisible();
  await page.goto(production);
  await expect(page.locator("#recut h2")).toHaveCSS("opacity", "1");
  await expect(page.locator("#recut .brief-content")).toBeVisible();
  await context.close();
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

for (const width of [320, 390]) {
  test(`phone retains desktop-like paired layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(production);

    for (const [leftSelector, rightSelector] of [
      ["#hero .intro > div", "#hero .intro > a"],
      ["#about .bio", "#about .about-car"],
      ["#contact .profile", "#contact .back"],
    ]) {
      const left = page.locator(leftSelector);
      const right = page.locator(rightSelector);
      await expect(left).toBeVisible();
      await expect(right).toBeVisible();
      const leftBox = await left.boundingBox();
      const rightBox = await right.boundingBox();
      expect(leftBox!.x + leftBox!.width).toBeLessThanOrEqual(rightBox!.x + 1);
      expect(Math.min(leftBox!.y + leftBox!.height, rightBox!.y + rightBox!.height))
        .toBeGreaterThan(Math.max(leftBox!.y, rightBox!.y));
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width + 1);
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
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "scene");
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.locator("#work article")).toBeVisible();
});

for (const [width, height, tier] of [
  [390, 844, "phone"],
  [1440, 900, "desktop"],
] as const) {
  test(`loads only the ${tier} car across resize`, async ({ page }) => {
    const models: string[] = [];
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (path.endsWith(".glb")) models.push(path);
    });
    await page.setViewportSize({ width, height });
    await page.goto(production);
    await expect(page.locator("canvas")).toBeVisible();
    await page.setViewportSize({ width: height, height: width });
    await expect(page.locator("canvas")).toBeVisible();
    expect(models).toEqual([`/car-${tier}.glb`, "/steering.glb"]);
  });
}

test("failed car download retains the poster and navigation", async ({
  page,
}) => {
  await page.route("**/*.glb", (route) => route.abort());
  await page.goto(production);
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "flow");
  await expect(page.locator("#poster")).toBeVisible();
  await page.locator('header a[href="#about"]').click();
  await expect(page.locator("#about")).toBeInViewport();
});

test("mouse sparks follow movement and respect reduced motion", async ({ page }) => {
  await page.goto(production);
  await expect(page.locator("body")).toHaveCSS("cursor", /url\(/);
  const trail = page.locator(".tyre-sparks");
  await page.mouse.move(100, 100);
  // Sample during the event, before the short animation can finish on a slow GPU.
  await trail.evaluate(el => {
    window.addEventListener("pointermove", () => {
      el.dataset.emitted = String(el.getAnimations({ subtree: true }).length > 0);
    }, { once: true });
  });
  await page.mouse.move(160, 130);
  await expect(trail).toHaveAttribute("data-emitted", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(trail).toHaveCount(0);
  await expect(page.locator("body")).toHaveCSS("cursor", "auto");
});
