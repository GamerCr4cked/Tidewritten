import { getRecord, setStatus, toggleFavorite, canWrite } from "./bookshelf";

const page = document.querySelector<HTMLElement>("[data-reader]");
if (!page) {
  // Reader modules are only loaded on book routes.
} else {
  const canonical = page.dataset.canonicalPath || location.pathname;
  const title = page.dataset.bookTitle || document.title;
  const root = document.documentElement;
  const story = document.querySelector<HTMLElement>("#story-content");
  const languageSelect = document.querySelector<HTMLSelectElement>("#languageSelect");
  const languageKey = "tidewritten-language:" + canonical;
  const preferenceKey = "tidewritten-reader-preferences-v1";
  const sizeKey = "tidewritten-reader-size";
  const progressKey = "tidewritten-reading-progress-v1";
  const statsKey = "tidewritten-reading-stats-v1";
  const buildVersion = document.querySelector<HTMLMetaElement>("meta[name=\"tidewritten-build\"]")?.content || "dev";
  const toolsToggle = document.querySelector<HTMLButtonElement>("#readerToolsToggle");
  toolsToggle?.addEventListener("click", () => {
    const open = toolsToggle.getAttribute("aria-expanded") === "true";
    toolsToggle.setAttribute("aria-expanded", String(!open));
    page.querySelector(".reader-tools")?.classList.toggle("is-open", !open);
  });
  const languageOptionNodes = [...document.querySelectorAll<HTMLAnchorElement>(".language-option")];
  const languageOptions = [...new Map(languageOptionNodes.map(option => {
    const language = option.dataset.language || "";
    return [language, {
      language,
      url: option.href,
      htmlLang: option.dataset.htmlLang || "en",
      label: option.dataset.languageLabel || option.textContent?.trim() || language
    }];
  })).values()];
  let activeLanguage = page.dataset.language || "english";

  const headings = () => story ? [...story.querySelectorAll<HTMLElement>("h2[id]")] : [];
  const chapterAtPosition = () => {
    const list = headings();
    let active = list[0] || null;
    for (const heading of list) {
      if (heading.getBoundingClientRect().top <= 170) active = heading;
      else break;
    }
    return active;
  };
  const preservePosition = () => {
    const heading = chapterAtPosition();
    return { scrollY, chapterId: heading?.id || "", headingOffset: heading?.getBoundingClientRect().top ?? 0 };
  };

  const updateText = (doc: Document, selector: string, targetSelector: string, fallback = "") => {
    const source = doc.querySelector(selector);
    const target = document.querySelector<HTMLElement>(targetSelector);
    if (!target) return;
    const translatedValue = source?.textContent?.trim() || "";
    const value = translatedValue || fallback;
    target.textContent = value;
    const section = target.closest<HTMLElement>("[data-presentation-section]");
    if (section) section.hidden = !value;
    if (target.id === "readerTagline") target.hidden = !value;
  };

  const readIllustrations = (doc: Document) => {
    try {
      const data = doc.querySelector<HTMLScriptElement>("#readerIllustrationData");
      const parsed = JSON.parse(data?.textContent || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const presentationFallbacks = {
    tagline: document.querySelector<HTMLElement>("#readerTagline")?.textContent || "",
    volumeNote: document.querySelector<HTMLElement>("#readerVolumeNote")?.textContent || "",
    seriesDescription: document.querySelector<HTMLElement>("#seriesDescription")?.textContent || "",
    synopsis: document.querySelector<HTMLElement>("#volumeSynopsis")?.textContent || "",
    authorNote: document.querySelector<HTMLElement>("#authorNote")?.textContent || "",
    closingNote: document.querySelector<HTMLElement>("#closingNote")?.textContent || "",
    coverAlt: document.querySelector<HTMLImageElement>("#volumeCover img")?.alt || "",
    illustrations: readIllustrations(document)
  };

  const renderIllustrations = (items: any[]) => {
    const gallery = document.querySelector<HTMLElement>("#supplementaryIllustrations");
    const galleryGrid = document.querySelector<HTMLElement>("#illustrationGalleryGrid");
    if (!gallery || !galleryGrid || !story) return;
    story.querySelectorAll("[data-tw-illustration]").forEach(node => node.remove());
    document.querySelectorAll("[data-tw-before-story]").forEach(node => node.remove());
    galleryGrid.replaceChildren();
    gallery.hidden = true;

    for (const item of items) {
      if (!item || typeof item.image !== "string" ||
          !item.image.startsWith("/assets/images/illustrations/") ||
          item.image.includes("..") || item.image.startsWith("//") ||
          typeof item.alt !== "string") continue;

      const figure = document.createElement("figure");
      figure.className = "story-illustration";
      figure.dataset.twIllustration = "true";
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.alt;
      image.loading = item.placement === "before-story" ? "eager" : "lazy";
      image.decoding = "async";
      figure.append(image);

      if (typeof item.caption === "string" && item.caption.trim()) {
        const caption = document.createElement("figcaption");
        caption.textContent = item.caption;
        figure.append(caption);
      }
      image.addEventListener("error", () => {
        figure.remove();
        gallery.hidden = galleryGrid.childElementCount === 0;
      });

      if (item.placement === "before-story") {
        figure.dataset.twBeforeStory = "true";
        story.before(figure);
        continue;
      }
      if (typeof item.placement === "string" && item.placement.startsWith("after-chapter:")) {
        const chapterId = item.placement.slice("after-chapter:".length);
        const list = headings();
        const index = list.findIndex(heading => heading.id === chapterId);
        if (index >= 0) {
          const next = list[index + 1];
          if (next) story.insertBefore(figure, next);
          else story.append(figure);
          continue;
        }
      }
      galleryGrid.append(figure);
      gallery.hidden = false;
    }
  };

  let languageRequest = 0;
  const setReaderLanguage = async (language: string, persist = true) => {
    const option = languageOptions.find(item => item.language === language);
    if (!option || !option.url || !story) return;
    const requestId = ++languageRequest;
    const position = preservePosition();
    if (persist) {
      try { localStorage.setItem(languageKey, language); } catch {}
    }
    if (language === activeLanguage) {
      if (languageSelect) languageSelect.value = language;
      languageOptionNodes.forEach(node => {
        const selected = node.dataset.language === language;
        node.classList.toggle("is-selected", selected);
        if (selected) node.setAttribute("aria-current", "page");
        else node.removeAttribute("aria-current");
      });
      return;
    }

    try {
      const fetchUrl = new URL(option.url, location.href);
      fetchUrl.searchParams.set("twv", buildVersion);
      const response = await fetch(fetchUrl.toString(), { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new Error("Edition request failed: " + response.status);
      const translated = new DOMParser().parseFromString(await response.text(), "text/html");
      const translatedStory = translated.querySelector("#story-content");
      if (!translatedStory) throw new Error("The selected edition has no story content.");
      if (requestId !== languageRequest) return;

      story.innerHTML = translatedStory.innerHTML;
      updateText(translated, "#readerTagline", "#readerTagline", presentationFallbacks.tagline);
      updateText(translated, "#seriesDescription", "#seriesDescription", presentationFallbacks.seriesDescription);
      updateText(translated, "#volumeSynopsis", "#volumeSynopsis", presentationFallbacks.synopsis);
      updateText(translated, "#authorNote", "#authorNote", presentationFallbacks.authorNote);
      updateText(translated, "#closingNote", "#closingNote", presentationFallbacks.closingNote);

      const sourceNote = translated.querySelector("#readerVolumeNote");
      const targetNote = document.querySelector<HTMLElement>("#readerVolumeNote");
      if (targetNote) targetNote.textContent = sourceNote?.textContent?.trim() || presentationFallbacks.volumeNote;

      const sourceCover = translated.querySelector<HTMLImageElement>("#volumeCover img");
      const targetCover = document.querySelector<HTMLImageElement>("#volumeCover img");
      if (sourceCover && targetCover) targetCover.alt = sourceCover.alt.trim() || presentationFallbacks.coverAlt;

      const label = document.querySelector<HTMLElement>("#readerEditionLabel");
      if (label) label.textContent = option.label + " edition";
      languageOptionNodes.forEach(node => {
        const selected = node.dataset.language === language;
        node.classList.toggle("is-selected", selected);
        if (selected) node.setAttribute("aria-current", "page");
        else node.removeAttribute("aria-current");
      });
      root.lang = option.htmlLang;
      page.dataset.language = language;
      activeLanguage = language;
      if (languageSelect) languageSelect.value = language;
      const translatedIllustrations = readIllustrations(translated);
      renderIllustrations(translatedIllustrations.length ? translatedIllustrations : presentationFallbacks.illustrations);

      requestAnimationFrame(() => {
        const restored = position.chapterId ? document.getElementById(position.chapterId) : null;
        if (restored) scrollTo({ top: scrollY + restored.getBoundingClientRect().top - position.headingOffset, behavior: "auto" });
        else scrollTo({ top: position.scrollY, behavior: "auto" });
        updateProgress();
        saveReadingProgress();
        updateCompletedChapters();
      });
    } catch (error) {
      if (requestId === languageRequest) {
        console.error("Could not load the selected Tidewritten edition.", error);
        location.assign(option.url);
      }
    }
  };

  // Direct translation URLs remain valid, but the visible URL is always the canonical English volume.
  if (location.pathname !== canonical) {
    history.replaceState(null, "", canonical + location.search + location.hash);
  }
  let preferredLanguage = activeLanguage;
  try {
    const saved = localStorage.getItem(languageKey);
    if (!saved && activeLanguage !== "english") localStorage.setItem(languageKey, activeLanguage);
    if (saved && languageOptions.some(item => item.language === saved)) preferredLanguage = saved;
  } catch {}
  if (languageSelect) languageSelect.value = activeLanguage;
  renderIllustrations(readIllustrations(document));
  const volumeCoverImage = document.querySelector<HTMLImageElement>("#volumeCover img");
  if (volumeCoverImage) {
    const showCoverFallback = () => {
      volumeCoverImage.closest(".volume-cover")?.classList.add("is-fallback");
      volumeCoverImage.hidden = true;
    };
    volumeCoverImage.addEventListener("error", showCoverFallback, { once: true });
    if (volumeCoverImage.complete && volumeCoverImage.naturalWidth === 0) showCoverFallback();
  }
  const languageReady = setReaderLanguage(preferredLanguage, false);
  languageSelect?.addEventListener("change", () => { void setReaderLanguage(languageSelect.value, true); });
  const closeLanguageMenus = () => {
    const menus: Array<[string, string]> = [["languageMenu", "translateToggle"], ["mobileLanguageMenu", "mobileTranslateToggle"]];
    menus.forEach(([menuId, buttonId]) => {
      const menu = document.getElementById(menuId);
      const button = document.getElementById(buttonId);
      if (menu) menu.hidden = true;
      button?.setAttribute("aria-expanded", "false");
    });
  };
  const wireLanguageMenu = (pickerId: string, buttonId: string, menuId: string) => {
    const picker = document.getElementById(pickerId);
    const button = document.getElementById(buttonId);
    const menu = document.getElementById(menuId);
    if (!picker || !button || !menu) return;
    button.addEventListener("click", () => {
      const opening = menu.hidden;
      closeLanguageMenus();
      menu.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));
    });
    document.addEventListener("click", event => {
      if (!picker.contains(event.target as Node)) {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
      }
    });
  };
  wireLanguageMenu("languagePicker", "translateToggle", "languageMenu");
  wireLanguageMenu("mobileLanguagePicker", "mobileTranslateToggle", "mobileLanguageMenu");
  languageOptionNodes.forEach(node => node.addEventListener("click", event => {
    event.preventDefault();
    const targetLanguage = node.dataset.language || "";
    void setReaderLanguage(targetLanguage, true);
    closeLanguageMenus();
    const mobileMenu = document.getElementById("mobileReaderMenu");
    const mobileButton = document.getElementById("mobileMenuToggle");
    if (mobileMenu) mobileMenu.hidden = true;
    mobileButton?.setAttribute("aria-expanded", "false");
  }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLanguageMenus();
  });
  const mobileMenuButton = document.getElementById("mobileMenuToggle");
  const mobileMenu = document.getElementById("mobileReaderMenu");
  mobileMenuButton?.addEventListener("click", () => {
    const opening = mobileMenu?.hidden ?? false;
    if (mobileMenu) mobileMenu.hidden = !opening;
    mobileMenuButton.setAttribute("aria-expanded", String(opening));
  });
  document.addEventListener("click", event => {
    const panel = document.querySelector(".reader-panel");
    if (mobileMenu && !mobileMenu.hidden && panel && !panel.contains(event.target as Node)) {
      mobileMenu.hidden = true;
      mobileMenuButton?.setAttribute("aria-expanded", "false");
    }
  });
  const settingsMenus = [...document.querySelectorAll<HTMLDetailsElement>(".reader-settings")];
  const closeSettings = (restoreFocus = false) => settingsMenus.forEach(menu => {
    if (!menu.open) return;
    menu.open = false;
    if (restoreFocus) menu.querySelector("summary")?.focus();
  });
  document.addEventListener("click", event => {
    settingsMenus.forEach(menu => { if (menu.open && !menu.contains(event.target as Node)) menu.open = false; });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSettings(true);
  });
  const themeButton = document.getElementById("themeToggle");
  const paintThemeButton = () => {
    if (!themeButton) return;
    const light = root.getAttribute("data-theme") === "light";
    themeButton.textContent = light ? "☾" : "☼";
    themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  paintThemeButton();
  themeButton?.addEventListener("click", () => {
    const light = root.getAttribute("data-theme") === "light";
    if (light) {
      root.removeAttribute("data-theme");
      try { localStorage.setItem("theme", "dark"); } catch {}
    } else {
      root.setAttribute("data-theme", "light");
      try { localStorage.setItem("theme", "light"); } catch {}
    }
    document.dispatchEvent(new CustomEvent("tidewritten:theme-change"));
    paintThemeButton();
  });

  type ReaderPreferences = { theme: string; accent: string; line: string; width: string };
  type RGB = [number, number, number];
  const defaultPreferences: ReaderPreferences = { theme: "ocean", accent: "default", line: "1.95", width: "720" };
  const allowed: Record<string, string[]> = {
    theme: ["ocean", "midnight", "pearl"],
    line: ["1.7", "1.85", "1.95", "2.15"],
    width: ["640", "720", "820", "920"]
  };
  let preferences: ReaderPreferences = { ...defaultPreferences };
  let size = 19;
  try {
    const stored = JSON.parse(localStorage.getItem(preferenceKey) || "null");
    if (stored && typeof stored === "object") {
      (["theme", "line", "width"] as const).forEach(key => {
        if (allowed[key]?.includes(String(stored[key]))) preferences[key] = String(stored[key]);
      });
      if (stored.accent === "default" || /^#[0-9a-f]{6}$/i.test(stored.accent)) preferences.accent = stored.accent;
    }
    size = Number(localStorage.getItem(sizeKey)) || 19;
  } catch {}

  const accents: Record<string, { dark: string; light: string }> = {
    ocean: { dark: "#8edbd4", light: "#087f91" },
    midnight: { dark: "#a8b9ff", light: "#536fc4" },
    pearl: { dark: "#e6bd79", light: "#9b6d2e" }
  };
  const parseHexColor = (value: string): RGB | null => {
    const match = /^#([0-9a-f]{6})$/i.exec(value || "");
    const hex = match?.[1];
    if (!hex) return null;
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  };
  const colorLuminance = (rgb: RGB) => {
    const channels: RGB = rgb.map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    }) as RGB;
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const contrastRatio = (first: RGB, second: RGB) => {
    const a = colorLuminance(first), b = colorLuminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const accentWithReadableContrast = (value: string) => {
    const source = parseHexColor(value);
    if (!source) return value;
    const styles = getComputedStyle(root);
    const backgrounds = ["--bg", "--panel"].map(name => parseHexColor(styles.getPropertyValue(name).trim())).filter((value): value is RGB => value !== null);
    if (!backgrounds.length) return value;
    const target = root.getAttribute("data-theme") === "light" ? 0 : 255;
    for (let step = 0; step <= 20; step++) {
      const amount = step / 20;
      const candidate = source.map(channel => Math.round(channel + (target - channel) * amount)) as RGB;
      if (backgrounds.every(background => contrastRatio(candidate, background) >= 4.5)) {
        return "#" + candidate.map(channel => channel.toString(16).padStart(2, "0")).join("");
      }
    }
    return "#" + source.map(channel => channel.toString(16).padStart(2, "0")).join("");
  };
  const syncPreferenceControls = () => {
    const accentSet = accents[preferences.theme] || { dark: "#8edbd4", light: "#087f91" };
    const defaultAccent = accentSet[root.getAttribute("data-theme") === "light" ? "light" : "dark"];
    document.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-reader-pref]").forEach(control => {
      const key = control.dataset.readerPref || "";
      if (key === "accent") control.value = preferences.accent === "default" ? defaultAccent : preferences.accent;
      else {
        const value = (preferences as Record<string, string>)[key];
        if (value !== undefined) control.value = value;
      }
    });
  };
  const applyPreferences = () => {
    root.setAttribute("data-reader-theme", preferences.theme);
    root.style.setProperty("--reader-size", Math.max(16, Math.min(25, size)) + "px");
    root.style.setProperty("--reader-line-height", preferences.line || "1.95");
    root.style.setProperty("--measure", (preferences.width || "720") + "px");
    root.style.setProperty("--reader-measure", (preferences.width || "720") + "px");
    if (preferences.accent === "default") {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--accent-subtle");
      root.style.removeProperty("--reader-accent");
    } else {
      const readableAccent = accentWithReadableContrast(preferences.accent);
      root.style.setProperty("--accent", readableAccent);
      root.style.setProperty("--accent-subtle", "color-mix(in srgb," + readableAccent + " 13%,transparent)");
      root.style.setProperty("--reader-accent", readableAccent);
    }
    syncPreferenceControls();
  };
  const savePreferences = () => {
    try { localStorage.setItem(preferenceKey, JSON.stringify(preferences)); } catch {}
  };
  applyPreferences();
  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-reader-pref]").forEach(control => {
    control.addEventListener("input", () => {
      const key = control.dataset.readerPref || "";
      const value = control.value;
      if (key === "accent") {
        if (!/^#[0-9a-f]{6}$/i.test(value)) return;
        preferences.accent = value;
      } else {
        const preferenceName = key as "theme" | "line" | "width";
        if (allowed[preferenceName]?.includes(value)) preferences[preferenceName] = value;
      }
      applyPreferences();
      savePreferences();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-size-change]").forEach(button => {
    button.addEventListener("click", () => {
      size = Math.max(16, Math.min(25, size + Number(button.dataset.sizeChange)));
      applyPreferences();
      try { localStorage.setItem(sizeKey, String(size)); } catch {}
    });
  });
  document.querySelectorAll("[data-reader-reset]").forEach(button => {
    button.addEventListener("click", () => {
      preferences = { ...defaultPreferences };
      size = 19;
      applyPreferences();
      savePreferences();
      try { localStorage.setItem(sizeKey, "19"); } catch {}
    });
  });
  document.addEventListener("tidewritten:theme-change", applyPreferences);

  const loadStats = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(statsKey) || "null");
      if (saved?.version === 2) return saved;
      if (saved?.version === 1) return {
        version: 2, totalReadingMs: Number(saved.totalReadingMs) || 0,
        chapters: {}, volumes: {}, activity: saved.activity || {}, chapterReadingMs: {}
      };
    } catch {}
    return { version: 2, totalReadingMs: 0, chapters: {}, volumes: {}, activity: {}, chapterReadingMs: {} };
  };
  const stats = loadStats();
  const saveStats = () => { try { localStorage.setItem(statsKey, JSON.stringify(stats)); } catch {} };
  const chapterWordCount = (heading: HTMLElement, next: HTMLElement | null) => {
    const range = document.createRange();
    range.setStartAfter(heading);
    if (next) range.setEndBefore(next);
    else if (story) range.setEnd(story, story.childNodes.length);
    return (range.toString().match(/\b[\w’'-]+\b/g) || []).length;
  };
  const completeChapter = (heading: HTMLElement, next: HTMLElement | null) => {
    const completed = stats.chapters[canonical] || (stats.chapters[canonical] = {});
    if (completed[heading.id]) return;
    const time = Number((stats.chapterReadingMs[canonical] || {})[heading.id]) || 0;
    const required = Math.max(15000, Math.min(90000, chapterWordCount(heading, next) / 220 * 60000 * 0.25));
    if (time < required) return;
    completed[heading.id] = { title: heading.textContent?.replace(/\s+/g, " ").trim(), completedAt: Date.now() };
    const all = headings();
    if (all.length && all.every(item => completed[item.id])) {
      stats.volumes[canonical] = {
        title, series: page.dataset.series, volume: Number(page.dataset.volume),
        completedAt: Date.now(), chapterCount: all.length
      };
    }
    saveStats();
  };
  function updateCompletedChapters() {
    const all = headings();
    all.forEach((heading, index) => {
      const next = all[index + 1];
      if (next && next.getBoundingClientRect().top <= Math.min(170, innerHeight * 0.22)) completeChapter(heading, next);
    });
    const last = all.at(-1);
    if (last && story && story.getBoundingClientRect().bottom <= innerHeight + 24) completeChapter(last, null);
  }

  let lastActivityAt = Date.now();
  let lastCheckpointAt = Date.now();
  ["pointerdown", "keydown", "touchstart", "wheel", "scroll"].forEach(type =>
    addEventListener(type, () => { lastActivityAt = Date.now(); }, { passive: true })
  );
  const checkpointReadingTime = () => {
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(15000, now - lastCheckpointAt));
    if (!document.hidden && document.hasFocus() && now - lastActivityAt <= 60000 && elapsed > 0) {
      const date = new Date(now);
      const day = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
      stats.totalReadingMs = (Number(stats.totalReadingMs) || 0) + elapsed;
      stats.activity[day] = (Number(stats.activity[day]) || 0) + elapsed;
      const heading = chapterAtPosition();
      if (heading) {
        const times = stats.chapterReadingMs[canonical] || (stats.chapterReadingMs[canonical] = {});
        times[heading.id] = (Number(times[heading.id]) || 0) + elapsed;
      }
      saveStats();
      updateCompletedChapters();
    }
    lastCheckpointAt = now;
  };
  window.setInterval(checkpointReadingTime, 15000);
  document.addEventListener("visibilitychange", () => { checkpointReadingTime(); lastCheckpointAt = Date.now(); });

  const saveReadingProgress = () => {
    try {
      const heading = chapterAtPosition();
      const record = {
        url: canonical, title, scrollY: Math.max(0, scrollY),
        chapterId: heading?.id || "",
        chapterTitle: heading?.textContent?.replace(/\s+/g, " ").trim() || "Reading",
        updatedAt: Date.now()
      };
      localStorage.setItem(progressKey, JSON.stringify(record));
      document.dispatchEvent(new CustomEvent("tidewritten:reading-progress-change", { detail: record }));
      const previous = JSON.parse(localStorage.getItem("readingHistory") || "[]");
      const history = Array.isArray(previous) ? previous.filter(item => item.url !== canonical) : [];
      history.unshift({ slug: canonical.split("/").filter(Boolean).pop() || "", url: canonical, title, time: Date.now() });
      localStorage.setItem("readingHistory", JSON.stringify(history.slice(0, 5)));
    } catch {}
  };
  let saveTimer: number;
  addEventListener("scroll", () => {
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => { saveReadingProgress(); updateCompletedChapters(); }, 350);
  }, { passive: true });
  addEventListener("resize", () => {
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveReadingProgress, 350);
  }, { passive: true });
  addEventListener("pagehide", () => { checkpointReadingTime(); saveReadingProgress(); updateCompletedChapters(); });

  const restorePosition = () => {
    if (new URLSearchParams(location.search).get("resume") !== "1") return;
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey) || "null");
      if (saved?.url === canonical) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const target = Math.min(
            Math.max(0, Number(saved.scrollY) || 0),
            Math.max(0, document.documentElement.scrollHeight - innerHeight)
          );
          const previousBehavior = document.documentElement.style.scrollBehavior;
          document.documentElement.style.scrollBehavior = "auto";
          window.scrollTo(0, target);
          requestAnimationFrame(() => {
            document.documentElement.style.scrollBehavior = previousBehavior;
            window.setTimeout(saveReadingProgress, 500);
          });
        }));
      }
    } catch {}
  };
  void languageReady.then(() => { restorePosition(); });

  const paintBookshelf = () => {
    const record = getRecord(canonical);
    const status = document.querySelector<HTMLSelectElement>("#readerStatus");
    const favorite = document.querySelector<HTMLButtonElement>("#readerFavorite");
    const warning = document.querySelector<HTMLElement>("#readerBookshelfUnavailable");
    if (status) status.value = record.status || "";
    if (favorite) {
      favorite.textContent = record.favorite ? "★ Favorited" : "☆ Add to favorites";
      favorite.setAttribute("aria-pressed", String(record.favorite));
    }
    if (warning) warning.hidden = canWrite();
  };
  document.querySelector<HTMLSelectElement>("#readerStatus")?.addEventListener("change", event => {
    setStatus(canonical, (event.currentTarget as HTMLSelectElement).value);
    paintBookshelf();
  });
  document.querySelector("#readerFavorite")?.addEventListener("click", () => { toggleFavorite(canonical); paintBookshelf(); });
  paintBookshelf();

  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, Math.round(scrollY / max * 100))) : 100;
    document.querySelectorAll<HTMLElement>("[data-reading-percent], #readingPercentage, #mobileReadingPercentage, #mobileProgress").forEach(node => node.textContent = percent + "%");
    document.querySelectorAll<HTMLElement>("[data-reading-fill], #readingProgressFill, #mobileReadingProgressFill").forEach(node => node.style.width = percent + "%");
  }
  addEventListener("scroll", updateProgress, { passive: true });
  addEventListener("resize", updateProgress);
  updateProgress();
}