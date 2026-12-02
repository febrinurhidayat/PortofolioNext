
"use client";

import { useState, type MouseEvent } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";

type ProjectItem = {
  id: string;
  title: string;
  description: string;
  images: string[];
  tags: string[];
  codeUrl?: string | null;
  demoUrl?: string | null;
};

type ProjectsSectionProps = {
  projects: ProjectItem[];
};

function ProjectCard({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const shouldReduceMotion = useReducedMotion();

  const totalSlides = project.images.length;
  const hasMultiple = totalSlides > 1;

  const prevSlide = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const nextSlide = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  const handleImageError = (slideIndex: number) => {
    setFailedSlides((prev) => ({ ...prev, [slideIndex]: true }));
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: (index % 3) * 0.08,
        ease: "easeOut",
      }}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-card-hover-border hover:shadow-card"
    >
      {/* Carousel Gambar */}
      <div className="relative aspect-[1900/907] w-full overflow-hidden border-b border-border bg-surface-soft">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="h-full w-full"
          >
            {totalSlides > 0 && !failedSlides[currentSlide] ? (
              <img
                src={project.images[currentSlide]}
                alt={`${project.title} — preview ${currentSlide + 1}`}
                loading="lazy"
                onError={() => handleImageError(currentSlide)}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top_right,var(--blue-light),transparent_65%)] p-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-blue shadow-xs">
                  <FolderGit2 size={20} aria-hidden="true" />
                </div>
                <span className="font-mono text-[11px] font-medium text-muted">
                  {project.id}-preview Rasio: 1900/907
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Kontrol Slider */}
        {hasMultiple && (
          <>
            <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white backdrop-blur-xs">
              {currentSlide + 1} / {totalSlides}
            </span>

            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous project image"
              className="absolute top-1/2 left-2.5 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white opacity-100 backdrop-blur-xs transition-all duration-200 hover:bg-blue min-[901px]:opacity-0 min-[901px]:group-hover:opacity-100"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next project image"
              className="absolute top-1/2 right-2.5 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white opacity-100 backdrop-blur-xs transition-all duration-200 hover:bg-blue min-[901px]:opacity-0 min-[901px]:group-hover:opacity-100"
            >
              <ChevronRight size={16} />
            </button>

            <div
              role="tablist"
              aria-label="Project screenshots"
              className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-xs"
            >
              {project.images.map((_, dotIndex) => {
                const isSelected = dotIndex === currentSlide;

                return (
                  <button
                    key={dotIndex}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show image ${dotIndex + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentSlide(dotIndex);
                    }}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                      isSelected
                        ? "w-4 bg-white"
                        : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Konten Kartu */}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-[18px] leading-snug font-extrabold text-heading transition-colors duration-200 group-hover:text-blue">
          {project.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.75] text-muted">
          {project.description}
        </p>

        {/* Teknologi yang Digunakan */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-surface-soft px-2.5 py-1 text-[11.5px] font-semibold text-text"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Tombol Code / Demo */}
        {(project.codeUrl || project.demoUrl) && (
          <div className="mt-6 flex items-center gap-2.5 border-t border-border pt-4">
            {project.codeUrl && (
              <a
                href={project.codeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-[12.5px] font-bold text-heading transition-colors duration-200 hover:border-blue hover:text-blue"
              >
                <GithubIcon width={15} height={15} aria-hidden="true" />
                <span>Code</span>
              </a>
            )}

            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-btn-bg px-3.5 py-2.5 text-[12.5px] font-bold text-btn-fg transition-colors duration-200 hover:bg-btn-hover-bg hover:text-btn-hover-fg"
              >
                <span>Live Demo</span>
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="relative bg-surface-muted px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-6 min-[901px]:flex-row min-[901px]:items-end">
          <div>
            <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
              <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
              SELECTED WORK
            </div>

            <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
              Projects that turn ideas into reality.
            </h2>

            <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
              Explore my software development, application, and technology
              projects.
            </p>
          </div>

          <a
            href="https://github.com/febrinurhidayat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-[13px] font-bold text-heading transition-colors duration-200 hover:border-blue hover:text-blue min-[901px]:self-auto"
          >
            <GithubIcon width={16} height={16} aria-hidden="true" />
            <span>View GitHub</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
