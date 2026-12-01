"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

function JsonText({ children }: { children: ReactNode }) {
  return <span className="text-[#f4f4f5]">{children}</span>;
}

export function JsonWindow() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="visual-card-wrap relative z-[2] w-[min(460px,100%)]">
      <motion.div
        whileHover={
          shouldReduceMotion ? undefined : { rotateX: -2, rotateY: 3, scale: 1.02 }
        }
        transition={{ duration: 0.35 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full rounded-[16px] border border-white/12 bg-[#050505] px-[18px] pt-[18px] pb-[42px] text-[#f4f4f5] shadow-[0_24px_50px_rgba(10,18,36,0.22)] sm:rounded-[20px] sm:px-6 sm:pt-[22px] sm:pb-[46px]"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="inline-block h-[13px] w-[13px] rounded-full bg-[#ff3b30]" />
            <span className="inline-block h-[13px] w-[13px] rounded-full bg-[#ffcc00]" />
            <span className="inline-block h-[13px] w-[13px] rounded-full bg-[#28cd41]" />
          </div>
        </div>

        <pre className="m-0 font-mono text-[clamp(11px,2.9vw,12.5px)] leading-[1.6] whitespace-pre-wrap text-[#f4f4f5] [overflow-wrap:anywhere]">
          <code>
            <JsonText>{"{"}</JsonText>
            {"\n  "}
            <JsonText>&quot;data&quot;</JsonText>
            {": "}
            <JsonText>{"{"}</JsonText>
            {"\n    "}
            <JsonText>&quot;status&quot;</JsonText>
            {": "}
            <JsonText>200</JsonText>
            {",\n    "}
            <JsonText>&quot;message&quot;</JsonText>
            {": "}
            <JsonText>&quot;Success&quot;</JsonText>
            {",\n    "}
            <JsonText>&quot;profile&quot;</JsonText>
            {": "}
            <JsonText>{"{"}</JsonText>
            {"\n      "}
            <JsonText>&quot;nama&quot;</JsonText>
            {": "}
            <JsonText>&quot;Febri Nur Hidayat&quot;</JsonText>
            {",\n      "}
            <JsonText>&quot;email&quot;</JsonText>
            {": "}
            <JsonText>&quot;febrinurhidayat35364@gmail.com&quot;</JsonText>
            {",\n      "}
            <JsonText>&quot;pendidikan&quot;</JsonText>
            {": "}
            <JsonText>&quot;S1 Informatika&quot;</JsonText>
            {",\n      "}
            <JsonText>&quot;universitas&quot;</JsonText>
            {": "}
            <JsonText>&quot;Universitas Amikom Purwokerto&quot;</JsonText>
            {"\n    "}
            <JsonText>{"}"}</JsonText>
            {"\n  "}
            <JsonText>{"}"}</JsonText>
            {"\n"}
            <JsonText>{"}"}</JsonText>
          </code>
        </pre>

        <span className="absolute right-[18px] bottom-[14px] font-mono text-[11px] tracking-[0.04em] text-[#f4f4f5] sm:right-6 sm:bottom-4">
          profile.json
        </span>
      </motion.div>
    </div>
  );
}