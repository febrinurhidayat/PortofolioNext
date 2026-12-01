"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  SiFlutter,
  SiDart,
  SiLaravel,
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiPython,
  SiHtml5,
  SiCss,
  SiBootstrap,
  SiPostgresql,
  SiMysql,
  SiGithub,
  SiGit,
  SiFigma,
  SiPostman,
  SiSupabase,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { skillCategories, type SkillCategory } from "@/data/portfolio";

const iconMap: Record<string, ReactNode> = {
  flutter: <SiFlutter size={30} />,
  dart: <SiDart size={30} />,
  laravel: <SiLaravel size={30} />,
  react: <SiReact size={30} />,
  nextjs: <SiNextdotjs size={30} />,
  typescript: <SiTypescript size={30} />,
  javascript: <SiJavascript size={30} />,
  tailwind: <SiTailwindcss size={30} />,
  python: <SiPython size={30} />,
  html: <SiHtml5 size={30} />,
  css: <SiCss size={30} />,
  bootstrap: <SiBootstrap size={30} />,
  postgresql: <SiPostgresql size={30} />,
  mysql: <SiMysql size={32} />,
  github: <SiGithub size={30} />,
  git: <SiGit size={30} />,
  vscode: <VscVscode size={30} />,
  figma: <SiFigma size={30} />,
  postman: <SiPostman size={30} />,
  supabase: <SiSupabase size={30} />,
};

const tabs: { id: SkillCategory; label: string }[] = [
  { id: "tech", label: "Tech Stack" },
  { id: "tools", label: "Tools" },
];

export function SkillsSection() {
  const [activeTab, setActiveTab] = useState<SkillCategory>("tech");
  const shouldReduceMotion = useReducedMotion();
  const currentSkills = skillCategories[activeTab];

  return (
    <section
      id="skills"
      className="relative bg-surface px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header Section */}
        <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
          <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
          MY EXPERTISE
        </div>

        <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
          Technologies and tools I work with.
        </h2>

        {/* Tab Switcher (Tech Stack / Tools) */}
        <div
          role="tablist"
          aria-label="Skill categories"
          className="mt-9 mb-8 inline-flex items-center gap-2"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-xl px-5 py-2.5 text-[14px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "border border-border-strong bg-card text-heading shadow-xs"
                    : "border border-transparent bg-transparent text-muted hover:text-heading"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Grid Kartu Skill */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            role="tabpanel"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {currentSkills.map((skill) => (
              <div
                key={skill.name}
                className="group flex items-center gap-4 rounded-xl border border-border bg-card px-6 py-5 transition-all duration-250 hover:-translate-y-0.5 hover:border-blue hover:shadow-[4px_4px_0_0_var(--blue)]"
              >
                <span
                  style={{ color: skill.color }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-heading transition-transform duration-250 group-hover:scale-110"
                  aria-hidden="true"
                >
                  {iconMap[skill.iconKey]}
                </span>

                <span className="text-[15.5px] leading-snug font-bold text-heading">
                  {skill.name}
                </span>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}