"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "cn";
import { THEME_STORAGE_KEY, type ThemeMode } from "@/lib/theme";

const THEME_CHANGE_EVENT = "ruang-cuci-theme-change";

function readStoredTheme(): ThemeMode | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions).
  }
  return null;
}

function getSystemTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyThemeToDocument(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

function subscribeTheme(onStoreChange: () => void) {
  const handleCustom = () => onStoreChange();

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    const next = readStoredTheme() ?? getSystemTheme();
    applyThemeToDocument(next);
    onStoreChange();
  };

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMedia = () => {
    if (readStoredTheme() !== null) return;
    applyThemeToDocument(mediaQuery.matches ? "dark" : "light");
    onStoreChange();
  };

  window.addEventListener(THEME_CHANGE_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  mediaQuery.addEventListener("change", handleMedia);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
    mediaQuery.removeEventListener("change", handleMedia);
  };
}

export function setAppTheme(mode: ThemeMode) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors.
  }
  applyThemeToDocument(mode);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function toggleAppTheme() {
  const current = getThemeSnapshot();
  setAppTheme(current === "dark" ? "light" : "dark");
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  return {
    theme,
    isDark: theme === "dark",
    setTheme: setAppTheme,
    toggleTheme: toggleAppTheme,
  };
}

export function ThemeSync() {
  useEffect(() => {
    const syncFromPreference = () => {
      const next = readStoredTheme() ?? getSystemTheme();
      applyThemeToDocument(next);
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    };

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMedia = () => {
      if (readStoredTheme() !== null) return;
      syncFromPreference();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
      syncFromPreference();
    };

    mediaQuery.addEventListener("change", handleMedia);
    window.addEventListener("storage", handleStorage);
    return () => {
      mediaQuery.removeEventListener("change", handleMedia);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return null;
}

interface ThemeToggleProps {
  variant?: "icon" | "row";
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  className,
}: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={isDark}
        data-theme-toggle="true"
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
          color: "var(--color-text-secondary)",
        }}
      >
        <span className="inline-flex items-center gap-2">
          {isDark ? (
            <Sun className="size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Moon className="size-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isDark ? "Mode Terang" : "Mode Gelap"}</span>
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: "var(--color-surface-subtle)",
            color: "var(--color-text-muted)",
          }}
        >
          {isDark ? "Gelap" : "Terang"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      data-theme-toggle="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      style={{
        backgroundColor: "var(--color-surface-elevated)",
        borderColor: "var(--color-border-strong)",
        color: "var(--color-text)",
      }}
    >
      {isDark ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : (
        <Moon className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}
