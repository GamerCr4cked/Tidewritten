import { getEnglishBooks } from "../lib/catalog";
const origin = "https://tidewritten.gcr4cked.dpdns.org";
const paths = ["/", "/library", "/bookshelf", "/statistics", "/about", "/coming-soon", "/reading-guide", "/creator", "/editorial", "/stories/your-name-epilogue", ...getEnglishBooks().map(book => book.url)];
const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
export function GET() {
  const urls = [...new Set(paths)].map(path => "<url><loc>" + escapeXml(new URL(path, origin).toString()) + "</loc></url>").join("");
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>";
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}