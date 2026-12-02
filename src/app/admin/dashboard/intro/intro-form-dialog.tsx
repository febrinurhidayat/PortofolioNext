"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2, Edit } from "lucide-react";

import {
  createIntroCard,
  updateIntroCard,
  type IntroCardInput,
} from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

type IntroCard = {
  id: string;
  number: string;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
};

type Props = {
  mode: "create" | "edit";
  card?: IntroCard;
};

const emptyForm: IntroCardInput = {
  number: "",
  title: "",
  description: "",
  sort_order: 0,
  is_published: true,
};

export default function IntroFormDialog({ mode, card }: Props) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, startTransition] = useTransition();

  const [form, setForm] = useState<IntroCardInput>(
    card
      ? {
          number: card.number,
          title: card.title,
          description: card.description,
          sort_order: card.sort_order,
          is_published: card.is_published,
        }
      : emptyForm,
  );

  function handleOpenChange(value: boolean) {
    setOpen(value);

    if (value && mode === "create") {
      setForm(emptyForm);
    }

    if (value && mode === "edit" && card) {
      setForm({
        number: card.number,
        title: card.title,
        description: card.description,
        sort_order: card.sort_order,
        is_published: card.is_published,
      });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.number.trim() || !form.title.trim() || !form.description.trim()) {
      toast.error("Semua kolom wajib diisi.");
      return;
    }

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createIntroCard(form)
          : await updateIntroCard(card!.id, form);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            size={mode === "create" ? "default" : "icon"}
            variant="outline"
            aria-label={mode === "edit" ? "Edit Intro Card" : undefined}
            className={
              mode === "edit"
                ? undefined
                : "bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
            }
          >
            {mode === "create" ? (
              <>
                <Plus className="mr-2 size-4" />
                Tambah Card
              </>
            ) : (
              <Edit className="size-4 text-amber-500" />
            )}
          </Button>
        }
      />

      <DialogContent className="sm:max-w-[520px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Tambah Intro Card" : "Edit Intro Card"}
            </DialogTitle>
            <DialogDescription>
              Isi informasi kartu yang akan ditampilkan pada portofolio.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-5">
            <div className="space-y-2">
              <Label htmlFor="number">Nomor</Label>
              <Input
                id="number"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
                placeholder="Contoh: 01 atau 5+"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Judul</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Years of Learning"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Masukkan deskripsi kartu..."
                rows={4}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sort_order">Urutan tampil</Label>
              <Input
                id="sort_order"
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sort_order: Number(e.target.value),
                  })
                }
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="is_published">Publikasikan</Label>
                <p className="text-xs text-muted-foreground">
                  Tampilkan kartu di halaman portofolio.
                </p>
              </div>

              <Switch
                id="is_published"
                checked={form.is_published}
                onCheckedChange={(checked) =>
                  setForm({ ...form, is_published: checked })
                }
                disabled={loading}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Batal
            </Button>

            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              {mode === "create" ? "Simpan" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
