// The key under which the visitor's choice is saved in the browser (localStorage).
export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> before the page is painted (see app/layout.tsx).
 * The server always sends the page with the "dark" class. If the visitor
 * chose light mode on an earlier visit, remove it right away, so they
 * never see a flash of dark. try/catch: localStorage can be blocked.
 */
export const themeInitScript = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.classList.remove("dark")}catch(e){}})()`;

/** Switches between dark and light, and saves the choice. */
export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch {
    // localStorage is blocked: the theme still switches, it just isn't remembered.
  }
}
