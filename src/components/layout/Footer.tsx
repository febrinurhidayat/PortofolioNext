"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { SiGithub, SiInstagram, SiGmail } from "react-icons/si";
import { navigation } from "@/data/portfolio";
import { FaLinkedinIn } from "react-icons/fa";

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/febrinurhidayat",
    icon: SiGithub,
  },
  {
    label: "Instagram",
    href: "https://instagram.com/_febrinh",
    icon: SiInstagram,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/febrinurhidayat",
    icon: FaLinkedinIn,
  },
  {
    label: "Email",
    href: "mailto:febrinurhidayat35364@gmail.com",
    icon: SiGmail,
  },
];

export function Footer() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="border-t border-border bg-surface-muted px-[var(--page-gutter)] pt-[72px] pb-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-10 border-b border-border pb-14 min-[901px]:grid-cols-[1.4fr_1fr] min-[901px]:gap-12">
          <div>
            <a
              href="#home"
              aria-label="Febri Nur Hidayat - Home"
              className="mb-4 inline-block text-[17px] font-extrabold tracking-[-0.8px] text-heading"
            >
              FEBRI<span className="text-blue">.</span>
            </a>
            <p className="mb-6 max-w-[38ch] text-[15px] leading-[1.65] text-muted">
              Informatics graduate crafting scalable web &amp; mobile applications,
              and turning data into meaningful solutions.
            </p>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-[7px] text-[13px] font-medium text-heading">
              <span className="h-2 w-2 shrink-0 animate-status-blink rounded-full bg-[#16a36a] shadow-[0_0_0_4px_rgba(22,163,106,0.12)]" />
              Available for freelance &amp; full-time opportunities
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-8 min-[901px]:w-auto min-[901px]:justify-self-end min-[901px]:grid-cols-[repeat(2,minmax(130px,1fr))]">
            <div>
              <h3 className="mb-[18px] text-[12px] font-bold tracking-[0.1em] text-heading uppercase">
                Navigation
              </h3>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[14.5px] text-muted transition-colors duration-200 hover:text-blue"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-[14.5px] text-muted transition-colors duration-200 hover:text-blue"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="/admin/login"
                    className="inline-flex items-center gap-1.5 text-[14.5px] text-muted transition-colors duration-200 hover:text-blue"
                  >
                    ㅤ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-[18px] text-[12px] font-bold tracking-[0.1em] text-heading uppercase">
                Connect
              </h3>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  const isExternal = social.href.startsWith("http");
                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="group inline-flex items-center gap-2 text-[14.5px] text-muted transition-colors duration-200 hover:text-blue"
                      >
                        <Icon size={15} aria-hidden="true" />
                        <span>{social.label}</span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-4 pt-8 text-[14px] text-muted min-[521px]:flex-row min-[521px]:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <span>© {new Date().getFullYear()} Febri Nur Hidayat. All rights reserved.</span>
          </div>

          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            whileHover={shouldReduceMotion ? undefined : { y: -3 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-card px-4 py-2 text-[13.5px] font-semibold text-heading transition-colors duration-200 hover:border-blue hover:text-blue"
          >
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}