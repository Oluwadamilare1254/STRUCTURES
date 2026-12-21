"use strict";

/* ==========================================================
   general.js — theme toggle + navigation drawer.
   Theme: same storage key ("theme"), button names and .select
   class your CSS already expects.
   Drawer: menu button, backdrop, Escape key. Replaces the old
   hamburgerToggle() / setSideBar() code.
   ========================================================== */
(() => {
  const root = document.documentElement;
  const modeButtons = document.querySelectorAll('[name="theme-btn"]');
  const THEMES = ["light", "dark"];
  const STORAGE_KEY = "theme";
  const systemQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getSaved() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return THEMES.includes(value) ? value : null; // ignore junk values
    } catch {
      return null; // storage blocked
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    for (const btn of modeButtons) {
      const on = btn.dataset.name === theme;
      btn.classList.toggle("select", on);
      btn.setAttribute("aria-pressed", String(on));
    }
  }

  // saved choice wins, otherwise follow the device setting
  applyTheme(getSaved() ?? (systemQuery.matches ? "dark" : "light"));

  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.name;
      if (!THEMES.includes(theme)) return;
      applyTheme(theme);
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        /* storage blocked: the theme still applies for this visit */
      }
    });
  }

  // if the person never chose a theme, follow the device when it changes
  systemQuery.addEventListener("change", (e) => {
    if (!getSaved()) applyTheme(e.matches ? "dark" : "light");
  });
})();

/* ==========================================================
   Navigation drawer (below 1024px)
   ========================================================== */
(() => {
  const btn = document.getElementById("hamburger-icon");
  const nav = document.getElementById("main-nav");
  const backdrop = document.getElementById("backdrop");
  if (!btn || !nav) return; // page without the new header

  const desktop = window.matchMedia("(min-width: 1024px)");
  const isOpen = () => nav.classList.contains("open");

  function setOpen(open) {
    nav.classList.toggle("open", open);
    backdrop?.classList.toggle("show", open);
    btn.classList.toggle("change", open); // morphs the bars into an X
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  }

  btn.addEventListener("click", () => setOpen(!isOpen()));
  backdrop?.addEventListener("click", () => setOpen(false));

  // tapping a link closes the drawer before the next page loads
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) {
      setOpen(false);
      btn.focus();
    }
  });

  // widening past 1024px puts the links in the header: never leave the drawer open
  desktop.addEventListener("change", (e) => {
    if (e.matches) setOpen(false);
  });
})();