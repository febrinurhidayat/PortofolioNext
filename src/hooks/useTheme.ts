
"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// function getInitialTheme(): Theme {
//   try {
//     const saved = localStorage.getItem("theme");

//     if (saved === "light" || saved === "dark") {
//       return saved;
//     }
//   } catch {
//     // localStorage tidak tersedia
//     console.warn("localStorage tidak tersedia.");
//   }

//   return window.matchMedia("(prefers-color-scheme: dark)").matches
//     ? "dark"
//     : "light";
// }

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

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-switching");

      window.setTimeout(() => {
        root.classList.remove("theme-switching");
      }, 400);
    }

    root.dataset.theme = next;

    try {
      localStorage.setItem("theme", next);
    } catch {
      // Tema tetap berlaku untuk sesi ini
      console.warn("Tema tetap berlaku untuk sesi ini.");
    }
  }, []);

  return [theme, setTheme] as const;
}
