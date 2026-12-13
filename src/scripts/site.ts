export {};
const root = document.documentElement;
const themeButton = document.querySelector<HTMLButtonElement>("#themeToggle");
const navButton = document.querySelector<HTMLButtonElement>(".mobile-nav-toggle");
const nav = document.querySelector<HTMLElement>("#primary-navigation");

const applyTheme = (theme: string) => {
  if (theme === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  themeButton?.setAttribute("aria-pressed", String(theme === "light"));
};
let currentTheme = "dark";
try {
  currentTheme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
} catch {}
applyTheme(currentTheme);
themeButton?.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  try { localStorage.setItem("theme", currentTheme); } catch {}
  applyTheme(currentTheme);
  document.dispatchEvent(new CustomEvent("tidewritten:theme-change"));
});

navButton?.addEventListener("click", () => {
  const open = navButton.getAttribute("aria-expanded") === "true";
  navButton.setAttribute("aria-expanded", String(!open));
  nav?.classList.toggle("is-open", !open);
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navButton?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("is-open");
}));

const resumeCard = document.querySelector<HTMLElement>("#readingResumeCard");
const resumeStory = document.querySelector<HTMLElement>("#readingResumeStory");
const resumeChapter = document.querySelector<HTMLElement>("#readingResumeChapter");
const resumeLink = document.querySelector<HTMLAnchorElement>("#readingResumeLink");
const resumeDismiss = document.querySelector<HTMLButtonElement>("#readingResumeDismiss");
const progressKey = "tidewritten-reading-progress-v1";
const renderResume = () => {
  if (!resumeCard || !resumeStory || !resumeChapter || !resumeLink) return;
  try {
    const record = JSON.parse(localStorage.getItem(progressKey) || "null");
    if (!record || typeof record.url !== "string" || !record.url.startsWith("/book/")) {
      resumeCard.hidden = true;
      return;
    }
    resumeStory.textContent = record.title || "Recently opened story";
    resumeChapter.textContent = record.chapterTitle || "Saved reading position";
    resumeLink.href = record.url + "?resume=1";
    resumeCard.hidden = false;
  } catch {
    resumeCard.hidden = true;
  }
};
renderResume();
document.addEventListener("tidewritten:reading-progress-change", renderResume);
window.addEventListener("storage", event => { if (event.key === progressKey) renderResume(); });
let closeTimer: number | undefined;
resumeCard?.addEventListener("pointerenter", event => {
  if (event.pointerType === "touch") return;
  window.clearTimeout(closeTimer);
  resumeCard.classList.add("is-hover-expanded");
});
resumeCard?.addEventListener("pointerleave", event => {
  if (event.pointerType === "touch") return;
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => resumeCard.classList.remove("is-hover-expanded"), 180);
});
resumeCard?.addEventListener("focusin", () => {
  window.clearTimeout(closeTimer);
  resumeCard.classList.add("is-hover-expanded");
});
resumeCard?.addEventListener("focusout", event => {
  if (!resumeCard.contains(event.relatedTarget as Node | null)) resumeCard.classList.remove("is-hover-expanded");
});
resumeDismiss?.addEventListener("click", () => { if (resumeCard) resumeCard.hidden = true; });
