"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Sparkles, Code2, DownloadCloud } from "lucide-react";
import { gsap, useGSAP, DESKTOP_QUERY } from "@/lib/gsap";
import { JsonWindow } from "@/components/ui/JsonWindow";

export function HeroSection() {
  const container = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP(
    () => {
      if (shouldReduceMotion) return;

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      intro
        .from(".hero-eyebrow", { opacity: 0, y: 20, duration: 0.8 })
        .from(".hero-title", { opacity: 0, y: 45, duration: 1 }, "-=0.45")
        .from(
          ".hero-description",
          { opacity: 0, y: 25, duration: 0.8 },
          "-=0.55",
        )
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
    <section
      id="home"
      ref={container}
      className="relative flex min-h-0 items-center overflow-hidden bg-[radial-gradient(ellipse_at_82%_42%,var(--hero-glow),transparent_38%),linear-gradient(135deg,var(--hero-from)_0%,var(--hero-to)_100%)] px-[var(--page-gutter)] pt-[120px] pb-[70px] sm:pt-[130px] sm:pb-[90px] min-[901px]:min-h-[max(720px,100svh)] min-[901px]:pt-[150px] min-[901px]:pb-[110px]"
    >
      <div className="decoration-one pointer-events-none absolute top-[10%] -left-[160px] z-[1] h-[350px] w-[350px] rounded-full border border-ring-soft" />
      <div className="decoration-two pointer-events-none absolute right-[4%] -bottom-[180px] z-[1] h-[400px] w-[400px] rounded-full border border-ring-soft" />

      <div className="relative z-[2] mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-[40px] min-[901px]:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] min-[901px]:gap-[30px] min-[1101px]:gap-[60px]">
        <div className="relative z-[3] min-w-0 text-center min-[901px]:text-left">
          <div className="hero-eyebrow mb-[22px] inline-flex items-center justify-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase sm:mb-7 min-[901px]:justify-start">
            <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
            PORTOFOLIO PRIBADI
          </div>

          <h1 className="hero-title mx-auto max-w-[720px] text-[40px] leading-[1.08] font-extrabold tracking-[-0.05em] text-heading min-[381px]:text-[clamp(44px,10vw,72px)] min-[901px]:mx-0 min-[901px]:text-[clamp(46px,6vw,68px)] min-[901px]:tracking-[-0.055em] min-[1101px]:text-[clamp(48px,6.3vw,88px)]">
            Hello, I&apos;m
            <br />
            Febri Nur
            <br />
            <span className="text-blue">Hidayat.</span>
          </h1>

          <p className="hero-description mx-auto mt-[22px] max-w-[510px] text-[14px] leading-[1.8] text-muted sm:mt-[27px] sm:text-[15px] sm:leading-[1.9] min-[901px]:mx-0 min-[901px]:text-[16px]">
            Lulusan Informatika yang berfokus pada Web Development. Tertarik
            membangun aplikasi web yang fungsional, modern, dan responsif serta
            terus mengembangkan kemampuan melalui eksplorasi teknologi baru.
          </p>

          <div className="hero-actions mx-auto mt-9 flex max-w-[380px] flex-col items-stretch justify-center gap-[15px] sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center min-[901px]:mx-0 min-[901px]:justify-start">
            <motion.a
              href="#projects"
              whileHover={
                shouldReduceMotion ? undefined : { y: -4, scale: 1.02 }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-lg bg-btn-bg px-[23px] text-[13px] font-bold text-btn-fg transition-all duration-250 hover:bg-btn-hover-bg hover:text-btn-hover-fg hover:shadow-btn sm:w-auto"
            >
              Karya Saya{" "}
              <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </motion.a>

            <motion.a
              href="#contact"
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-lg border border-border-strong bg-surface px-[23px] text-[13px] font-bold text-heading transition-all duration-250 hover:border-blue hover:text-blue sm:w-auto"
            >
              Download CV{" "}
              <DownloadCloud size={17} strokeWidth={2.2} aria-hidden="true" />
            </motion.a>
          </div>

          <div className="hero-note mt-8 flex items-center justify-center gap-2.5 text-[12px] text-muted sm:mt-10 min-[901px]:justify-start">
            <span className="h-2 w-2 shrink-0 animate-status-blink rounded-full bg-[#16a36a] shadow-[0_0_0_4px_rgba(22,163,106,0.12)]" />
            Terbuka untuk peluang kerja dan kolaborasi.
          </div>
        </div>

        <div className="relative mx-auto flex min-h-[400px] w-full max-w-[520px] min-w-0 items-center justify-center py-10 [perspective:1000px] sm:min-h-[430px] min-[901px]:max-w-none min-[901px]:min-h-[480px] min-[901px]:py-0">
          <div className="visual-orbit pointer-events-none absolute aspect-square w-[min(420px,100%)] rounded-full border border-ring-strong before:absolute before:inset-[8%] before:rounded-full before:border before:border-ring-mid before:content-[''] after:absolute after:inset-[18%] after:rounded-full after:border after:border-ring-mid after:content-['']" />
          <div className="visual-glow pointer-events-none absolute aspect-square w-[min(280px,70%)] rounded-full bg-[var(--glow)] blur-[75px]" />

          <JsonWindow />

          <div className="floating-badge one absolute top-2 right-2 z-[3] min-[901px]:top-[65px] min-[901px]:right-0 min-[1101px]:-right-[5px]">
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-[9px] rounded-xl border border-border bg-card px-[13px] py-2.5 text-[10px] font-bold whitespace-nowrap text-heading shadow-float sm:px-[17px] sm:py-[13px] sm:text-[11px]"
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-light text-blue sm:h-7 sm:w-7"
                aria-hidden="true"
              >
                <Sparkles size={14} />
              </span>
              <span className="max-w-[120px] leading-[1.3] whitespace-normal min-[381px]:max-w-none min-[381px]:whitespace-nowrap">
                Creative Problem Solver
              </span>
            </motion.div>
          </div>

          <div className="floating-badge two absolute bottom-2 left-2 z-[3] min-[901px]:bottom-[65px] min-[901px]:left-0 min-[1101px]:-left-[15px]">
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex items-center gap-[9px] rounded-xl border border-border bg-card px-[13px] py-2.5 text-[10px] font-bold whitespace-nowrap text-heading shadow-float sm:px-[17px] sm:py-[13px] sm:text-[11px]"
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-light text-blue sm:h-7 sm:w-7"
                aria-hidden="true"
              >
                <Code2 size={14} />
              </span>
              <span className="max-w-[120px] leading-[1.3] whitespace-normal min-[381px]:max-w-none min-[381px]:whitespace-nowrap">
                Software Developer
              </span>
            </motion.div>
          </div>
        </div>
      </div>

      <div
        className="absolute bottom-[30px] left-1/2 z-[3] hidden -translate-x-1/2 items-center gap-3 text-[10px] font-bold tracking-[2px] whitespace-nowrap text-subtle min-[901px]:flex"
        aria-hidden="true"
      >
        <span>GULIR UNTUK MENJELAJAHI</span>
        <span className="relative h-px w-10 overflow-hidden bg-border-strong after:absolute after:top-0 after:-left-full after:h-full after:w-full after:animate-scroll-line after:bg-blue after:content-['']" />
      </div>
    </section>
  );
}
