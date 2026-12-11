export const THEME_STORAGE_KEY = "ruang-cuci-theme";

export type ThemeMode = "light" | "dark";

/**
 * Synchronous inline script executed before first paint to prevent a light/dark flash.
 * Reads the persisted user preference first, falling back to the OS color scheme.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
