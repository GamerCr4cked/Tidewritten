import matter from "gray-matter";

export type Illustration = { image: string; alt: string; caption?: string; placement?: string };
export type Edition = {
  file: string;
  legacyUrl: string;
  url: string;
  canonicalUrl: string;
  storySlug: string;
  language: string;
  languageLabel: string;
  htmlLang: string;
  title: string;
  bookTitle: string;
  series: string;
  volume: number;
  cover: string;
  coverAlt: string;
  genre: string;
  tagline: string;
  synopsis: string;
  seriesDescription: string;
  authorNote: string;
  readingNote: string;
  closingNote: string;
  contentUpdated: string;
  publicationStatus: string;
  illustrations: Illustration[];
  content: string;
  wordCount: number;
};

const modules = import.meta.glob("../content/editions/**/*.html", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

// Editorial URL slugs are intentionally independent of source-content filenames.
const STORY_SLUGS: Record<string, string> = {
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

const str = (value: unknown, fallback = "") => typeof value === "string" ? value.trim() : fallback;
const routeFor = (storySlug: string, volume: number, language: string) =>
  "/stories/" + storySlug + "/volume-" + volume + (language === "english" || language === "en" ? "" : "/" + language);

const parse = (file: string, raw: string): Edition => {
  const parsed = matter(raw);
  const data = parsed.data as Record<string, unknown>;
  const legacyUrl = str(data.permalink);
  if (!legacyUrl.startsWith("/book/")) throw new Error("Invalid story permalink: " + file);
  const series = str(data.series, str(data.title, "Standalone"));
  const storySlug = STORY_SLUGS[series];
  if (!storySlug) throw new Error("Missing editorial story slug for series: " + series);
  const language = str(data.language, "english");
  const volume = Number(data.volume) || 1;
  const content = parsed.content.trim();
  const illustrations = Array.isArray(data.illustrations)
    ? data.illustrations.filter((item: any) => item && typeof item.image === "string" && typeof item.alt === "string")
      .map((item: any) => ({ image: item.image, alt: item.alt, caption: typeof item.caption === "string" ? item.caption : "", placement: typeof item.placement === "string" ? item.placement : "" }))
    : [];
  const url = routeFor(storySlug, volume, language);
  const canonicalUrl = routeFor(storySlug, volume, "english");
  return {
    file, legacyUrl, url, canonicalUrl, storySlug, language,
    languageLabel: str(data.language_label, language === "english" || language === "en" ? "English" : language === "hinglish" ? "Hinglish" : "Banglish"),
    htmlLang: str(data.html_lang, language === "hinglish" ? "hi-Latn" : language === "banglish" ? "bn-Latn" : "en"),
    title: str(data.title, str(data.book_title, "Untitled")),
    bookTitle: str(data.book_title, str(data.title, "Untitled")),
    series, volume, cover: str(data.cover_image), coverAlt: str(data.cover_alt),
    genre: str(data.genre), tagline: str(data.tagline), synopsis: str(data.synopsis),
    seriesDescription: str(data.series_description), authorNote: str(data.author_note),
    readingNote: str(data.reading_note, "A light-novel edition"), closingNote: str(data.closing_note, "End of volume."),
    contentUpdated: str(data.content_updated), publicationStatus: str(data.publication_status),
    illustrations, content,
    wordCount: (content.replace(/<[^>]+>/g, " ").match(/[\p{L}\p{N}’'-]+/gu) || []).length
  };
};

const normalizePath = (value: string) => value.replace(/\/$/, "");
let cache: Edition[] | undefined;
export const getEditions = () => {
  if (cache) return cache;
  const editions = Object.entries(modules).map(([file, raw]) => parse(file, raw));
  const routeMap = new Map(editions.map(edition => [normalizePath(edition.legacyUrl), edition.url]));
  const normalizeLinks = (source: string) => source.replace(/\{\{\s*(['"])(.*?)\1\s*\|\s*relative_url\s*\}\}/g, (_match, _quote, path) => {
    const oldPath = normalizePath(String(path).trim());
    return routeMap.get(oldPath) || String(path).trim();
  });
  editions.forEach(edition => { edition.content = normalizeLinks(edition.content); });
  const seen = new Map<string, string>();
  for (const edition of editions) {
    const existing = seen.get(edition.url);
    if (existing) throw new Error("Duplicate public edition route " + edition.url + " in " + existing + " and " + edition.file);
    seen.set(edition.url, edition.file);
  }
  cache = editions.sort((a, b) => a.series.localeCompare(b.series) || a.volume - b.volume || a.language.localeCompare(b.language));
  return cache;
};
export const getEnglishBooks = () => getEditions().filter(edition => edition.language === "english" || edition.language === "en");
export const getEditionsForBook = (url: string) => getEditions().filter(edition => edition.canonicalUrl === url || edition.url === url);
export const getLegacyRedirects = () => getEditions().map(edition => ({ from: edition.legacyUrl, to: edition.url }));
export const getSeries = () => {
  const map = new Map<string, Edition[]>();
  for (const book of getEnglishBooks()) map.set(book.series, [...(map.get(book.series) || []), book]);
  return [...map].map(([name, books]) => {
    books.sort((a, b) => a.volume - b.volume);
    const note = books.map(book => book.readingNote.toLowerCase()).join(" ");
    const status = books.length === 1 && note.includes("standalone") ? "Standalone" : note.includes("final volume") ? "Completed" : "Status not set";
    return {
      name, books, description: books.find(book => book.seriesDescription)?.seriesDescription || "",
      cover: books.find(book => book.cover)?.cover || "", coverAlt: books.find(book => book.cover)?.coverAlt || "",
      languages: [...new Set(books.flatMap(book => getEditionsForBook(book.url).map(edition => edition.language)))],
      genres: [...new Set(books.flatMap(book => book.genre.split("·").map(genre => genre.trim()).filter(Boolean)))],
      status, updated: books.map(book => book.contentUpdated).filter(Boolean).sort().at(-1) || "",
      search: [name, ...books.flatMap(book => [book.title, book.synopsis, book.tagline, book.genre])].join(" ").toLocaleLowerCase()
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
};
export function getPresentation(edition: Edition) {
  const canonical = getEnglishBooks().find(book => book.url === edition.canonicalUrl) || edition;
  const first = getEnglishBooks().filter(book => book.series === edition.series).sort((a, b) => a.volume - b.volume)[0] || canonical;
  return {
    cover: edition.cover || canonical.cover || first.cover, coverAlt: edition.coverAlt || canonical.coverAlt || first.coverAlt,
    seriesDescription: edition.seriesDescription || canonical.seriesDescription || first.seriesDescription,
    synopsis: edition.synopsis || canonical.synopsis, authorNote: edition.authorNote || canonical.authorNote,
    illustrations: edition.illustrations.length ? edition.illustrations : canonical.illustrations,
    tagline: edition.tagline || canonical.tagline, genre: edition.genre || canonical.genre,
    readingNote: edition.readingNote || canonical.readingNote, closingNote: edition.closingNote || canonical.closingNote
  };
}
