const FORMAT = "tidewritten-browser-backup";
const VERSION = 1;
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const FIXED_KEYS = new Set([
  "tidewritten-personal-bookshelf-v1",
  "tidewritten-reading-progress-v1",
  "tidewritten-reading-stats-v1",
  "tidewritten-reader-preferences-v1",
  "tidewritten-reader-size",
  "readingHistory",
  "theme"
]);
const LANGUAGE_PREFIX = "tidewritten-language:";
const LANGUAGES = new Set(["english", "hinglish", "banglish"]);

function isPlainObject(value: unknown): value is Record<string, any> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
function validateStoredValue(key: string, raw: unknown): raw is string {
  if (typeof raw !== "string" || raw.length > MAX_FILE_BYTES) return false;
  if (key === "theme") return raw === "dark" || raw === "light";
  if (key === "tidewritten-reader-size") {
    const size = Number(raw);
    return Number.isInteger(size) && size >= 16 && size <= 25;
  }
  if (key.startsWith(LANGUAGE_PREFIX)) {
    return /^\/stories\/[a-z0-9-]+\/volume-[1-9][0-9]*$/.test(key.slice(LANGUAGE_PREFIX.length)) && LANGUAGES.has(raw);
  }
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return false; }
  if (key === "tidewritten-personal-bookshelf-v1") {
    if (!isPlainObject(value) || value.version !== 1 || !isPlainObject(value.books)) return false;
    return Object.entries(value.books).every(([path, record]) =>
      path.startsWith("/") && isPlainObject(record)
      && (record.status === null || ["want-to-read", "currently-reading", "completed"].includes(record.status))
      && typeof record.favorite === "boolean"
      && (record.updatedAt === undefined || Number.isFinite(Number(record.updatedAt)))
    );
  }
  if (key === "tidewritten-reading-progress-v1") {
    return value === null || (isPlainObject(value) && typeof value.url === "string" && /^\/stories\/[a-z0-9-]+\/volume-[1-9][0-9]*$/.test(value.url)
      && typeof value.title === "string" && Number.isFinite(Number(value.scrollY)));
  }
  if (key === "tidewritten-reading-stats-v1") {
    if (!isPlainObject(value) || ![1, 2].includes(value.version)
      || !Number.isFinite(Number(value.totalReadingMs))) return false;
    if (value.version === 1) return value.activity === undefined || isPlainObject(value.activity);
    return isPlainObject(value.chapters) && isPlainObject(value.volumes)
      && isPlainObject(value.activity) && isPlainObject(value.chapterReadingMs);
  }
  if (key === "tidewritten-reader-preferences-v1") {
    return isPlainObject(value)
      && ["ocean", "midnight", "pearl"].includes(value.theme)
      && ["1.7", "1.85", "1.95", "2.15"].includes(String(value.line))
      && ["640", "720", "820", "920"].includes(String(value.width))
      && (value.accent === "default" || /^#[0-9a-f]{6}$/i.test(value.accent));
  }
  if (key === "readingHistory") {
    return Array.isArray(value) && value.length <= 100
      && value.every(item => isPlainObject(item) && typeof item.url === "string" && /^\/stories\/[a-z0-9-]+\/volume-[1-9][0-9]*$/.test(item.url));
  }
  return false;
}
function isSupportedKey(key: string): boolean {
  return FIXED_KEYS.has(key) || key.startsWith(LANGUAGE_PREFIX);
}
function setStatus(message: string, error = false) {
  const status = document.getElementById("readingDataStatus");
  if (status) {
    status.textContent = message;
    status.setAttribute("data-state", error ? "error" : "success");
  }
}
function collectBackup() {
  const data: Record<string, string> = {};
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key || !isSupportedKey(key)) continue;
    const value = localStorage.getItem(key);
    if (value !== null && validateStoredValue(key, value)) data[key] = value;
  }
  return { format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), data };
}
function exportBackup() {
  try {
    const backup = collectBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tidewritten-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Backup exported. Keep the JSON file somewhere safe; it contains your private reading history and preferences.");
  } catch {
    setStatus("The backup could not be created. Check browser storage permissions and try again.", true);
  }
}
async function importBackup(file: File) {
  if (file.size > MAX_FILE_BYTES) {
    setStatus("This backup is larger than the 2 MB safety limit.", true);
    return;
  }
  let parsed: any;
  try { parsed = JSON.parse(await file.text()); }
  catch {
    setStatus("That file is not valid JSON. No browser data was changed.", true);
    return;
  }
  if (!isPlainObject(parsed) || parsed.format !== FORMAT || parsed.version !== VERSION || !isPlainObject(parsed.data)) {
    setStatus("This is not a supported Tidewritten backup. No browser data was changed.", true);
    return;
  }
  const entries = Object.entries(parsed.data) as [string, unknown][];
  if (entries.length > 250 || !entries.every(([key, value]) => isSupportedKey(key) && validateStoredValue(key, value))) {
    setStatus("The backup contains unsupported or invalid data. Nothing was imported.", true);
    return;
  }
  const totalBytes = entries.reduce((sum, [key, value]) => sum + key.length + String(value).length, 0);
  if (totalBytes > MAX_FILE_BYTES) {
    setStatus("The backup data exceeds the supported size. Nothing was imported.", true);
    return;
  }
  if (!window.confirm("Restore this Tidewritten backup? It will replace Tidewritten's saved data on this browser, but will not change unrelated website storage.")) return;

  const previous = new Map<string, string>();
  const currentKeys: string[] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key && isSupportedKey(key)) {
      currentKeys.push(key);
      const value = localStorage.getItem(key);
      if (value !== null) previous.set(key, value);
    }
  }
  try {
    currentKeys.forEach(key => localStorage.removeItem(key));
    entries.forEach(([key, value]) => localStorage.setItem(key, value as string));
    setStatus("Reading data restored. Reloading this page to apply the imported bookshelf and preferences…");
    window.setTimeout(() => window.location.reload(), 350);
  } catch {
    try {
      currentKeys.forEach(key => localStorage.removeItem(key));
      previous.forEach((value, key) => localStorage.setItem(key, value));
    } catch {
      setStatus("Import failed and automatic rollback was incomplete. Close other tabs using this site and check available browser storage.", true);
      return;
    }
    setStatus("Import failed because browser storage is full or unavailable. Your previous Tidewritten data has been restored.", true);
  }
}
const exportButton = document.getElementById("exportReadingData");
const importButton = document.getElementById("importReadingData");
const fileInput = document.getElementById("readingDataFile") as HTMLInputElement | null;
exportButton?.addEventListener("click", exportBackup);
importButton?.addEventListener("click", () => fileInput?.click());
fileInput?.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) void importBackup(file);
  fileInput.value = "";
});
