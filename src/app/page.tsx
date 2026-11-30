"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Harus sama dengan breakpoint 900px di globals.css */
const DESKTOP_QUERY = "(min-width: 901px)";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certificates", href: "#certificates" },
];

const skills = ["Flutter", "Dart", "Laravel", "React", "PostgreSQL"];

const introCards = [
  {
    number: "01",
    title: "Software Development",
    description:
      "Developing digital applications with a focus on functionality, usability, and maintainable code.",
  },
  {
    number: "02",
    title: "Data Analytics",
    description:
      "Exploring data, discovering meaningful insights, and transforming information into useful solutions.",
  },
  {
    number: "03",
    title: "Continuous Learning",
    description:
      "Continuously learning new technologies and improving technical skills through practical projects.",
  },
];

/* ---------- Helper kecil untuk tampilan JSON (menghindari tanda " mentah di JSX) ---------- */

function JsonKey({ children }: { children: ReactNode }) {
  return <span className="json-key">&quot;{children}&quot;</span>;
}

function JsonString({ children }: { children: ReactNode }) {
  return <span className="json-string">&quot;{children}&quot;</span>;
}

function JsonBrace({ children }: { children: ReactNode }) {
  return <span className="json-brace">{children}</span>;
}

/* ---------- Dark mode ---------- */

type Theme = "light" | "dark";

/** Tema disimpan di <html data-theme="...">; skrip kecil di layout.tsx mengaturnya sebelum halaman tampil. */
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

function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;

    // Transisi warna halus, dilewati bila pengguna memilih reduced motion
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-switching");
      window.setTimeout(() => root.classList.remove("theme-switching"), 400);
    }

    root.dataset.theme = next;

    try {
      localStorage.setItem("theme", next);
    } catch {
      /* penyimpanan diblokir: tema tetap berlaku untuk sesi ini */
    }
  }, []);

  return [theme, setTheme] as const;
}

function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {/* Kedua ikon dirender; CSS memilih yang tampil sesuai data-theme (tanpa kedip) */}
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
  );
}

/* ---------- Navbar ---------- */

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Menandai menu yang section-nya sedang tampil di tengah layar
  useEffect(() => {
    const sections = [...navigation.map((item) => item.href.slice(1)), "contact"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      // Garis pantau tipis di sekitar tengah layar
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // Saat menu mobile terbuka: kunci scroll, Escape menutup, pindah ke desktop menutup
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
        className={`site-header ${scrolled ? "scrolled" : ""} ${
          menuOpen ? "menu-open" : ""
        }`}
      >
        <div className="nav-container">
          <a
            href="#home"
            className="nav-logo"
            onClick={closeMenu}
            aria-label="Febri Nur Hidayat - Home"
          >
            FEBRI<span>.</span>
          </a>

          <nav
            id="primary-navigation"
            className={`nav-links ${menuOpen ? "open" : ""}`}
            aria-label="Main navigation"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`nav-link ${
                  activeId === item.href.slice(1) ? "active" : ""
                }`}
                aria-current={
                  activeId === item.href.slice(1) ? "location" : undefined
                }
                onClick={() => {
                  setActiveId(item.href.slice(1));
                  closeMenu();
                }}
              >
                {item.label}
              </a>
            ))}

            <motion.a
              href="#contact"
              className="nav-contact"
              onClick={closeMenu}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              Let&apos;s Talk <span aria-hidden="true">↗</span>
            </motion.a>
          </nav>

          <div className="nav-actions">
            <ThemeToggle />

            <button
            type="button"
            className={`mobile-menu-button ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
          >
            <span className="menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
          </div>
        </div>
      </header>

      {/* Backdrop di luar <header> agar tidak terkena stacking context header */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-menu-backdrop"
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

/* ---------- Hero ---------- */

function HeroSection() {
  const container = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP(
    () => {
      if (shouldReduceMotion) return;

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      intro
        .from(".hero-eyebrow", { opacity: 0, y: 20, duration: 0.8 })
        .from(".hero-title", { opacity: 0, y: 45, duration: 1 }, "-=0.45")
        .from(".hero-description", { opacity: 0, y: 25, duration: 0.8 }, "-=0.55")
        .from(".hero-actions", { opacity: 0, y: 20, duration: 0.7 }, "-=0.45")
        .from(".hero-note", { opacity: 0, y: 15, duration: 0.7 }, "-=0.4")
        .from(
          ".visual-card-wrap",
          { opacity: 0, scale: 0.88, rotateY: 12, duration: 1.2 },
          "-=1.1",
        )
        .from(
          ".floating-badge",
          { opacity: 0, y: 20, stagger: 0.15, duration: 0.7 },
          "-=0.65",
        );

      // Parallax hanya di desktop: lebih ringan dan tidak mengganggu scroll di HP
      const media = gsap.matchMedia();

      media.add(DESKTOP_QUERY, () => {
        const scrollConfig = (scrub: number) => ({
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub,
        });

        gsap.to(".visual-orbit", {
          yPercent: 18,
          rotation: 12,
          ease: "none",
          scrollTrigger: scrollConfig(1),
        });

        gsap.to(".visual-glow", {
          yPercent: 30,
          scale: 1.15,
          ease: "none",
          scrollTrigger: scrollConfig(1.5),
        });

        gsap.to(".decoration-one", {
          yPercent: -35,
          rotation: 30,
          ease: "none",
          scrollTrigger: scrollConfig(1.5),
        });

        gsap.to(".decoration-two", {
          yPercent: -25,
          ease: "none",
          scrollTrigger: scrollConfig(1),
        });
      });

      return () => media.revert();
    },
    { scope: container, dependencies: [shouldReduceMotion] },
  );

  return (
    <section id="home" className="hero" ref={container}>
      <div className="hero-decoration decoration-one" />
      <div className="hero-decoration decoration-two" />

      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="eyebrow-line" />
            PERSONAL PORTFOLIO
          </div>

          <h1 className="hero-title">
            Hello, I&apos;m
            <br />
            Febri Nur
            <br />
            <span className="highlight">Hidayat.</span>
          </h1>

          <p className="hero-description">
            Informatics graduate with an interest in software development and
            data analytics. I enjoy building digital solutions, exploring new
            technologies, and turning ideas into meaningful products.
          </p>

          <div className="hero-actions">
            <motion.a
              href="#projects"
              className="primary-button"
              whileHover={
                shouldReduceMotion ? undefined : { y: -4, scale: 1.02 }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              Explore My Work <span aria-hidden="true">↗</span>
            </motion.a>

            <motion.a
              href="#contact"
              className="secondary-button"
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              Get in Touch
            </motion.a>
          </div>

          <div className="hero-note">
            <span className="status-dot" />
            Open to opportunities and collaboration
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit" />
          <div className="visual-glow" />

          {/* Wrapper untuk GSAP (intro), elemen dalam untuk Motion (hover).
              Dipisah agar dua library tidak berebut properti transform. */}
          <div className="visual-card-wrap">
            <motion.div
              className="json-window"
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotateX: -2, rotateY: 3, scale: 1.02 }
              }
              transition={{ duration: 0.35 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="window-header">
                <div className="window-dots" aria-hidden="true">
                  <span className="dot red" />
                  <span className="dot yellow" />
                  <span className="dot green" />
                </div>
              </div>

              <pre className="json-code">
                <code>
                  <JsonBrace>{"{"}</JsonBrace>
                  {"\n  "}
                  <JsonKey>data</JsonKey>
                  {": "}
                  <JsonBrace>{"{"}</JsonBrace>
                  {"\n    "}
                  <JsonKey>status</JsonKey>
                  {": "}
                  <span className="json-number">200</span>
                  {",\n    "}
                  <JsonKey>message</JsonKey>
                  {": "}
                  <JsonString>Success</JsonString>
                  {",\n    "}
                  <JsonKey>profile</JsonKey>
                  {": "}
                  <JsonBrace>{"{"}</JsonBrace>
                  {"\n      "}
                  <JsonKey>nama</JsonKey>
                  {": "}
                  <JsonString>Febri Nur Hidayat</JsonString>
                  {",\n      "}
                  <JsonKey>email</JsonKey>
                  {": "}
                  <JsonString>febrinurhidayat35364@gmail.com</JsonString>
                  {",\n      "}
                  <JsonKey>pendidikan</JsonKey>
                  {": "}
                  <JsonString>S1 Informatika</JsonString>
                  {",\n      "}
                  <JsonKey>universitas</JsonKey>
                  {": "}
                  <JsonString>Universitas Amikom Purwokerto</JsonString>
                  {"\n    "}
                  <JsonBrace>{"}"}</JsonBrace>
                  {"\n  "}
                  <JsonBrace>{"}"}</JsonBrace>
                  {"\n"}
                  <JsonBrace>{"}"}</JsonBrace>
                </code>
              </pre>

              <span className="window-title">profile.json</span>
            </motion.div>
          </div>

          <div className="floating-badge one">
            <motion.div
              className="floating-badge-inner"
              animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="floating-icon" aria-hidden="true">
                ✦
              </span>
              <span>Creative Problem Solver</span>
            </motion.div>
          </div>

          <div className="floating-badge two">
            <motion.div
              className="floating-badge-inner"
              animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="floating-icon" aria-hidden="true">
                ⌘
              </span>
              <span>Software Developer</span>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="scroll-indicator" aria-hidden="true">
        <span>SCROLL TO EXPLORE</span>
        <span className="scroll-line" />
      </div>
    </section>
  );
}

/* ---------- About ---------- */

function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP(
    () => {
      if (shouldReduceMotion) return;

      gsap.from(".intro-heading", {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      gsap.from(".intro-card", {
        opacity: 0,
        y: 55,
        stagger: 0.18,
        duration: 0.85,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: ".intro-grid",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [shouldReduceMotion] },
  );

  return (
    <section id="about" className="intro-section" ref={sectionRef}>
      <div className="intro-container">
        <div className="intro-heading">
          <div className="section-label">
            <span className="eyebrow-line" />
            ABOUT ME
          </div>

          <h2 className="section-title">
            Technology meets creativity and problem solving.
          </h2>

          <p className="section-description">
            I am interested in developing useful applications and understanding
            how data can support better decisions. Through academic projects and
            hands-on experiences, I continue to build my technical knowledge and
            practical skills.
          </p>
        </div>

        <div className="intro-grid">
          {introCards.map((card) => (
            <article key={card.number} className="intro-card">
              <span className="intro-card-number">{card.number}</span>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <AboutSection />

        <section id="projects" className="intro-section is-muted">
          <div className="intro-container">
            <div className="section-label">
              <span className="eyebrow-line" />
              SELECTED WORK
            </div>
            <h2 className="section-title">
              Projects that turn ideas into reality.
            </h2>
            <p className="section-description">
              Explore my software development, application, and technology
              projects.
            </p>
          </div>
        </section>

        <section id="skills" className="intro-section">
          <div className="intro-container">
            <div className="section-label">
              <span className="eyebrow-line" />
              MY EXPERTISE
            </div>
            <h2 className="section-title">
              Technologies and tools I work with.
            </h2>
            <p className="section-description">
              A growing collection of technologies, frameworks, and development
              tools.
            </p>

            <ul className="skill-list">
              {skills.map((skill) => (
                <li key={skill} className="skill-chip">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="certificates" className="intro-section is-muted">
          <div className="intro-container">
            <div className="section-label">
              <span className="eyebrow-line" />
              CERTIFICATIONS
            </div>
            <h2 className="section-title">
              Learning, growing, and building expertise.
            </h2>
          </div>
        </section>

        <section id="contact" className="intro-section">
          <div className="intro-container">
            <div className="section-label">
              <span className="eyebrow-line" />
              GET IN TOUCH
            </div>
            <h2 className="section-title">
              Let&apos;s create something meaningful together.
            </h2>
            <p className="section-description">
              Interested in working together or discussing an opportunity? I
              would be happy to connect.
            </p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-container">
          <span>© 2026 Febri Nur Hidayat.</span>
          <span>Designed &amp; developed with passion.</span>
        </div>
      </footer>
    </>
  );
}
