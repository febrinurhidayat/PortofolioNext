
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./login-form";

export default async function AdminLoginPage() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (data?.claims?.sub) {
    const { data: isAdmin } = await supabase.rpc(
      "is_portfolio_admin"
    );

    if (isAdmin === true) {
      redirect("/admin/dashboard");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium tracking-[0.2em] text-primary">
            PORTFOLIO ADMINISTRATION
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Febri Nur Hidayat
          </p>
        </div>

        <LoginForm />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Protected area · Authorized administrators only
        </p>
      </div>
    </main>
  );
}
