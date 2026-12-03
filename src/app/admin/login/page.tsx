import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./login-form";

export default async function AdminLoginPage() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (data?.claims?.sub) {
    const { data: isAdmin } = await supabase.rpc("is_portfolio_admin");

    if (isAdmin === true) {
      redirect("/admin/dashboard");
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 text-slate-900 dark:bg-[#060B19] dark:text-slate-100">
      {/* Subtle Architectural Grid Background */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a0a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a0a_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]"
        aria-hidden="true"
      />

      {/* Top Navy Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[#1E3A8A]/15 blur-[110px] dark:bg-[#1E3A8A]/30"
        aria-hidden="true"
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-[420px]">
        {/* Brand Identity Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#1E3A8A]/20 bg-[#1E3A8A]/5 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#1E3A8A] uppercase dark:border-blue-400/20 dark:bg-blue-950/50 dark:text-blue-300">
            <ShieldCheck className="size-3.5" />
            Portfolio Workspace
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Masuk untuk mengelola proyek, artikel, dan profil.
          </p>
        </div>

        {/* Form Card */}
        <LoginForm />

        {/* Security Footer */}
        <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
          Protected Area &bull; Authorized Administrator Only
        </p>
      </div>
    </main>
  );
}