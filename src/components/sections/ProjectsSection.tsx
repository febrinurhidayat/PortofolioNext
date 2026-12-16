"use client";

import { ArrowUpRight } from "lucide-react";
import { ProjectImageCarousel } from "./ProjectImageCarousel";
import { GithubIcon } from "@/components/ui/SocialIcons";
import Link from "next/link";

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

function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[16px] border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-card-hover-border hover:shadow-card">
      <ProjectImageCarousel
        projectId={project.id}
        projectTitle={project.title}
        images={project.images}
      />

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-[18px] leading-snug font-extrabold text-heading transition-colors duration-200 group-hover:text-blue">
          {project.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.75] text-muted">
          {project.description}
        </p>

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
    </article>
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
              KARYA SAYA
            </div>

            <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
              Beberapa proyek yang telah saya kerjakan.
            </h2>

            <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
              Kumpulan proyek pengembangan web, aplikasi, dan eksplorasi
              teknologi yang saya buat selama belajar maupun pengalaman
              profesional.
            </p>
          </div>

          <Link
            href="https://github.com/febrinurhidayat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-[13px] font-bold text-heading transition-colors duration-200 hover:border-blue hover:text-blue min-[901px]:self-auto"
          >
            <GithubIcon width={16} height={16} aria-hidden="true" />
            <span>Lihat GitHub</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
