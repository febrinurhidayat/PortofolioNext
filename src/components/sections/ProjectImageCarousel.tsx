"use client";

import { useRef, useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, FolderGit2 } from "lucide-react";
import Image from "next/image";

type ProjectImageCarouselProps = {
  projectId: string;
  projectTitle: string;
  images: string[];
};

export function ProjectImageCarousel({
  projectId,
  projectTitle,
  images,
}: ProjectImageCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const preloadedImages = useRef(new Set<string>());

  const totalSlides = images.length;
  const hasMultiple = totalSlides > 1;

  // Preload hanya gambar yang akan segera digunakan.
  const preloadSlide = (index: number) => {
    const imageUrl = images[index];

    if (!imageUrl || preloadedImages.current.has(imageUrl)) return;

    preloadedImages.current.add(imageUrl);

    const image = new window.Image();
    image.src = imageUrl;
  };

  const changeSlide = (e: MouseEvent<HTMLButtonElement>, direction: number) => {
    e.preventDefault();
    e.stopPropagation();

    setCurrentSlide((prev) => {
      return (prev + direction + totalSlides) % totalSlides;
    });
  };

  const selectSlide = (e: MouseEvent<HTMLButtonElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide(index);
  };

  const handleImageError = () => {
    setFailedSlides((prev) => ({
      ...prev,
      [currentSlide]: true,
    }));
  };

  return (
    <div className="relative aspect-[1900/907] w-full overflow-hidden border-b border-border bg-surface-soft">
      {totalSlides > 0 && !failedSlides[currentSlide] ? (
        <Image
          src={images[currentSlide]}
          alt={`${projectTitle} — preview ${currentSlide + 1}`}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          width={1900}
          height={907}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top_right,var(--blue-light),transparent_65%)] p-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-blue shadow-xs">
            <FolderGit2 size={20} aria-hidden="true" />
          </div>

          <span className="font-mono text-[11px] font-medium text-muted">
            {projectId}-preview
          </span>
        </div>
      )}

      {hasMultiple && (
        <>
          <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white backdrop-blur-xs">
            {currentSlide + 1} / {totalSlides}
          </span>

          <button
            type="button"
            onClick={(e) => changeSlide(e, -1)}
            onPointerEnter={() =>
              preloadSlide((currentSlide - 1 + totalSlides) % totalSlides)
            }
            onFocus={() =>
              preloadSlide((currentSlide - 1 + totalSlides) % totalSlides)
            }
            aria-label="Previous project image"
            className="absolute top-1/2 left-2.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white transition-colors duration-200 hover:bg-blue min-[901px]:opacity-0 min-[901px]:group-hover:opacity-100"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={(e) => changeSlide(e, 1)}
            onPointerEnter={() =>
              preloadSlide((currentSlide + 1) % totalSlides)
            }
            onFocus={() => preloadSlide((currentSlide + 1) % totalSlides)}
            aria-label="Next project image"
            className="absolute top-1/2 right-2.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white transition-colors duration-200 hover:bg-blue min-[901px]:opacity-0 min-[901px]:group-hover:opacity-100"
          >
            <ChevronRight size={16} />
          </button>

          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-2 backdrop-blur-sm">
            {images.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={(e) => selectSlide(e, index)}
                onPointerEnter={() => preloadSlide(index)}
                onFocus={() => preloadSlide(index)}
                aria-label={`Go to image ${index + 1}`}
                aria-current={currentSlide === index ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentSlide === index
                    ? "w-5 bg-white"
                    : "w-1.5 bg-white/55 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
