"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { navigation } from "@/data/portfolio";
import { DESKTOP_QUERY } from "@/lib/gsap";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const shouldReduceMotion = useReducedMotion();
  const router = useRouter();
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sections = [
      ...navigation.map((item) => item.href.slice(1)),
      "contact",
    ]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    const media = window.matchMedia(DESKTOP_QUERY);
    const handleMedia = (event: MediaQueryListEvent) => {
      if (event.matches) closeMenu();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    media.addEventListener("change", handleMedia);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
      media.removeEventListener("change", handleMedia);
    };
  }, [menuOpen, closeMenu]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-[100] w-full px-[var(--page-gutter)] transition-all duration-300 ease-out ${
          scrolled || menuOpen ? "bg-header-bg backdrop-blur-[18px]" : ""
        } ${scrolled ? "py-3.5 shadow-header" : "py-4 min-[901px]:py-[22px]"}`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <Link
            href="/"
            className="text-[17px] font-extrabold tracking-[-0.8px] text-heading"
            onClick={(event) => {
              event.preventDefault();
              closeMenu();
              router.push("/admin/login");
            }}
            aria-label="Febri Nur Hidayat - Home"
          >
            FEBRI<span className="text-blue">.</span>
          </Link>

          <nav
            id="primary-navigation"
            aria-label="Main navigation"
            className={`${
              menuOpen ? "flex animate-menu-in" : "hidden min-[901px]:flex"
            } absolute top-[calc(100%+6px)] right-[var(--page-gutter)] left-[var(--page-gutter)] flex-col items-stretch rounded-[14px] border border-border bg-card p-2.5 shadow-menu min-[901px]:static min-[901px]:mr-[18px] min-[901px]:ml-auto min-[901px]:flex-row min-[901px]:items-center min-[901px]:gap-[34px] min-[901px]:rounded-none min-[901px]:border-0 min-[901px]:bg-transparent min-[901px]:p-0 min-[901px]:shadow-none`}
          >
            {navigation.map((item) => {
              const isActive = activeId === item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => {
                    setActiveId(item.href.slice(1));
                    closeMenu();
                  }}
                  className={`relative rounded-lg px-3.5 py-[15px] text-[14px] transition-colors duration-200 min-[901px]:rounded-none min-[901px]:p-0 min-[901px]:text-[13px] min-[901px]:after:absolute min-[901px]:after:right-0 min-[901px]:after:-bottom-[7px] min-[901px]:after:left-0 min-[901px]:after:h-[2px] min-[901px]:after:origin-left min-[901px]:after:rounded-[2px] min-[901px]:after:bg-blue min-[901px]:after:transition-transform min-[901px]:after:duration-250 min-[901px]:after:content-[''] ${
                    isActive
                      ? "bg-blue-light font-bold text-nav-active min-[901px]:bg-transparent min-[901px]:after:scale-x-100"
                      : "font-semibold text-text hover:text-blue active:bg-blue-light min-[901px]:active:bg-transparent min-[901px]:after:scale-x-0"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <motion.a
              href="#contact"
              onClick={closeMenu}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-btn-bg px-5 py-[15px] text-center text-[13px] font-semibold whitespace-nowrap text-btn-fg transition-colors duration-200 hover:bg-btn-hover-bg hover:text-btn-hover-fg min-[901px]:mt-0 min-[901px]:py-3"
            >
              Let&apos;s Talk{" "}
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </motion.a>
          </nav>

          <div className="ml-auto flex items-center gap-1.5 min-[901px]:ml-0">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              className="-mr-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border-0 bg-transparent text-heading min-[901px]:hidden"
            >
              <span
                className="relative block h-3.5 w-[22px]"
                aria-hidden="true"
              >
                <span
                  className={`absolute left-0 h-[2px] w-full rounded-[2px] bg-current transition-all duration-250 ${
                    menuOpen ? "top-[6px] rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-[2px] w-full rounded-[2px] bg-current transition-all duration-250 ${
                    menuOpen ? "top-[6px] -rotate-45" : "top-3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[90] bg-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onClick={closeMenu}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}
