
"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import * as FaIcons from "react-icons/fa";
import * as SiIcons from "react-icons/si";
import * as VscIcons from "react-icons/vsc";
import * as MdIcons from "react-icons/md";
import * as TbIcons from "react-icons/tb";
import type { IconType } from "react-icons";

type SkillCategory = "tech" | "tools";

type SkillItem = {
  id: string;
  name: string;
  iconKey: string;
  color: string;
};

type SkillsData = {
  tech: SkillItem[];
  tools: SkillItem[];
};

type SkillsSectionProps = {
  skills: SkillsData;
};

const iconCollections: Record<string, Record<string, IconType>> = {
  fa: FaIcons as unknown as Record<string, IconType>,
  si: SiIcons as unknown as Record<string, IconType>,
  vsc: VscIcons as unknown as Record<string, IconType>,
  md: MdIcons as unknown as Record<string, IconType>,
  tb: TbIcons as unknown as Record<string, IconType>,
};

// Kompatibilitas dengan icon_key format lama.
const legacyIcons: Record<string, string> = {
  flutter: "si:SiFlutter",
  dart: "si:SiDart",
  laravel: "si:SiLaravel",
  react: "si:SiReact",
  nextjs: "si:SiNextdotjs",
  typescript: "si:SiTypescript",
  javascript: "si:SiJavascript",
  tailwind: "si:SiTailwindcss",
  python: "si:SiPython",
  html: "si:SiHtml5",
  css: "si:SiCss",
  bootstrap: "si:SiBootstrap",
  postgresql: "si:SiPostgresql",
  mysql: "si:SiMysql",
  github: "si:SiGithub",
  git: "si:SiGit",
  vscode: "vsc:VscVscode",
  figma: "si:SiFigma",
  postman: "si:SiPostman",
  supabase: "si:SiSupabase",
};

function getSkillIcon(iconKey: string): IconType {
  const normalizedKey =
    legacyIcons[iconKey.trim().toLowerCase()] ?? iconKey.trim();

  const [collection, iconName] = normalizedKey.split(":");

  if (!collection || !iconName) {
    return FaIcons.FaCode;
  }

  const icons = iconCollections[collection.toLowerCase()];

  if (!icons) {
    return FaIcons.FaCode;
  }

  const icon = icons[iconName];

  return typeof icon === "function" ? icon : FaIcons.FaCode;
}

const tabs: { id: SkillCategory; label: string }[] = [
  { id: "tech", label: "Tech Stack" },
  { id: "tools", label: "Tools" },
];

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [activeTab, setActiveTab] = useState<SkillCategory>("tech");
  const shouldReduceMotion = useReducedMotion();

  const currentSkills = skills[activeTab] ?? [];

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

        {/* Tab Switcher */}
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
                    ? "border border-blue bg-surface-soft text-heading shadow-xs"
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
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {currentSkills.map((skill) => {
              const SkillIcon = getSkillIcon(skill.iconKey);

              return (
                <div
                  key={skill.id}
                  className="group flex items-center gap-4 rounded-xl border border-border bg-card px-6 py-5 transition-all duration-250 hover:-translate-y-0.5 hover:border-blue hover:shadow-[4px_4px_0_0_var(--blue)] active:-translate-y-0.5 active:border-blue active:shadow-[4px_4px_0_0_var(--blue)]"
                >
                  <span
                    style={{ color: skill.color }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center text-heading transition-transform duration-250 group-hover:scale-110"
                    aria-hidden="true"
                  >
                    <SkillIcon size={30} />
                  </span>

                  <span className="text-[15.5px] leading-snug font-bold text-heading">
                    {skill.name}
                  </span>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
