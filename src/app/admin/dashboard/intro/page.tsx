import { createClient } from "@/lib/supabase/server";
import { PiCardsFill } from "react-icons/pi";
import { RiDraftFill } from "react-icons/ri";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PanelsTopLeft } from "lucide-react";
import IntroFormDialog from "./intro-form-dialog";
import DeleteIntroButton from "./delete-intro-button";
import { MdPublishedWithChanges } from "react-icons/md";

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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Cards</CardTitle>
            <PiCardsFill className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cards.length}</div>
            <p className="text-xs text-muted-foreground">Semua cards</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Published
            </CardTitle>
            <MdPublishedWithChanges className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cards.filter((card) => card.is_published).length}
            </div>
            <p className="text-xs text-muted-foreground">Semua published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Drafts</CardTitle>
            <RiDraftFill className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cards.filter((card) => !card.is_published).length}
            </div>
            <p className="text-xs text-muted-foreground">Semua draft</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">Daftar Intro Cards</CardTitle>
            </div>
            <Badge variant="secondary">{cards.length} Cards</Badge>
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
                Tambahkan kartu pertama untuk mulai mengelola informasi
                portofolio.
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
                    <tr
                      key={card.id}
                      className="border-b last:border-0 hover:bg-muted/10"
                    >
                      <td className="px-3 py-4">
                        <Badge variant="outline">{card.sort_order}</Badge>
                      </td>

                      <td className="px-3 py-4 font-semibold">{card.number}</td>

                      <td className="max-w-[180px] px-3 py-4 font-medium">
                        {card.title}
                      </td>

                      <td className="max-w-[260px] truncate px-3 py-4 text-muted-foreground">
                        {card.description}
                      </td>

                      <td className="px-3 py-4">
                        {card.is_published ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white">
                            Published
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-amber-500 hover:bg-amber-600 text-white"
                          >
                            Draft
                          </Badge>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <IntroFormDialog mode="edit" card={card} />
                          <DeleteIntroButton id={card.id} title={card.title} />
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
