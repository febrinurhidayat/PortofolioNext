"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Calendar,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
} from "lucide-react";
import Image from "next/image";

type CertificateMedia = {
  id: string;
  url: string;
  type: "image";
  sortOrder: number;
};

type CertificateItem = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  validUntil?: string | null;
  credentialId?: string | null;
  image: string | null;
  credentialUrl?: string | null;
  skills: string[];
  media?: CertificateMedia[];
};

const dateFormat = (value: string) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
};

function CertificateCard({
  cert,
  index,
}: {
  cert: CertificateItem;
  index: number;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const slides = useMemo(() => {
    const items: { id: string; url: string }[] = [];

    if (cert.image) {
      items.push({
        id: `${cert.id}-cover`,
        url: cert.image,
      });
    }

    for (const item of cert.media ?? []) {
      if (item.url && item.url !== cert.image) {
        items.push({
          id: item.id,
          url: item.url,
        });
      }
    }

    return items;
  }, [cert.id, cert.image, cert.media]);

  const activeSlide = slides[currentSlide];
  const totalSlides = slides.length;

  function previousSlide() {
    setCurrentSlide((current) =>
      current === 0 ? totalSlides - 1 : current - 1,
    );
  }

  function nextSlide() {
    setCurrentSlide((current) =>
      current === totalSlides - 1 ? 0 : current + 1,
    );
  }

  useEffect(() => {
    if (!isModalOpen || totalSlides <= 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }

      if (event.key === "ArrowLeft") {
        setCurrentSlide((current) =>
          current === 0 ? totalSlides - 1 : current - 1,
        );
      }

      if (event.key === "ArrowRight") {
        setCurrentSlide((current) =>
          current === totalSlides - 1 ? 0 : current + 1,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, totalSlides]);

  return (
    <>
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
        {/* Carousel */}
        <div className="relative aspect-[16/11] w-full overflow-hidden border-b border-border bg-surface-soft">
          {!activeSlide ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
              <ImageIcon size={28} className="opacity-50" />
              <span className="text-xs">No certificate preview</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label={`View larger image: ${cert.title}`}
              className="h-full w-full cursor-zoom-in"
            >
              <Image
                key={activeSlide.id}
                src={activeSlide.url}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                alt={`${cert.title} - ${currentSlide + 1}`}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </button>
          )}

          {/* Date badge */}
          <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 font-mono text-[10.5px] font-semibold text-white backdrop-blur-xs">
            <Calendar
              size={11}
              aria-hidden="true"
              className="text-emerald-500"
            />
            {cert.validUntil
              ? `${dateFormat(cert.issueDate)} — ${dateFormat(cert.validUntil)}`
              : dateFormat(cert.issueDate)}
          </span>

          {/* Carousel navigation */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={previousSlide}
                aria-label="Previous image"
                className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-100 backdrop-blur-sm transition hover:bg-black/75 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next image"
                className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-100 backdrop-blur-sm transition hover:bg-black/75 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight size={19} />
              </button>

              {/* Slide counter */}
              <span className="absolute bottom-3 right-3 z-20 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                {currentSlide + 1} / {totalSlides}
              </span>

              {/* Dots */}
              <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-2 backdrop-blur-sm">
                {slides.map((slide, slideIndex) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setCurrentSlide(slideIndex)}
                    aria-label={`Go to image ${slideIndex + 1}`}
                    aria-current={
                      currentSlide === slideIndex ? "true" : undefined
                    }
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentSlide === slideIndex
                        ? "w-5 bg-white"
                        : "w-1.5 bg-white/55 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Certificate information */}
        <div className="flex flex-1 flex-col p-6">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-blue">
            <ShieldCheck
              size={15}
              className="shrink-0 text-green-500"
              aria-hidden="true"
            />
            <span className="line-clamp-1">{cert.issuer}</span>
          </div>

          <h3 className="mt-2 text-[17.5px] leading-snug font-extrabold text-heading transition-colors duration-200 group-hover:text-blue">
            {cert.title}
          </h3>

          {cert.credentialId && (
            <p className="mt-2 font-mono text-[11.5px] text-subtle">
              ID: {cert.credentialId}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-1.5">
            {cert.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-border bg-surface-soft px-2.5 py-1 text-[11.5px] font-semibold text-text"
              >
                {skill}
              </span>
            ))}
          </div>

          {cert.credentialUrl && (
            <div className="mt-6 border-t border-border pt-4">
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-[12.5px] font-bold text-heading transition-colors duration-200 hover:border-blue hover:bg-btn-hover-bg hover:text-btn-hover-fg"
              >
                <span>View Credential</span>
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </motion.article>

      {/* Image lightbox modal */}
      {isModalOpen && activeSlide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={cert.title}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{cert.title}</p>
                <p className="mt-1 text-xs text-white/60">
                  {currentSlide + 1} dari {totalSlides}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close preview"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <span className="text-2xl leading-none">×</span>
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-black/40">
              <Image
                key={activeSlide.id}
                src={activeSlide.url}
                alt={cert.title}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                sizes="(max-width: 768px) 100vw, 80vw"
                className="max-h-[80vh] max-w-full rounded-lg object-contain"
              />

              {totalSlides > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previousSlide}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
                  >
                    <ChevronLeft size={22} />
                  </button>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

type CertificatesSectionProps = {
  certificates: CertificateItem[];
};

export function CertificatesSection({
  certificates,
}: CertificatesSectionProps) {
  return (
    <section
      id="certificates"
      className="relative bg-surface-muted px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
          <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
          SERTIFIKAT SAYA
        </div>

        <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
          Sertifikat dan pencapaian yang telah saya peroleh.
        </h2>

        <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
          Berikut adalah kumpulan sertifikat kompetensi, dan pengalaman yang
          saya dapatkan selama perjalanan pendidikan dan pengembangan karier.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, index) => (
            <CertificateCard key={cert.id} cert={cert} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
