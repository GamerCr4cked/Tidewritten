import { test, expect } from "@playwright/test";

const englishPath = "/stories/meet-again-trilogy/volume-1";
const hinglishPath = "/stories/meet-again-trilogy/volume-1/hinglish";
const canonical = englishPath;
const shelfKey = "tidewritten-personal-bookshelf-v1";
const progressKey = "tidewritten-reading-progress-v1";

test("Original Home page is canonical at / and retains its featured content", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /original light novels/i })).toBeVisible();
  const title = page.locator("#randomStoryTitle");
  const before = await title.textContent();
  await page.locator("#randomStoryNext").click();
  await expect(title).not.toHaveText(before || "");
  await expect(page.locator("#recentlyRead")).toBeHidden();
  await page.goto("/home");
  await expect(page).toHaveURL(/\/$/);
});

test("Original Library filters series and opens the original volume chooser", async ({ page }) => {
  await page.goto("/library");
  await page.locator("#librarySearch").fill("Meet Again Trilogy");
  const opener = page.locator("[data-volume-series]").filter({ hasText: "Meet Again Trilogy" });
  await expect(opener).toBeVisible();
  await opener.click();
  const dialog = page.locator("#volumeDialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /volume 1/i })).toBeVisible();
  await page.locator("#closeVolumeDialog").click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("Reader switches language in place and remembers the choice per volume", async ({ page }) => {
  await page.goto(englishPath);
  await page.locator("#translateToggle").click();
  await page.locator('#languageMenu .language-option[data-language="hinglish"]').click();
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas college survive karne ka ek fixed system tha");
  await expect(page).toHaveURL(/\/stories\/meet-again-trilogy\/volume-1$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
  await page.reload();
  await expect(page.locator('#languageMenu .language-option[data-language="hinglish"]')).toHaveClass(/is-selected/);
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas college survive karne ka ek fixed system tha");
});

test("Direct translation URLs remain available but normalize to the canonical English URL", async ({ page }) => {
  await page.goto(hinglishPath);
  await expect(page).toHaveURL(new RegExp("stories/meet-again-trilogy/volume-1$"));
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas");
});

test("Legacy bookshelf records, status, and favorite state remain compatible", async ({ page }) => {
  await page.addInitScript(({ key, path }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      version: 1,
      books: { [path]: { status: "want-to-read", favorite: true, updatedAt: 1730000000000 } }
    }));
  }, { key: shelfKey, path: canonical });
  await page.goto(englishPath);
  await expect(page.locator("#readerStatus")).toHaveValue("want-to-read");
  await expect(page.locator("#readerFavorite")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#readerStatus").selectOption("currently-reading");
  await page.locator("#readerFavorite").click();
  const storedShelf = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || "null"), shelfKey);
  expect(storedShelf.books[canonical].status).toBe("currently-reading");
  await expect(page.locator("#readerFavorite")).toHaveAttribute("aria-pressed", "false");
  await page.goto("/bookshelf");
  await expect(page.locator("#bookshelfTotal")).toHaveText("1");
  await expect(page.locator("#bookshelfReading")).toHaveText("1");
  await expect(page.locator("#bookshelfFavorites")).toHaveText("0");
  await expect(page.locator(".bookshelf-book")).toContainText("Meet Again Trilogy Vol.1");
});

test("Reader progress resumes from the saved position", async ({ page }) => {
  await page.addInitScript(({ key, path }) => {
    localStorage.setItem(key, JSON.stringify({
      url: path, title: "Somewhere Between Friends and Love", scrollY: 900,
      chapterId: "chapter-2", chapterTitle: "A Habit Called Mio", updatedAt: Date.now()
    }));
  }, { key: progressKey, path: canonical });
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto(englishPath + "?resume=1");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || "null"), progressKey);
  expect(saved.url).toBe(canonical);
  expect(saved.chapterTitle).toBeTruthy();
});

test("Mobile reader controls collapse and expand using the original mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(englishPath);
  const toggle = page.locator("#mobileMenuToggle");
  const panel = page.locator("#mobileReaderMenu");
  await expect(toggle).toBeVisible();
  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
});

test("Statistics page reads browser-local metrics and reset leaves reading progress alone", async ({ page }) => {
  await page.addInitScript(({ statsKey, progressStorageKey, path }) => {
    if (!localStorage.getItem("__tw_test_stats_seeded")) {
      localStorage.setItem("__tw_test_stats_seeded", "1");
      localStorage.setItem(statsKey, JSON.stringify({
      version: 2,
      totalReadingMs: 3600000,
      chapters: { [path]: { "chapter-1": { title: "Chapter One", completedAt: Date.now() }, "chapter-2": { title: "Chapter Two", completedAt: Date.now() } } },
      volumes: { [path]: { title: "Somewhere Between Friends and Love", chapterCount: 2 } },
      activity: {}, chapterReadingMs: {}
      }));
    }
    if (!localStorage.getItem("__tw_test_progress_seeded")) {
      localStorage.setItem("__tw_test_progress_seeded", "1");
      localStorage.setItem(progressStorageKey, JSON.stringify({ url: path, title: "Saved progress", scrollY: 500, updatedAt: Date.now() }));
    }
  }, { statsKey: "tidewritten-reading-stats-v1", progressStorageKey: progressKey, path: canonical });
  await page.goto("/");
  await page.getByRole("link", { name: "Statistics", exact: true }).click();
  await expect(page).toHaveURL(/\/statistics$/);
  await expect(page.getByRole("heading", { name: "Reading statistics" })).toBeVisible();
  await expect(page.locator("#statTime")).toHaveText("1h 0m");
  await expect(page.locator("#statChapters")).toHaveText("2");
  await expect(page.locator("#statVolumes")).toHaveText("1");
  page.on("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: /clear reading statistics/i }).click();
  await expect(page.locator("#statTime")).toHaveText("0m");
  const progress = await page.evaluate(key => localStorage.getItem(key), progressKey);
  expect(progress).not.toBeNull();
});

test("Coming Soon route and unknown routes show the correct page", async ({ page }) => {
  await page.goto("/coming-soon");
  await expect(page).toHaveURL(new RegExp("coming-soon$"));
  await expect(page.getByRole("heading", { name: /coming soon/i })).toBeVisible();
  await page.goto("/this-route-does-not-exist");
  await expect(page.getByRole("heading", { name: /this page isn't here/i })).toBeVisible();
});


test("Banglish switching is in-place and language preference is isolated per volume", async ({ page }) => {
  await page.goto(englishPath);
  await page.locator("#translateToggle").click();
  await page.locator('#languageMenu .language-option[data-language="banglish"]').click();
  await expect(page.locator("#story-content")).toContainText("Akito Mori-r college-e tike thakar ekta fixed system chhilo");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn-Latn");
  await expect(page).toHaveURL(new RegExp("stories/meet-again-trilogy/volume-1$"));

  await page.goto("/stories/meet-again-trilogy/volume-2");
  await expect(page.locator('#languageMenu .language-option[data-language="english"]')).toHaveClass(/is-selected/);

  await page.goto(englishPath);
  await expect(page.locator('#languageMenu .language-option[data-language="banglish"]')).toHaveClass(/is-selected/);
  await expect(page.locator("#story-content")).toContainText("Akito Mori-r college-e tike thakar ekta fixed system chhilo");
});


test("Cloudflare serves the canonical homepage directly at /", async ({ page }) => {
  test.skip(!process.env.BASE_URL, "Canonical root behavior is verified against the Cloudflare preview.");
  const rootResponses: number[] = [];
  page.on("response", response => {
    if (new URL(response.url()).pathname === "/") rootResponses.push(response.status());
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  expect(rootResponses).toContain(200);
});

test("About and 404 pages expose exactly one main landmark", async ({ page }) => {
  for (const path of ["/about", "/this-route-does-not-exist"]) {
    await page.goto(path);
    await expect(page.locator("main")).toHaveCount(1);
  }
});

test("The global theme toggle changes appearance and persists the preference", async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem("theme")) localStorage.setItem("theme", "dark"); });
  await page.goto("/about");
  const themeToggle = page.locator("#themeToggle");
  await expect(themeToggle).toHaveAttribute("aria-label", "Switch to light theme");
  await themeToggle.evaluate(button => (button as HTMLButtonElement).click());
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(themeToggle).toHaveAttribute("aria-label", "Switch to dark theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("Reading-data backup exports supported local data and safely restores it", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("tidewritten-personal-bookshelf-v1", JSON.stringify({
      version: 1,
      books: { ["/stories/meet-again-trilogy/volume-1"]: { status: "currently-reading", favorite: true, updatedAt: 1730000000000 } }
    }));
    localStorage.setItem("tidewritten-reading-progress-v1", JSON.stringify({
      url: "/stories/meet-again-trilogy/volume-1", title: "Somewhere Between Friends and Love", scrollY: 800, updatedAt: 1730000000000
    }));
    localStorage.setItem("theme", "light");
    localStorage.setItem("unrelated-test-setting", "keep-me");
  });
  await page.goto("/bookshelf");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#exportReadingData").click()
  ]);
  expect(download.suggestedFilename()).toMatch(/^tidewritten-backup-.*\.json$/);
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();
  const fs = await import("node:fs/promises");
  const exported = JSON.parse(await fs.readFile(backupPath!, "utf8"));
  expect(exported.format).toBe("tidewritten-browser-backup");
  expect(exported.data["tidewritten-personal-bookshelf-v1"]).toBeTruthy();
  expect(exported.data["tidewritten-reading-progress-v1"]).toBeTruthy();
  expect(exported.data.theme).toBe("light");

  await page.evaluate(() => {
    localStorage.removeItem("tidewritten-personal-bookshelf-v1");
    localStorage.removeItem("tidewritten-reading-progress-v1");
    localStorage.setItem("theme", "dark");
  });
  page.on("dialog", dialog => dialog.accept());
  const restoredNavigation = page.waitForEvent("framenavigated");
  await page.locator("#readingDataFile").setInputFiles({
    name: "tidewritten-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(exported))
  });
  await restoredNavigation;
  const restored = await page.evaluate(() => ({
    shelf: JSON.parse(localStorage.getItem("tidewritten-personal-bookshelf-v1") || "null"),
    progress: JSON.parse(localStorage.getItem("tidewritten-reading-progress-v1") || "null"),
    theme: localStorage.getItem("theme"),
    unrelated: localStorage.getItem("unrelated-test-setting")
  }));
  expect(restored.shelf.books["/stories/meet-again-trilogy/volume-1"].favorite).toBe(true);
  expect(restored.progress.scrollY).toBe(800);
  expect(restored.theme).toBe("light");
  expect(restored.unrelated).toBe("keep-me");
});

test("Home featured rotation can be paused and respects reduced-motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const title = page.locator("#randomStoryTitle");
  await expect(title).not.toHaveText("Finding your next story…");
  const before = await title.textContent();
  await page.waitForTimeout(5200);
  await expect(title).toHaveText(before || "");
  await page.locator("#randomStoryNext").click();
  await expect(title).not.toHaveText(before || "");
  await expect(page.locator("#randomStoryPause")).toBeVisible();
});
