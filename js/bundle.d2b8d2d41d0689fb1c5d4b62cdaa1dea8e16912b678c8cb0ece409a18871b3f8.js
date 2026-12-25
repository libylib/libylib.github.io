(() => {
  // ns-hugo-imp:C:\Users\lum\Documents\hugo\llmlib\themes\hudocs\assets\js\components\copy-clipboard.js
  var article = document.querySelector("article") || document.querySelector("main") || document.body;
  function addCopyButtons() {
    if (!article || !navigator || !navigator.clipboard) return;
    const i18nAttr = article.getAttribute("data-i18n");
    let i18n = {};
    if (i18nAttr) {
      try {
        i18n = JSON.parse(i18nAttr);
      } catch {
      }
    }
    const COPY_TEXT = i18n.copy || "Copy";
    const COPIED_TEXT = i18n.copied || "Copied!";
    const ERROR_TEXT = i18n.error || "Error";
    const clipboard = navigator.clipboard;
    const containers = article.querySelectorAll(".highlight");
    if (containers.length === 0) return;
    const templateButton = document.createElement("button");
    templateButton.className = "code-copy tooltip tooltip-start";
    templateButton.setAttribute("aria-label", COPY_TEXT);
    templateButton.innerHTML = '<svg viewBox="0 0 24 24" class="i i-copy"><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path><rect width="13" height="13" x="9" y="9" rx="2"></rect></svg>';
    containers.forEach((container) => {
      if (container.querySelector(".code-copy")) return;
      container.prepend(templateButton.cloneNode(true));
    });
    article.addEventListener("click", (e) => {
      const button = e.target.closest(".code-copy");
      if (!button) return;
      const container = button.closest(".highlight");
      if (!container) return;
      const code = container.querySelector(".lntable td:last-child code") || container.querySelector("pre > code");
      if (!code) return;
      let text = code.textContent;
      if (code.querySelector(".ln")) {
        const clone = code.cloneNode(true);
        clone.querySelectorAll(".ln").forEach((ln) => ln.remove());
        text = clone.textContent;
      }
      clearTimeout(button._copyTimeout);
      clipboard.writeText(text).then(() => {
        button.setAttribute("aria-label", COPIED_TEXT);
        button._copyTimeout = setTimeout(() => {
          button.setAttribute("aria-label", COPY_TEXT);
        }, 2e3);
      }).catch(() => {
        button.setAttribute("aria-label", ERROR_TEXT);
        button._copyTimeout = setTimeout(() => {
          button.setAttribute("aria-label", COPY_TEXT);
        }, 2e3);
      });
    });
  }
  addCopyButtons();

  // ns-hugo-imp:C:\Users\lum\Documents\hugo\llmlib\themes\hudocs\assets\js\components\outside.js
  var ACTIVE_CLASS = "is-active";
  var activeTrigger = null;
  var activeTarget = null;
  function deactivateAll(restoreFocus = false) {
    if (!activeTrigger && !activeTarget) return;
    const triggerToFocus = restoreFocus && activeTrigger ? activeTrigger : null;
    if (activeTrigger) {
      activeTrigger.classList.remove(ACTIVE_CLASS);
      activeTrigger.setAttribute("aria-expanded", "false");
      activeTrigger = null;
    }
    if (activeTarget) {
      activeTarget.classList.remove(ACTIVE_CLASS);
      activeTarget = null;
    }
    if (triggerToFocus) {
      triggerToFocus.focus();
    }
  }
  function initOutside() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-outside]");
      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) {
        deactivateAll(true);
        return;
      }
      if (trigger) {
        const target = document.getElementById(trigger.dataset.outside);
        if (!target) return;
        const wasActive = target === activeTarget || target.classList.contains(ACTIVE_CLASS);
        deactivateAll();
        if (!wasActive) {
          trigger.classList.add(ACTIVE_CLASS);
          trigger.setAttribute("aria-expanded", "true");
          target.classList.add(ACTIVE_CLASS);
          activeTrigger = trigger;
          activeTarget = target;
          const input = target.querySelector("input");
          if (input) input.focus();
        }
        return;
      }
      if (!activeTrigger && !activeTarget) return;
      const hitArea = activeTarget ? activeTarget.querySelector("[data-dialog]") || activeTarget : null;
      const clickedInside = hitArea && hitArea.contains(e.target) || activeTrigger && activeTrigger.contains(e.target);
      if (!clickedInside) {
        deactivateAll();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        deactivateAll(true);
        return;
      }
      if (e.key === "Tab" && activeTarget && (activeTarget.getAttribute("role") === "dialog" || activeTarget.querySelector("[data-dialog]"))) {
        const focusables = Array.from(activeTarget.querySelectorAll('a[href]:not([tabindex="-1"]), button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !activeTarget.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !activeTarget.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });
  }
  initOutside();

  // ns-hugo-imp:C:\Users\lum\Documents\hugo\llmlib\themes\hudocs\assets\js\components\scheme.js
  var STORAGE_KEY = "theme";
  var ACTIVE_CLASS2 = "is-active";
  var NO_TRANSITIONS = "no-transitions";
  var themeContainer = document.querySelector(".theme-handle");
  var mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  function getMode(pref) {
    if (pref === "light" || pref === "dark") return pref;
    return mediaQuery.matches ? "dark" : "light";
  }
  function syncUI(pref) {
    if (themeContainer) {
      themeContainer.querySelectorAll("[data-theme]").forEach((btn) => {
        const isSelected = btn.dataset.theme === pref;
        btn.classList.toggle(ACTIVE_CLASS2, isSelected);
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      });
    }
  }
  function applyTheme(pref) {
    const mode = getMode(pref);
    document.body.classList.add(NO_TRANSITIONS);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(mode);
    if (metaColorScheme) metaColorScheme.content = mode;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.classList.remove(NO_TRANSITIONS);
      });
    });
    syncUI(pref);
  }
  function getStorageItem(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }
  function setStorageItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
    }
  }
  function initTheme() {
    let preference = getStorageItem(STORAGE_KEY, "system");
    const mode = getMode(preference);
    if (!document.documentElement.classList.contains(mode)) {
      applyTheme(preference);
    } else {
      if (metaColorScheme) metaColorScheme.content = mode;
      syncUI(preference);
    }
    if (themeContainer) {
      themeContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-theme]");
        if (!btn) return;
        preference = btn.dataset.theme;
        setStorageItem(STORAGE_KEY, preference);
        applyTheme(preference);
      });
    }
    mediaQuery.addEventListener("change", () => {
      if (preference === "system") {
        applyTheme("system");
      }
    });
  }
  initTheme();

  // ns-hugo-imp:C:\Users\lum\Documents\hugo\llmlib\themes\hudocs\assets\js\components\search-loader.js
  function isEditing(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }
  function initSearchLoader() {
    const configEl = document.getElementById("search-config");
    const searchBox = document.getElementById("search-box");
    if (!configEl || !searchBox) return;
    let config;
    try {
      config = JSON.parse(configEl.textContent);
    } catch {
      return;
    }
    const { flexsearchUrl, searchUrl } = config || {};
    if (!searchUrl) return;
    let isLoading = false;
    let isLoaded = false;
    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    async function loadSearch() {
      if (isLoaded || isLoading) return;
      isLoading = true;
      try {
        if (flexsearchUrl && !window.FlexSearch) {
          await loadScript(flexsearchUrl);
        }
        await loadScript(searchUrl);
        isLoaded = true;
      } catch (err) {
        isLoading = false;
        console.error("Search load error:", err);
      }
    }
    function openSearch() {
      loadSearch();
      const searchToggle2 = document.querySelector(".search-toggle");
      if (searchToggle2) {
        searchToggle2.click();
      }
    }
    const searchToggle = document.querySelector(".search-toggle");
    if (searchToggle) {
      searchToggle.addEventListener("pointerenter", loadSearch, { once: true });
      searchToggle.addEventListener("focus", loadSearch, { once: true });
      searchToggle.addEventListener("click", loadSearch, { once: true });
    }
    searchBox.addEventListener("focusin", loadSearch, { once: true });
    document.addEventListener("keydown", (e) => {
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "/" && !isEditing(e.target)) {
        e.preventDefault();
        openSearch();
      }
    });
  }
  initSearchLoader();

  // ns-hugo-imp:C:\Users\lum\Documents\hugo\llmlib\themes\hudocs\assets\js\components\toc.js
  var TOC = document.querySelector(".toc");
  var DOCS = document.querySelector(".article-body");
  var VISIBLE_CLASS = "is-visible";
  function initToc() {
    if (!TOC || !DOCS) return;
    const headings = Array.from(DOCS.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]"));
    const tocLinks = TOC.querySelectorAll("a");
    if (!headings.length || !tocLinks.length) return;
    const tocToggle = TOC.querySelector(".toc-toggle");
    const tocCurrent = TOC.querySelector(".toc-current");
    const linkMap = /* @__PURE__ */ new Map();
    headings.forEach((heading) => {
      linkMap.set(heading, TOC.querySelector(`a[href="#${heading.id}"]`));
    });
    let headingTops = [];
    let currentActiveLink = null;
    let isClickScrolling = false;
    let clickTimeout = null;
    let ticking = false;
    let headerOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 0;
    let docHeight = 0;
    function updateHeadingTops() {
      docHeight = document.documentElement.scrollHeight;
      headingTops = headings.map((h) => ({
        heading: h,
        top: h.getBoundingClientRect().top + window.scrollY
      }));
    }
    function setActiveHeading(heading) {
      if (!heading) return;
      const activeLink = linkMap.get(heading);
      if (activeLink && activeLink !== currentActiveLink) {
        if (currentActiveLink) {
          currentActiveLink.classList.remove(VISIBLE_CLASS);
          currentActiveLink.removeAttribute("aria-current");
        }
        activeLink.classList.add(VISIBLE_CLASS);
        activeLink.setAttribute("aria-current", "location");
        currentActiveLink = activeLink;
        if (tocCurrent) tocCurrent.textContent = activeLink.textContent.trim();
      }
    }
    function updateActive() {
      if (isClickScrolling) return;
      const scrollY = window.scrollY;
      const scrollBottom = window.innerHeight + scrollY;
      if (scrollBottom >= docHeight - 10 && headingTops.length) {
        setActiveHeading(headingTops[headingTops.length - 1].heading);
        return;
      }
      const scrollPosition = scrollY + headerOffset;
      let activeHeading = null;
      for (let i = headingTops.length - 1; i >= 0; i--) {
        if (scrollPosition >= headingTops[i].top) {
          activeHeading = headingTops[i].heading;
          break;
        }
      }
      if (!activeHeading && headingTops.length) {
        activeHeading = headingTops[0].heading;
      }
      setActiveHeading(activeHeading);
    }
    function onScroll() {
      if (isClickScrolling) return;
      if (!ticking) {
        requestAnimationFrame(() => {
          updateActive();
          ticking = false;
        });
        ticking = true;
      }
    }
    TOC.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      isClickScrolling = true;
      clearTimeout(clickTimeout);
      if (currentActiveLink) {
        currentActiveLink.classList.remove(VISIBLE_CLASS);
        currentActiveLink.removeAttribute("aria-current");
      }
      link.classList.add(VISIBLE_CLASS);
      link.setAttribute("aria-current", "location");
      currentActiveLink = link;
      if (tocToggle && tocToggle.classList.contains("is-active")) {
        tocToggle.click();
      }
      const onScrollEnd = () => {
        isClickScrolling = false;
        clearTimeout(clickTimeout);
        window.removeEventListener("scrollend", onScrollEnd);
      };
      if ("onscrollend" in window) {
        window.addEventListener("scrollend", onScrollEnd, { once: true });
      }
      clickTimeout = setTimeout(onScrollEnd, 1e3);
    });
    updateHeadingTops();
    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      headerOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 0;
      updateHeadingTops();
      updateActive();
    }, { passive: true });
    window.addEventListener("load", updateHeadingTops, { once: true });
  }
  initToc();
})();
