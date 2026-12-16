"use client";

import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap, useGSAP } from "@/lib/gsap";

type IntroCard = {
  id: string;
  number: string;
  title: string;
  description: string;
};

type AboutSectionProps = {
  introCards: IntroCard[];
};

export function AboutSection({ introCards }: AboutSectionProps) {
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
    {
      scope: sectionRef,
      dependencies: [shouldReduceMotion, introCards.length],
    },
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-surface px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="intro-heading">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
            <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
            TENTANG SAYA
          </div>

          <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
            Mengubah ide menjadi solusi digital yang bermanfaat.
          </h2>

          <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
            Saya adalah lulusan Informatika yang memiliki ketertarikan pada
            pengembangan web. Saya senang membangun aplikasi yang fungsional,
            responsif, dan mudah digunakan. Melalui berbagai proyek dan
            pengalaman langsung, saya terus mengembangkan kemampuan teknis serta
            mengeksplorasi teknologi baru.
          </p>
        </div>

        <div className="intro-grid mt-[35px] grid grid-cols-1 gap-[14px] sm:mt-[55px] sm:grid-cols-2 sm:gap-5 min-[901px]:grid-cols-3">
          {introCards.map((card) => (
            <article
              key={card.id}
              className="intro-card rounded-[13px] border border-border bg-card p-6 transition-all duration-300 sm:p-[30px] sm:hover:-translate-y-1.5 sm:hover:border-card-hover-border sm:hover:shadow-card sm:last:odd:col-span-full min-[901px]:last:odd:col-span-1"
            >
              <span className="text-[12px] font-extrabold text-blue">
                {card.number}
              </span>
              <h3 className="mt-[25px] mb-2.5 text-[19px] font-extrabold text-heading">
                {card.title}
              </h3>
              <p className="m-0 text-[13px] leading-[1.8] text-muted">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
