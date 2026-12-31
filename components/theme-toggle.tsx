"use client";

import { useLayoutEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, toggleTheme, useTheme, watchTheme } from "@/lib/theme";

/** Sits once in the root layout. React's development remount clears the attribute, so set it again. */
export function ThemeWatcher() {
  useLayoutEffect(() => {
    applyTheme();
    return watchTheme();
  }, []);
  return null;
}

/** An icon button, or an icon with words when `labelled`. CSS picks the icon, so it is right before React loads. */
export function ThemeToggle({ className, labelled = false }: { className?: string; labelled?: boolean }) {
  const next = useTheme() === "dark" ? "light" : "dark";
  return (
    <button type="button" onClick={toggleTheme} aria-label={`Switch to ${next} mode`} className={className}>
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
      {labelled && (
        <>
          <span className="dark:hidden">Dark mode</span>
          <span className="hidden dark:inline">Light mode</span>
        </>
      )}
    </button>
  );
}
