import { readdir, readFile, access } from "node:fs/promises";
import { resolve, relative, join } from "node:path";
import matter from "gray-matter";

const root = resolve("src/content/editions");
const publicRoot = resolve("public");
const errors = [];
const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(full);
  }
}
const exists = async path => { try { await access(path); return true; } catch { return false; } };
const normalizeLinks = text => text.replace(/\{\{\s*(['"])(.*?)\1\s*\|\s*relative_url\s*\}\}/g, (_m, _q, path) => {
  const value = String(path).trim();
  return value.startsWith("/book/") ? value.replace(/\/?$/, "/") : value;
});
await walk(root);
const editions = [];
const seenRoutes = new Map();
for (const file of files) {
  const raw = await readFile(file, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  if (!match) { errors.push(relative(process.cwd(), file) + ": missing YAML front matter"); continue; }
  const keys = new Set();
  for (const line of match[1].split(/\r?\n/)) {
    const key = line.match(/^([A-Za-z_][A-Za-z0-9_-]*):(?:\s|$)/)?.[1];
    if (!key) continue;
    if (keys.has(key)) errors.push(relative(process.cwd(), file) + ": duplicate front-matter key " + key);
    keys.add(key);
  }
  let data;
  try { data = matter(raw).data; }
  catch (error) { errors.push(relative(process.cwd(), file) + ": " + error.message); continue; }
  const body = normalizeLinks(raw.slice(match[0].length));
  const path = relative(root, file).split("\\").join("/");
  const language = data.language || "english";
  const permalink = data.permalink;
  if (typeof permalink !== "string" || !permalink.startsWith("/book/") || !permalink.endsWith("/")) {
    errors.push(relative(process.cwd(), file) + ": invalid or non-canonical permalink");
  } else if (seenRoutes.has(permalink)) {
    errors.push(relative(process.cwd(), file) + ": duplicate permalink also used by " + seenRoutes.get(permalink));
  } else seenRoutes.set(permalink, relative(process.cwd(), file));
  if (/\{\{|\{%/.test(body)) errors.push(relative(process.cwd(), file) + ": unresolved Liquid template syntax remains in story body");
  const chapterIds = [...body.matchAll(/<h2\b[^>]*\bid=["']([^"']+)["']/gi)].map(x => x[1]);
  if (new Set(chapterIds).size !== chapterIds.length) errors.push(relative(process.cwd(), file) + ": duplicate chapter heading IDs");
  if (!body.trim()) errors.push(relative(process.cwd(), file) + ": empty story body");
  if (data.cover_image) {
    const coverPath = resolve(publicRoot, String(data.cover_image).replace(/^\/+/, ""));
    if (!(await exists(coverPath))) errors.push(relative(process.cwd(), file) + ": missing cover asset " + data.cover_image);
  }
  editions.push({ file, path, data, language, permalink });
}
const english = editions.filter(x => x.language === "english" || x.language === "en");
const englishPaths = new Set(english.map(x => x.permalink));
for (const edition of editions.filter(x => x.language !== "english" && x.language !== "en")) {
  if (typeof edition.data.translation_of !== "string") errors.push(relative(process.cwd(), edition.file) + ": translation missing translation_of");
  else if (!englishPaths.has(edition.data.translation_of)) errors.push(relative(process.cwd(), edition.file) + ": translation_of does not resolve to an English edition");
}
if (english.length === 0) errors.push("No English editions were discovered.");
if (errors.length) {
  console.error("Tidewritten content audit failed:");
  for (const error of errors) console.error(" - " + error);
  process.exitCode = 1;
} else {
  const counts = editions.reduce((result, item) => { result[item.language] = (result[item.language] || 0) + 1; return result; }, {});
  console.log("Tidewritten content audit passed.");
  console.log(editions.length + " editions; " + english.length + " English canonical volumes.");
  console.log("Language inventory: " + Object.entries(counts).map(([key, value]) => key + "=" + value).join(", "));
  console.log(seenRoutes.size + " unique public story routes; cover and chapter ID checks passed.");
}