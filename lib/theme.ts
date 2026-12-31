"use client";

import { useSyncExternalStore } from "react";
import { DARK, KEY } from "./theme-script";

export type Theme = "light" | "dark";

function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

export function applyTheme() {
  document.documentElement.dataset.theme = savedTheme() ?? (matchMedia(DARK).matches ? "dark" : "light");
}

/** Keeps the page in step with the device setting and with other open tabs. */
export function watchTheme() {
  const device = matchMedia(DARK);
  device.addEventListener("change", applyTheme);
  window.addEventListener("storage", applyTheme);
  return () => {
    device.removeEventListener("change", applyTheme);
    window.removeEventListener("storage", applyTheme);
  };
}

export function toggleTheme() {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
  const change = () => {
    root.dataset.theme = next;
  };
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(change);
  } else {
    change();
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light",
  );
}
