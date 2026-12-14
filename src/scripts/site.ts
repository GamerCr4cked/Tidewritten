const resumeCard = document.getElementById("readingResumeCard");
if (resumeCard) {
  try {
    const saved = JSON.parse(localStorage.getItem("tidewritten-reading-progress-v1") || "null");
    if (saved && saved.url && saved.title) {
      const story = document.getElementById("readingResumeStory");
      const chapter = document.getElementById("readingResumeChapter");
      const link = document.getElementById("readingResumeLink") as HTMLAnchorElement | null;
      if (story && chapter && link) {
        story.textContent = saved.title;
        chapter.textContent = saved.chapterTitle || "Continue from your last position";
        link.href = saved.url + "?resume=1";
        resumeCard.hidden = false;
        let hoverCloseTimer: number | undefined;
        resumeCard.addEventListener("pointerenter", event => {
          if (event.pointerType === "touch") return;
          window.clearTimeout(hoverCloseTimer);
          resumeCard.classList.add("is-hover-expanded");
        });
        resumeCard.addEventListener("pointerleave", event => {
          if (event.pointerType === "touch") return;
          window.clearTimeout(hoverCloseTimer);
          hoverCloseTimer = window.setTimeout(() => resumeCard.classList.remove("is-hover-expanded"), 180);
        });
        document.getElementById("readingResumeDismiss")?.addEventListener("click", () => {
          resumeCard.hidden = true;
        });
      }
    }
  } catch {
    // Keep the original layout usable if local reading history is unreadable.
  }
}

const themeButton = document.getElementById("themeToggle");
if (themeButton) {
  const paint = () => {
    const light = document.documentElement.getAttribute("data-theme") === "light";
    themeButton.innerHTML = '<span class="theme-toggle-icon" aria-hidden="true">' + (light ? "☼" : "◐") + "</span>";
    themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  paint();
  themeButton.addEventListener("click", () => {
    const light = document.documentElement.getAttribute("data-theme") === "light";
    if (light) {
      document.documentElement.removeAttribute("data-theme");
      try { localStorage.setItem("theme", "dark"); } catch {}
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      try { localStorage.setItem("theme", "light"); } catch {}
    }
    paint();
  });
}
