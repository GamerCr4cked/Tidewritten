import { readdir, access, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import matter from "gray-matter";

const source = resolve("src/content/editions");
const dist = resolve("dist");
const errors = [];
const files = [];
const origin = "https://tidewritten.gcspace.xyz";
const slugs = {
  "After the Ordinary": "after-the-ordinary",
  "Before the Feelings Fade": "before-the-feelings-fade",
  "Meet Again Trilogy": "meet-again-trilogy",
  "Prismat": "prismat",
  "Teaching Me How to Live": "teaching-me-how-to-live",
  "The Account That Never Came Back": "the-account-that-never-came-back",
  "The Little Bird Chronicles": "the-little-bird-chronicles",
  "The Other Side of Us": "the-other-side-of-us",
  "The Student Council President Hates Everyone—Except, Apparently, Me": "the-student-council-president-hates-everyone-except-apparently-me",
  "The Words We Never Sent": "the-words-we-never-sent",
  "When Everyone Went Offline": "when-everyone-went-offline"
};
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(full);
  }
}
const exists = async path => { try { await access(path); return true; } catch { return false; } };
await walk(source);
const seenRoutes = new Set();
for (const file of files) {
  const data = matter(await readFile(file, "utf8")).data;
  const slug = slugs[String(data.series || "")];
  const volume = Number(data.volume) || 1;
  const language = String(data.language || "english");
  if (!slug) { errors.push("Missing editorial slug for " + data.series + " (" + file + ")"); continue; }
  const route = "/stories/" + slug + "/volume-" + volume + (language === "english" || language === "en" ? "" : "/" + language);
  const canonical = "/stories/" + slug + "/volume-" + volume;
  if (seenRoutes.has(route)) errors.push("Duplicate edition route: " + route);
  seenRoutes.add(route);
  const output = resolve(dist, route.slice(1), "index.html");
  if (!(await exists(output))) errors.push("Missing generated edition route: " + route);
  else {
    const html = await readFile(output, "utf8");
    if (!html.includes('rel="canonical" href="' + origin + canonical + '"')) errors.push("Incorrect canonical tag for " + route);
    if (html.includes("{{") || html.includes("{%")) errors.push("Unresolved Liquid syntax in " + route);
  }
}
const required = [
  "index.html", "home/index.html", "library/index.html", "bookshelf/index.html", "statistics/index.html",
  "about/index.html", "coming-soon/index.html", "stories/your-name-epilogue/index.html", "404.html", "sitemap.xml", "_redirects"
];
for (const path of required) if (!(await exists(resolve(dist, path)))) errors.push("Missing required output: " + path);
for (const obsolete of ["reading-stats/index.html", "your-name-epilogue/index.html", "book"]) {
  if (await exists(resolve(dist, obsolete))) errors.push("Obsolete route still generated: " + obsolete);
}
const homeHtml = await readFile(resolve(dist, "index.html"), "utf8");
if (!homeHtml.includes('rel="canonical" href="' + origin + '/")')) errors.push("Homepage canonical URL is not the site root.");
const redirects = await readFile(resolve(dist, "_redirects"), "utf8");
for (const path of ["/home/ / 301", "/home / 301", "/home/index.html / 301", "/library/ /library 301", "/bookshelf/ /bookshelf 301", "/reading-stats/ /statistics 301", "/reading-guide/ /about 301", "/creator/ /about 301", "/editorial/ /about 301", "/your-name-epilogue/ /stories/your-name-epilogue 301"]) {
  if (!redirects.includes(path)) errors.push("Missing legacy redirect: " + path);
}
for (const file of files) {
  const data = matter(await readFile(file, "utf8")).data;
  const slug = slugs[String(data.series || "")];
  const volume = Number(data.volume) || 1;
  const language = String(data.language || "english");
  if (!slug) continue;
  const target = "/stories/" + slug + "/volume-" + volume + (language === "english" || language === "en" ? "" : "/" + language);
  const legacy = String(data.permalink || "");
  if (!redirects.includes(legacy + " " + target + " 301")) errors.push("Missing edition redirect: " + legacy);
}
const sitemap = await readFile(resolve(dist, "sitemap.xml"), "utf8");
if (sitemap.includes("/book/") || sitemap.includes("/home") || sitemap.includes("/reading-stats/")) errors.push("Sitemap contains a legacy URL.");
for (const route of ["/", "/library", "/bookshelf", "/statistics", "/about", "/coming-soon", ...[...seenRoutes].filter(route => !route.endsWith("/hinglish") && !route.endsWith("/banglish"))]) {
  const url = origin + route;
  if (!sitemap.includes(url)) errors.push("Sitemap is missing canonical URL: " + url);
}
if (errors.length) {
  console.error("Static output verification failed:");
  for (const error of errors) console.error(" - " + error);
  process.exitCode = 1;
} else {
  console.log("Static output verification passed: " + files.length + " edition routes, canonical pages, sitemap, and legacy redirects.");
}
