"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Pencil, Plus } from "lucide-react";

import { createSkill, updateSkill, type SkillInput } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Skill = {
  id: string;
  name: string;
  icon_key: string;
  color: string;
  category: string;
  sort_order: number;
  is_published: boolean;
};

type Props = {
  skill?: Skill | null;
};

const defaultValues: SkillInput = {
  name: "",
  icon_key: "code",
  color: "#2563eb",
  category: "tech",
  sort_order: 0,
  is_published: true,
};

export function SkillFormDialog({ skill = null }: Props) {
  const router = useRouter();
  const isEdit = Boolean(skill);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState(skill?.name ?? "");
  const [iconKey, setIconKey] = useState(skill?.icon_key ?? "code");
  const [color, setColor] = useState(skill?.color ?? "#2563eb");
  const [category, setCategory] = useState(skill?.category ?? "tech");
  const [sortOrder, setSortOrder] = useState(String(skill?.sort_order ?? 0));
  const [isPublished, setIsPublished] = useState(skill?.is_published ?? true);

  function resetForm() {
    setName(skill?.name ?? "");
    setIconKey(skill?.icon_key ?? "code");
    setColor(skill?.color ?? "#2563eb");
    setCategory(skill?.category ?? "tech");
    setSortOrder(String(skill?.sort_order ?? 0));
    setIsPublished(skill?.is_published ?? true);
  }

  function handleOpenChange(value: boolean) {
    setOpen(value);

    if (value) {
      resetForm();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedOrder = Number(sortOrder);

    if (!Number.isInteger(parsedOrder)) {
      toast.error("Urutan harus berupa bilangan bulat.");
      return;
    }

    const input: SkillInput = {
      name: name.trim(),
      icon_key: iconKey.trim(),
      color: color.trim(),
      category: category.trim(),
      sort_order: parsedOrder,
      is_published: isPublished,
    };

    if (!input.name || !input.icon_key || !input.category) {
      toast.error("Lengkapi semua informasi skill.");
      return;
    }

    setLoading(true);

    try {
      const result = isEdit
        ? await updateSkill(skill!.id, input)
        : await createSkill(input);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan skill.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            size={isEdit ? "icon" : "default"}
            variant={isEdit ? "outline" : "default"}
            aria-label={isEdit ? "Edit skill" : undefined}
          >
            {isEdit ? (
              <Pencil className="size-4" />
            ) : (
              <>
                <Plus className="mr-2 size-4" />
                Tambah Skill
              </>
            )}
          </Button>
        }
      />

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Skill" : "Tambah Skill"}</DialogTitle>
          <DialogDescription>
            Kelola informasi keahlian yang ditampilkan pada portfolio.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="skill-name">Nama Skill</Label>
            <Input
              id="skill-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Flutter"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-category">Kategori</Label>

            <Select
              value={category}
              onValueChange={(value) => {
                if (value !== null) {
                  setCategory(value);
                }
              }}
              items={[
                { label: "Tech", value: "tech" },
                { label: "Tools", value: "tools" },
              ]}
            >
              <SelectTrigger id="skill-category" className="w-full">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="tech">Tech</SelectItem>
                <SelectItem value="tools">Tools</SelectItem>
              </SelectContent>
            </Select>

            <p className="text-xs text-muted-foreground">
              Pilih kategori tech atau tools.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-icon">Icon Key (react-icons)</Label>
            <Input
              id="skill-icon"
              value={iconKey}
              onChange={(event) => setIconKey(event.target.value)}
              placeholder="Contoh: code"
              required
            />
            <p className="text-xs text-muted-foreground">
              Gunakan nama ikon react-icons, misalnya code, database, terminal,
              dan monitor.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="skill-color">Warna</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="skill-color"
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  className="h-10 w-14 cursor-pointer p-1"
                />
                <Input
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  placeholder="#2563eb"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skill-order">Urutan</Label>
              <Input
                id="skill-order"
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-medium">Publish Skill</span>
              <span className="text-xs text-muted-foreground">
                Tampilkan skill pada halaman portfolio.
              </span>
            </span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Menyimpan...
                </>
              ) : isEdit ? (
                "Simpan Perubahan"
              ) : (
                "Tambah Skill"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
