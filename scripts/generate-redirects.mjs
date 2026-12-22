import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

const root = process.cwd();
const editionsRoot = join(root, "src/content/editions");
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
const redirects = new Map();
const add = (from, to) => {
  if (from !== to) redirects.set(from, to);
};
const staticRoutes = [
  ["/home/", "/"], ["/home/index.html", "/"], ["/library/", "/library"], ["/library/index.html", "/library"], ["/bookshelf/", "/bookshelf"], ["/bookshelf/index.html", "/bookshelf"],
  ["/reading-stats/", "/statistics"], ["/reading-stats/index.html", "/statistics"],
  ["/about/", "/about"], ["/about/index.html", "/about"], ["/coming-soon/", "/coming-soon"], ["/coming-soon/index.html", "/coming-soon"],
  ["/reading-guide/", "/about"], ["/reading-guide/index.html", "/about"], ["/creator/", "/about"], ["/creator/index.html", "/about"], ["/editorial/", "/about"], ["/editorial/index.html", "/about"], ["/your-name-epilogue/", "/stories/your-name-epilogue"], ["/your-name-epilogue/index.html", "/stories/your-name-epilogue"]
];
for (const [from, to] of staticRoutes) {
  add(from, to);
  if (from.endsWith("/")) add(from.slice(0, -1), to);
}
const walk = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  const path = join(directory, entry.name);
  return entry.isDirectory() ? walk(path) : entry.isFile() && entry.name.endsWith(".html") ? [path] : [];
});
for (const file of walk(editionsRoot)) {
  const data = matter(readFileSync(file, "utf8")).data;
  const legacy = typeof data.permalink === "string" ? data.permalink.trim() : "";
  const series = typeof data.series === "string" ? data.series.trim() : "";
  const slug = slugs[series];
  const volume = Number(data.volume) || 1;
  const language = String(data.language || "english").trim();
  if (!legacy.startsWith("/book/") || !slug) throw new Error("Cannot map legacy edition route: " + file);
  const target = "/stories/" + slug + "/volume-" + volume + (language === "english" || language === "en" ? "" : "/" + language);
  add(legacy, target);
  add(legacy.replace(/\/$/, ""), target);
  add(legacy.replace(/\/$/, "/index.html"), target);
}
const output = [...redirects].map(([from, to]) => from + " " + to + " 301").join("\n") + "\n";
writeFileSync(join(root, "dist/_redirects"), output);
console.log("Generated " + redirects.size + " permanent redirects.");
