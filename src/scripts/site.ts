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
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", light ? "#f2fbfc" : "#07131d");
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


// Progressive reveal is applied only when IntersectionObserver is available.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll<HTMLElement>(
  ".home-section, .random-story-stage, .library-float-bar, .home-end-card, .novel-hero, .library-tools, .series-card, .bookshelf-hero, .bookshelf-backup, .bookshelf-book, .info-hero, .info-card, .info-section, .stats-card, .stats-section, .stats-privacy"
);
if (!reduceMotion && "IntersectionObserver" in window && revealTargets.length) {
  document.documentElement.classList.add("reveal-ready");
  revealTargets.forEach((element, index) => {
    element.dataset.reveal = "";
    element.style.setProperty("--reveal-order", String(index % 6));
  });
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        (entry.target as HTMLElement).classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
  revealTargets.forEach(element => observer.observe(element));
}

document.querySelectorAll<HTMLDetailsElement>(".mobile-nav").forEach(menu => {
  menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => { menu.open = false; }));
  document.addEventListener("click", event => {
    if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
  });
});
