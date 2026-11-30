"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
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
          className={`nav-links ${menuOpen ? "open" : ""}`}
          aria-label="Main navigation"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              onClick={closeMenu}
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

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMenu}
            style={{
              position: "fixed",
              inset: 0,
              top: "70px",
              zIndex: -1,
              background: "rgba(16, 29, 53, 0.12)",
            }}
          />
        )}
      </AnimatePresence>
    </header>
  );
}

function HeroSection() {
  const container = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP(
    () => {
      if (shouldReduceMotion) return;

      const intro = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      intro
        .from(".hero-eyebrow", {
          opacity: 0,
          y: 20,
          duration: 0.8,
        })
        .from(
          ".hero-title",
          {
            opacity: 0,
            y: 45,
            duration: 1,
          },
          "-=0.45",
        )
        .from(
          ".hero-description",
          {
            opacity: 0,
            y: 25,
            duration: 0.8,
          },
          "-=0.55",
        )
        .from(
          ".hero-actions",
          {
            opacity: 0,
            y: 20,
            duration: 0.7,
          },
          "-=0.45",
        )
        .from(
          ".hero-note",
          {
            opacity: 0,
            y: 15,
            duration: 0.7,
          },
          "-=0.4",
        )
        .from(
          ".visual-card",
          {
            opacity: 0,
            scale: 0.88,
            rotateY: 12,
            duration: 1.2,
          },
          "-=1.1",
        )
        .from(
          ".floating-badge",
          {
            opacity: 0,
            y: 20,
            stagger: 0.15,
            duration: 0.7,
          },
          "-=0.65",
        );

      // Background parallax
      gsap.to(".visual-orbit", {
        yPercent: 18,
        rotation: 12,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      gsap.to(".visual-glow", {
        yPercent: 30,
        scale: 1.15,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
      });

      gsap.to(".decoration-one", {
        yPercent: -35,
        rotation: 30,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
      });

      gsap.to(".decoration-two", {
        yPercent: -25,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
    },
    {
      scope: container,
      dependencies: [shouldReduceMotion],
    },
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

          <motion.div
            className="visual-card"
            whileHover={
              shouldReduceMotion
                ? undefined
                : {
                    rotateX: -2,
                    rotateY: 3,
                    scale: 1.02,
                  }
            }
            transition={{ duration: 0.35 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="visual-card-header">
              <span className="visual-card-label">PERSONAL PROFILE</span>
              <div className="visual-card-symbol">F.</div>
            </div>

            <div className="visual-card-profile">
              <div className="profile-placeholder">F</div>

              <div className="profile-info">
                <h3>Febri Nur Hidayat</h3>
                <p>Informatics · Software Development</p>
              </div>
            </div>

            <div className="visual-divider" />

            <div className="visual-skills-label">TECHNOLOGIES & TOOLS</div>

            <div className="visual-skills">
              {skills.map((skill) => (
                <span key={skill} className="visual-skill">
                  {skill}
                </span>
              ))}
            </div>

            <div className="visual-card-footer">
              <span>Based in Indonesia</span>
              <span>Portfolio 2026 ↗</span>
            </div>
          </motion.div>

          <motion.div
            className="floating-badge one"
            animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="floating-icon">✦</span>
            Creative Problem Solver
          </motion.div>

          <motion.div
            className="floating-badge two"
            animate={shouldReduceMotion ? undefined : { y: [0, 10, 0] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="floating-icon">⌘</span>
            Software Developer
          </motion.div>
        </div>
      </div>

      <div className="scroll-indicator">
        <span>SCROLL TO EXPLORE</span>
        <span className="scroll-line" />
      </div>
    </section>
  );
}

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
        scrollTrigger: {
          trigger: ".intro-grid",
          start: "top 82%",
          once: true,
        },
      });
    },
    {
      scope: sectionRef,
      dependencies: [shouldReduceMotion],
    },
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
            <motion.article
              key={card.number}
              className="intro-card"
              whileHover={shouldReduceMotion ? undefined : { y: -7 }}
              transition={{ duration: 0.25 }}
            >
              <span className="intro-card-number">{card.number}</span>

              <h3>{card.title}</h3>

              <p>{card.description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <AboutSection />

        <section
          id="projects"
          className="intro-section"
          style={{ background: "#f8fafc" }}
        >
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

        <section
          id="skills"
          className="intro-section"
          style={{ background: "#ffffff" }}
        >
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
          </div>
        </section>

        <section
          id="certificates"
          className="intro-section"
          style={{ background: "#f8fafc" }}
        >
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

        <section
          id="contact"
          className="intro-section"
          style={{ background: "#ffffff" }}
        >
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
          <span>Designed & developed with passion.</span>
        </div>
      </footer>
    </>
  );
}
