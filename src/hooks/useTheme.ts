
"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observer.disconnect();
}

const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const getServerTheme = (): Theme => "light";

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getTheme,
    getServerTheme,
  );

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;

    if (root.dataset.theme === next) return;

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-switching");

      window.setTimeout(() => {
        root.classList.remove("theme-switching");
      }, 400);
    }

    root.dataset.theme = next;
    root.classList.toggle("dark", next === "dark");

    try {
      localStorage.setItem("theme", next);
    } catch {
      console.warn("Tema tidak dapat disimpan ke localStorage.");
    }
  }, []);

  return [theme, setTheme] as const;
}
