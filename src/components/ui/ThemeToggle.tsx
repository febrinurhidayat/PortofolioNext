"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-border-strong bg-surface text-heading transition-colors duration-200 hover:border-blue hover:text-blue"
    >
      <Moon className="block dark:hidden" size={18} strokeWidth={2} aria-hidden="true" />
      <Sun className="hidden dark:block" size={18} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}