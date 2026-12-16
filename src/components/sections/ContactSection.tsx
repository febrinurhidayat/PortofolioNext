export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative bg-surface px-[var(--page-gutter)] py-[72px] sm:py-[90px] min-[901px]:py-[110px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[2px] text-blue uppercase">
          <span className="h-[2px] w-[30px] shrink-0 bg-blue" />
          HUBUNGI SAYA
        </div>
        <h2 className="mt-5 max-w-[650px] text-[clamp(30px,4vw,50px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-heading sm:tracking-[-0.04em]">
          Mari berkolaborasi dan menciptakan sesuatu yang bermanfaat.
        </h2>
        <p className="mt-5 max-w-[620px] text-[14px] leading-[1.8] text-muted sm:text-[15px] sm:leading-[1.9]">
          Tertarik untuk bekerja sama atau berdiskusi mengenai peluang kerja?
          Saya terbuka untuk terhubung dan bertukar ide.
        </p>
      </div>
    </section>
  );
}
