
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Plus,
  PanelsTopLeft,
  ArrowUpDown,
  Pencil,
} from "lucide-react";
import IntroFormDialog from "./intro-form-dialog";
import DeleteIntroButton from "./delete-intro-button";

export default async function IntroPage() {
  const supabase = await createClient();

  const { data: introCards, error } = await supabase
    .from("intro_cards")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
        Gagal mengambil data Intro Cards: {error.message}
      </div>
    );
  }

  const cards = introCards ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <PanelsTopLeft className="size-4" />
            <span>Dashboard</span>
            <span>/</span>
            <span>Intro Cards</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Intro Cards
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Kelola kartu informasi pada halaman portofolio.
          </p>
        </div>

        <IntroFormDialog mode="create" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/70 shadow-sm">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PanelsTopLeft className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Cards</p>
              <p className="text-2xl font-bold">{cards.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <PanelsTopLeft className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Published</p>
              <p className="text-2xl font-bold">
                {cards.filter((card) => card.is_published).length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <ArrowUpDown className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Draft</p>
              <p className="text-2xl font-bold">
                {cards.filter((card) => !card.is_published).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">Daftar Intro Cards</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Semua kartu yang tersimpan di database.
              </p>
            </div>

            <Badge variant="secondary">
              {cards.length} Data
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
                <PanelsTopLeft className="size-7 text-muted-foreground" />
              </div>
              <h3 className="font-semibold">Belum ada Intro Cards</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Tambahkan kartu pertama untuk mulai mengelola informasi portofolio.
              </p>
              <div className="mt-5">
                <IntroFormDialog mode="create" />
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3 font-medium">Urutan</th>
                    <th className="px-3 py-3 font-medium">Nomor</th>
                    <th className="px-3 py-3 font-medium">Judul</th>
                    <th className="px-3 py-3 font-medium">Deskripsi</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {cards.map((card) => (
                    <tr key={card.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-3 py-4">
                        <Badge variant="outline">
                          {card.sort_order}
                        </Badge>
                      </td>

                      <td className="px-3 py-4 font-semibold">
                        {card.number}
                      </td>

                      <td className="max-w-[180px] px-3 py-4 font-medium">
                        {card.title}
                      </td>

                      <td className="max-w-[260px] truncate px-3 py-4 text-muted-foreground">
                        {card.description}
                      </td>

                      <td className="px-3 py-4">
                        {card.is_published ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600">
                            Published
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            Draft
                          </Badge>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <IntroFormDialog
                            mode="edit"
                            card={card}
                          />
                          <DeleteIntroButton
                            id={card.id}
                            title={card.title}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
