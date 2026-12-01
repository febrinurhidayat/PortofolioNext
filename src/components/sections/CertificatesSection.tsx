"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Award, Calendar, ShieldCheck } from "lucide-react";
import { certificates, type CertificateItem } from "@/data/portfolio";

function CertificateCard({
  cert,
  index,
}: {
  cert: CertificateItem;
  index: number;
}) {
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setImgError(true);
    }
  }, []);

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.08, ease: "easeOut" }}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-card-hover-border hover:shadow-card"
    >
      {/* Thumbnail Gambar Sertifikat */}
      <div className="relative aspect-[16/11] w-full overflow-hidden border-b border-border bg-surface-soft">
        {!imgError ? (
          <img
            ref={imgRef}
            src={cert.image}
            alt={cert.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top_right,var(--blue-light),transparent_65%)] p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card text-blue shadow-xs">
              <Award size={22} aria-hidden="true" />
            </div>
            <span className="font-mono text-[11px] font-medium text-muted">
              {cert.id}.cert
            </span>
          </div>
        )}

        {/* Badge Tahun / Masa Berlaku di Pojok Kanan Atas */}
        <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 font-mono text-[10.5px] font-semibold text-white backdrop-blur-xs">
          <Calendar size={11} aria-hidden="true" />
          {cert.validUntil
            ? `${cert.issueDate} — ${cert.validUntil}`
            : cert.issueDate}
        </span>
      </div>

      {/* Konten Kartu */}
      <div className="flex flex-1 flex-col p-6">
        <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-blue">
          <ShieldCheck size={15} className="shrink-0 text-green-500" aria-hidden="true" />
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

        {/* Tag Kompetensi */}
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

        {/* Tombol Lihat / Verifikasi Sertifikat */}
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
  );
}

export function CertificatesSection() {
  return (
    <section
      id="certificates"
      className="relative bg-surface-muted px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header Section */}
        <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
          <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
          CERTIFICATIONS
        </div>

        <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
          Learning, growing, and building expertise.
        </h2>

        <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
          Verified certifications, intellectual property records, and
          professional recognitions throughout my journey.
        </p>

        {/* Grid Kartu Sertifikat */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, index) => (
            <CertificateCard key={cert.id} cert={cert} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}