"use client";

const THEME_KEY = "support-theme";

export type Theme = "light" | "dark";

export function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return (window.localStorage.getItem(THEME_KEY) as Theme) || "light";
}

export function setStoredTheme(theme: Theme) {
  window.localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function initTheme() {
  setStoredTheme(getStoredTheme());
}
