
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import AdminSidebar from "./admin-sidebar";
import AdminPageHeader from "./admin-page-header";

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims?.sub) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error } = await supabase.rpc(
    "is_portfolio_admin"
  );

  if (error || isAdmin !== true) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return (
    <SidebarProvider>
      <AdminSidebar />

      <SidebarInset className="min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />

          <Separator
            orientation="vertical"
            className="mr-2 h-4"
          />

          <AdminPageHeader />
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
