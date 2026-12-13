import { test, expect } from "@playwright/test";

const englishPath = "/book/Meet-Again-Trilogy-Vol.1/";
const hinglishPath = "/book/hinglish/Meet-Again-Trilogy-Vol.1/";
const canonical = englishPath;
const shelfKey = "tidewritten-personal-bookshelf-v1";
const progressKey = "tidewritten-reading-progress-v1";

test("Home features a rotating title and recent reading stays hidden when empty", async ({ page }) => {
  await page.goto("/home/");
  await expect(page.getByRole("heading", { name: /stories leave a trace/i })).toBeVisible();
  const title = page.locator("#featuredTitle");
  const before = await title.textContent();
  await page.getByRole("button", { name: /show another title/i }).click();
  await expect(title).not.toHaveText(before || "");
  await expect(page.locator("#recentSection")).toBeHidden();
});

test("Library filters canonical series and opens an accessible volume chooser", async ({ page }) => {
  await page.goto("/library/");
  await page.getByLabel(/search titles, series, and descriptions/i).fill("Meet Again Trilogy");
  await expect(page.locator("[data-library-card]:visible")).toHaveCount(1);
  const opener = page.getByRole("button", { name: /choose a volume/i });
  await opener.click();
  const dialog = page.locator("#volumeDialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /volume 1/i })).toBeVisible();
  await page.getByRole("button", { name: /close volume chooser/i }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("Reader switches language in place and remembers the choice per volume", async ({ page }) => {
  await page.goto(englishPath);
  const selector = page.locator("#languageSelect");
  await expect(selector).toHaveValue("english");
  await selector.selectOption("hinglish");
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas college survive karne ka ek fixed system tha");
  await expect(page).toHaveURL(new RegExp(englishPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
  await page.reload();
  await expect(selector).toHaveValue("hinglish");
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas college survive karne ka ek fixed system tha");
});

test("Direct translation URLs remain available but normalize to the canonical English URL", async ({ page }) => {
  await page.goto(hinglishPath);
  await expect(page).toHaveURL(new RegExp("Meet-Again-Trilogy-Vol\\.1/$"));
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
  await expect(page.locator("#story-content")).toContainText("Akito Mori ke paas");
});

test("Legacy bookshelf records, status, and favorite state remain compatible", async ({ page }) => {
  await page.addInitScript(({ key, path }) => {
    localStorage.setItem(key, JSON.stringify({
      version: 1,
      books: {
        [path]: { status: "want-to-read", favorite: true, updatedAt: 1730000000000 }
      }
    }));
  }, { key: shelfKey, path: canonical });
  await page.goto(englishPath);
  await expect(page.locator("#readerStatus")).toHaveValue("want-to-read");
  await expect(page.locator("#readerFavorite")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#readerStatus").selectOption("currently-reading");
  await page.locator("#readerFavorite").click();
  const storedShelf = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || "null"), shelfKey);
  console.log("Shelf state after edits:", JSON.stringify(storedShelf));
  expect(storedShelf.books[canonical].status).toBe("currently-reading");
  await expect(page.locator("#readerFavorite")).toHaveAttribute("aria-pressed", "false");
  await page.goto("/bookshelf/");
  const shelfModuleRecords = await page.evaluate(() => (window as any).TidewrittenBookshelf?.list?.());
  console.log("Shelf module records after navigation:", JSON.stringify(shelfModuleRecords));
  await expect(page.locator("#shelfTotal")).toHaveText("1");
  await expect(page.locator("#shelfReading")).toHaveText("1");
  await expect(page.locator("#shelfFavorites")).toHaveText("0");
  await expect(page.locator(".shelf-card")).toContainText("Somewhere Between Friends and Love");
});

test("Reader progress can resume from the saved position", async ({ page }) => {
  await page.addInitScript(({ key, path }) => {
    localStorage.setItem(key, JSON.stringify({
      url: path,
      title: "Somewhere Between Friends and Love",
      scrollY: 900,
      chapterId: "chapter-2",
      chapterTitle: "A Habit Called Mio",
      updatedAt: Date.now()
    }));
  }, { key: progressKey, path: canonical });
  await page.goto(englishPath + "?resume=1");
  await page.waitForFunction(() => window.scrollY > 300);
  await expect(page.locator("#readingResumeCard")).toBeVisible();
  await expect(page.locator("#readingResumeChapter")).toContainText("A Habit Called Mio");
});

test("Mobile reader settings collapse accessibly and expand on demand", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(englishPath);
  const toggle = page.getByRole("button", { name: /reader controls/i });
  const panel = page.locator("#readerToolsPanel");
  await expect(toggle).toBeVisible();
  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
});

test("Statistics page reads browser-local metrics and reset leaves reading progress alone", async ({ page }) => {
  await page.addInitScript(({ statsKey, progressStorageKey, path }) => {
    localStorage.setItem(statsKey, JSON.stringify({
      version: 2,
      totalReadingMs: 3600000,
      chapters: { [path]: { "chapter-1": { title: "Chapter One", completedAt: Date.now() }, "chapter-2": { title: "Chapter Two", completedAt: Date.now() } } },
      volumes: { [path]: { title: "Somewhere Between Friends and Love", chapterCount: 2 } },
      activity: {},
      chapterReadingMs: {}
    }));
    localStorage.setItem(progressStorageKey, JSON.stringify({ url: path, title: "Saved progress", scrollY: 500, updatedAt: Date.now() }));
  }, { statsKey: "tidewritten-reading-stats-v1", progressStorageKey: progressKey, path: canonical });
  await page.goto("/reading-stats/");
  await expect(page.locator("#statTime")).toHaveText("1h 0m");
  await expect(page.locator("#statChapters")).toHaveText("2");
  await expect(page.locator("#statVolumes")).toHaveText("1");
  page.on("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: /clear reading statistics/i }).click();
  await expect(page.locator("#statTime")).toHaveText("0m");
  const progress = await page.evaluate(key => localStorage.getItem(key), progressKey);
  expect(progress).not.toBeNull();
});

test("Legacy Coming Soon URL redirects to the new page and unknown routes show the 404 page", async ({ page }) => {
  await page.goto("/coming-soon.html");
  await expect(page).toHaveURL(/\/coming-soon\/$/);
  await expect(page.getByRole("heading", { name: /more stories are on the way/i })).toBeVisible();
  await page.goto("/this-route-does-not-exist/");
  await expect(page.getByRole("heading", { name: /this page isn't here/i })).toBeVisible();
});
