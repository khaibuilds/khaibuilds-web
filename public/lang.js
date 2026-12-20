/* Enhance language choice, mobile navigation and email copy without inline scripts. */
(() => {
  const STORAGE_KEY = "khaibuilds.locale";
  const HINT_KEY = "khaibuilds.languageHintDismissed";
  const currentLang = document.documentElement.lang === "vi" ? "vi" : "en";

  /** @param {"localStorage" | "sessionStorage"} storageName
   *  @param {string} key
   */
  const getStored = (storageName, key) => {
    try { return window[storageName].getItem(key); } catch { return null; }
  };
  document.querySelectorAll("[data-language-switch]").forEach((link) => {
    link.addEventListener("click", () => {
      const target = link.getAttribute("data-language-switch");
      if (target === "en" || target === "vi") {
        try { localStorage.setItem(STORAGE_KEY, target); } catch { /* Storage is optional. */ }
      }
    });
  });

  const preferred = getStored("localStorage", STORAGE_KEY);
  const dismissed = getStored("sessionStorage", HINT_KEY);
  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
  const firstSupported = browserLanguages.find((language) => /^(en|vi)(?:-|$)/i.test(language)) || "en";
  const browserSuggestsVi = /^vi(?:-|$)/i.test(firstSupported);
  const targetLang = (preferred === "en" || preferred === "vi")
    ? preferred
    : (browserSuggestsVi ? "vi" : "en");
  const notice = document.getElementById("language-suggestion");
  if (notice && !dismissed && targetLang !== currentLang) notice.hidden = false;

  document.getElementById("dismiss-language")?.addEventListener("click", () => {
    if (notice) notice.hidden = true;
    try { sessionStorage.setItem(HINT_KEY, "1"); } catch { /* Dismissal still works. */ }
  });

  /** @type {HTMLDetailsElement | null} */
  const mobileNav = document.querySelector("details.mobile-nav");
  if (mobileNav) {
    document.addEventListener("focusin", (event) => {
      if (event.target instanceof Node && !mobileNav.contains(event.target)) mobileNav.open = false;
    });
    document.addEventListener("pointerdown", (event) => {
      if (mobileNav.open && event.target instanceof Node && !mobileNav.contains(event.target)) {
        mobileNav.open = false;
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav.open) {
        mobileNav.open = false;
        mobileNav.querySelector("summary")?.focus();
      }
    });
  }

  const cleaner = document.getElementById("cleaner");
  if (cleaner) {
    const initialSource = document.getElementById("source-list");
    const result = document.getElementById("clean-list");
    const copy = document.getElementById("copy-list");
    const status = document.getElementById("list-status");
    const error = document.getElementById("list-error");
    const vi = currentLang === "vi";
    if (initialSource instanceof HTMLTextAreaElement && result instanceof HTMLTextAreaElement &&
        copy instanceof HTMLButtonElement && status && error) {
      let source = initialSource;
      let revision = 0;
      // Native maxlength truncates pasted data before the input handler can inspect it.
      const limit = Number(source.dataset.limit);
      const refresh = () => {
        revision++;
        const text = source.value;
        // Count Unicode code points. Only expand strings near the boundary.
        const tooLong = text.length > 2 * limit || (text.length > limit && [...text].length > limit);
        error.hidden = !tooLong;
        source.setAttribute("aria-invalid", String(tooLong));
        if (tooLong) {
          result.value = "";
          copy.disabled = true;
          status.textContent = "";
          return;
        }
        const items = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const unique = [...new Set(items)];
        result.value = unique.join("\n");
        copy.disabled = !unique.length;
        status.textContent = vi ? unique.length + " dòng sau khi lọc" : unique.length + (unique.length === 1 ? " unique line" : " unique lines");
      };
      cleaner.addEventListener("input", event => {
        if (event.target === source) refresh();
      });
      cleaner.querySelector("#reset-list")?.addEventListener("click", () => {
        // Assigning .value alone lets native Undo replay old edits against the sample.
        // A fresh editing host starts a new history without trapping Undo or Redo.
        const fresh = source.cloneNode(true);
        if (!(fresh instanceof HTMLTextAreaElement)) return;
        fresh.value = fresh.defaultValue;
        source.replaceWith(fresh);
        source = fresh;
        refresh();
        source.focus();
      });
      copy.addEventListener("click", async () => {
        const value = result.value;
        if (!value || !error.hidden) return;
        const copiedRevision = revision;
        try {
          await navigator.clipboard.writeText(value);
          if (revision === copiedRevision) status.textContent = vi ? "Đã chép kết quả." : "Result copied.";
        } catch {
          if (revision !== copiedRevision) return;
          result.focus();
          result.select();
          status.textContent = vi ? "Hãy sao chép phần đã chọn." : "Copy the selected text manually.";
        }
      });
      refresh();
      cleaner.hidden = false;
    }
  }

  document.querySelectorAll("[data-copy-email]").forEach((button) => {
    button.removeAttribute("hidden");
    button.addEventListener("click", async () => {
      const status = button.closest(".contact-panel")?.querySelector("[data-copy-status]");
      // Literal is assembled in local JS so Cloudflare HTML email obfuscation cannot alter it.
      const email = ["hi", "khaibuilds.com"].join("@");
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = currentLang === "vi" ? "Đã sao chép địa chỉ email." : "Email address copied.";
      } catch {
        if (status) status.textContent = currentLang === "vi"
          ? "Không thể sao chép. Hãy chọn địa chỉ email ở trên."
          : "Unable to copy. Please select the email address above.";
      }
    });
  });
})();
