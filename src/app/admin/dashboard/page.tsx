
import {
  LayoutDashboard,
  FolderKanban,
  Code2,
  Award,
  PanelsTopLeft,
  Eye,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { createClient } from "@/lib/supabase/server";

type StatCardProps = {
  title: string;
  value: number | string;
  description: string;
  icon: React.ElementType;
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card className="border-border/70 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-3xl font-bold tracking-tight">
          {value}
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    introResult,
    projectsResult,
    publishedResult,
    skillsResult,
    certificatesResult,
  ] = await Promise.all([
    supabase
      .from("intro_cards")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("projects")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("is_published", true),

    supabase
      .from("skills")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("certificates")
      .select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    {
      title: "Intro Cards",
      value: introResult.count ?? 0,
      description: "Kartu informasi profil",
      icon: PanelsTopLeft,
      error: introResult.error,
    },
    {
      title: "Total Projects",
      value: projectsResult.count ?? 0,
      description: "Seluruh proyek portofolio",
      icon: FolderKanban,
      error: projectsResult.error,
    },
    {
      title: "Published Projects",
      value: publishedResult.count ?? 0,
      description: "Proyek yang ditampilkan",
      icon: Eye,
      error: publishedResult.error,
    },
    {
      title: "Total Skills",
      value: skillsResult.count ?? 0,
      description: "Keahlian yang tersimpan",
      icon: Code2,
      error: skillsResult.error,
    },
    {
      title: "Certificates",
      value: certificatesResult.count ?? 0,
      description: "Sertifikat yang tersimpan",
      icon: Award,
      error: certificatesResult.error,
    },
  ];

  const hasError = stats.some((stat) => stat.error);

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="size-4" />
          <span>Administration</span>
          <span>/</span>
          <span>Dashboard</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Selamat datang kembali! Berikut ringkasan konten
            portofolio kamu.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.error ? "--" : stat.value}
            description={
              stat.error
                ? "Gagal mengambil data dari database"
                : stat.description
            }
            icon={stat.icon}
          />
        ))}
      </div>

      {/* Database Status */}
      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
            Status Database
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="flex items-center gap-3">
            <div
              className={`size-2.5 rounded-full ${
                hasError ? "bg-destructive" : "bg-emerald-500"
              }`}
            />

            <div>
              <p className="text-sm font-medium">
                {hasError
                  ? "Ada masalah saat mengambil data"
                  : "Supabase terhubung"}
              </p>

              <p className="text-xs text-muted-foreground">
                {hasError
                  ? "Periksa konfigurasi database dan kebijakan RLS."
                  : "Data statistik berhasil dimuat dari database."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
