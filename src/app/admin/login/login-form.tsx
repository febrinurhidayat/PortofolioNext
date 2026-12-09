"use client";

import { useActionState, useState } from "react";
import { loginAdmin } from "@/app/admin/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

const initialState = { error: "" };

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAdmin,
    initialState,
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1224]/90 dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]">
      <CardContent className="p-6 sm:p-8">
        <form action={formAction} className="space-y-5">
          {/* Email Field */}
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
            >
              Email
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@portfolio.com"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isPending}
                aria-invalid={Boolean(state.error)}
                className="h-11 rounded-xl border-slate-200 bg-slate-50/50 pl-10 text-sm transition-all placeholder:text-slate-400 focus-visible:border-[#1E3A8A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/20 dark:border-slate-800 dark:bg-slate-900/50 dark:focus-visible:border-blue-500 dark:focus-visible:bg-slate-900"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
              >
                Password
              </Label>
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isPending}
                aria-invalid={Boolean(state.error)}
                className="h-11 rounded-xl border-slate-200 bg-slate-50/50 pl-10 pr-11 text-sm transition-all placeholder:text-slate-400 focus-visible:border-[#1E3A8A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/20 dark:border-slate-800 dark:bg-slate-900/50 dark:focus-visible:border-blue-500 dark:focus-visible:bg-slate-900"
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                disabled={isPending}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error Alert */}
          {state.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-3 text-xs font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isPending}
            className="group h-11 w-full rounded-xl bg-[#0F172A] text-sm font-medium text-white shadow-md shadow-[#0F172A]/15 transition-all hover:bg-[#1E3A8A] hover:shadow-lg hover:shadow-[#1E3A8A]/25 active:scale-[0.99] dark:bg-[#1E3A8A] dark:hover:bg-[#2563EB]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Memverifikasi...
              </>
            ) : (
              <>
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>
          <div className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400"
            >
              <ArrowLeft className="size-4" />
              Kembali ke Halaman Utama
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
