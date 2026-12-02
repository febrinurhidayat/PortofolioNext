"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  createCertificate,
  updateCertificate,
  type CertificateInput,
} from "@/app/admin/actions";
import { toast } from "sonner";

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
import { Checkbox } from "@/components/ui/checkbox";

import { Plus, Upload, X, Loader2, Edit } from "lucide-react";

type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  valid_until: string | null;
  credential_id: string | null;
  image_url: string;
  credential_url: string | null;
  is_published: boolean;
  sort_order: number;
  certificate_skills: { skill: string }[];
};

type SkillOption = {
  id: string;
  name: string;
};

type Props = {
  certificate?: Certificate;
  availableSkills: SkillOption[];
};

const initialForm: CertificateInput = {
  id: "",
  title: "",
  issuer: "",
  issue_date: "",
  valid_until: "",
  credential_id: "",
  image_url: "",
  credential_url: "",
  skills: [],
  is_published: true,
  sort_order: 0,
};

export function CertificateFormDialog({ certificate, availableSkills }: Props) {
  const isEdit = Boolean(certificate);

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [form, setForm] = useState<CertificateInput>(() => ({
    ...initialForm,
    ...(certificate
      ? {
          id: certificate.id,
          title: certificate.title,
          issuer: certificate.issuer,
          issue_date: certificate.issue_date,
          valid_until: certificate.valid_until ?? "",
          credential_id: certificate.credential_id ?? "",
          image_url: certificate.image_url,
          credential_url: certificate.credential_url ?? "",
          skills:
            certificate.certificate_skills?.map((item) => item.skill) ?? [],
          is_published: certificate.is_published,
          sort_order: certificate.sort_order,
        }
      : {}),
  }));

  function updateField<K extends keyof CertificateInput>(
    key: K,
    value: CertificateInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function toggleSkill(skillName: string, checked: boolean) {
    setForm((current) => ({
      ...current,
      skills: checked
        ? [...current.skills, skillName]
        : current.skills.filter((skill) => skill !== skillName),
    }));
  }

  function handleFileChange(file: File | null) {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Format gambar harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setSelectedFile(file);
  }

  async function uploadCertificateImage() {
    if (!selectedFile) return form.image_url;

    setIsUploading(true);

    try {
      const supabase = createClient();

      const safeName = selectedFile.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, "-");

      const filePath = `${form.id.trim()}/${Date.now()}-${safeName}`;

      const { error } = await supabase.storage
        .from("certificates")
        .upload(filePath, selectedFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: selectedFile.type,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("certificates")
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal mengunggah gambar sertifikat.";

      toast.error(message);
      return null;
    } finally {
      setIsUploading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.id.trim() || !form.title.trim() || !form.issuer.trim()) {
      toast.error("ID, nama sertifikat, dan penerbit wajib diisi.");
      return;
    }

    if (!form.issue_date) {
      toast.error("Tanggal terbit wajib diisi.");
      return;
    }

    startTransition(async () => {
      const imageUrl = await uploadCertificateImage();

      if (!imageUrl) {
        if (selectedFile) return;
        toast.error("Gambar sertifikat wajib diisi.");
        return;
      }

      const payload: CertificateInput = {
        ...form,
        image_url: imageUrl,
      };

      const result = isEdit
        ? await updateCertificate(certificate!.id, payload)
        : await createCertificate(payload);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      window.location.reload();
    });
  }

  const previewUrl = selectedFile
    ? URL.createObjectURL(selectedFile)
    : form.image_url;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            size={isEdit ? "icon" : "default"}
            variant="outline"
            className={
              isEdit
                ? undefined
                : "bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
            }
            aria-label={isEdit ? "Edit sertifikat" : undefined}
          >
            {isEdit ? (
              <Edit className="size-4 text-amber-500" />
            ) : (
              <>
                <Plus className="mr-2 size-4" />
                Tambah Sertifikat
              </>
            )}
          </Button>
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Sertifikat" : "Tambah Sertifikat"}
          </DialogTitle>
          <DialogDescription>
            Lengkapi informasi sertifikat yang ingin ditampilkan di portofolio.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="certificate-id">ID Sertifikat</Label>
              <Input
                id="certificate-id"
                value={form.id}
                onChange={(e) => updateField("id", e.target.value)}
                placeholder="contoh: dicoding-python"
                disabled={isEdit}
                required
              />
              <p className="text-xs text-muted-foreground">
                Gunakan ID unik tanpa spasi.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificate-order">Urutan</Label>
              <Input
                id="certificate-order"
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  updateField("sort_order", Number(e.target.value))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="certificate-title">Nama Sertifikat</Label>
            <Input
              id="certificate-title"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Contoh: Belajar Dasar Pemrograman Web"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="certificate-issuer">Penerbit</Label>
            <Input
              id="certificate-issuer"
              value={form.issuer}
              onChange={(e) => updateField("issuer", e.target.value)}
              placeholder="Contoh: Dicoding Indonesia"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="issue-date">Tanggal Terbit</Label>
              <Input
                id="issue-date"
                type="date"
                value={form.issue_date}
                onChange={(e) => updateField("issue_date", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="valid-until">Berlaku Sampai</Label>
              <Input
                id="valid-until"
                type="date"
                value={form.valid_until}
                onChange={(e) => updateField("valid_until", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Kosongkan jika tidak memiliki masa berlaku.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="credential-id">Credential ID</Label>
            <Input
              id="credential-id"
              value={form.credential_id}
              onChange={(e) => updateField("credential_id", e.target.value)}
              placeholder="Nomor atau kode sertifikat"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="credential-url">Credential URL</Label>
            <Input
              id="credential-url"
              type="url"
              value={form.credential_url}
              onChange={(e) => updateField("credential_url", e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-3">
            <Label>Gambar Sertifikat</Label>

            {previewUrl ? (
              <div className="relative overflow-hidden rounded-lg border bg-muted">
                <img
                  src={previewUrl}
                  alt="Preview sertifikat"
                  className="max-h-56 w-full object-contain"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2"
                  onClick={() => {
                    setSelectedFile(null);
                    updateField("image_url", "");
                  }}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="certificate-image"
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition hover:bg-muted/50"
              >
                <Upload className="mb-2 size-6 text-muted-foreground" />
                <span className="text-sm font-medium">
                  Klik untuk memilih gambar
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, atau WebP (maksimal 5 MB)
                </span>
              </label>
            )}

            <Input
              id="certificate-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="space-y-3">
            <Label>Skill Terkait</Label>
            <p className="text-xs text-muted-foreground">
              Pilih skill yang relevan dengan sertifikat ini.
            </p>

            <div className="h-40 overflow-y-auto rounded-lg border p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {availableSkills.map((skill) => (
                  <label
                    key={skill.id}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={form.skills.includes(skill.name)}
                      onCheckedChange={(checked) =>
                        toggleSkill(skill.name, checked === true)
                      }
                    />
                    {skill.name}
                  </label>
                ))}

                {availableSkills.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Belum ada skill. Tambahkan skill terlebih dahulu.
                  </p>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={form.is_published}
              onCheckedChange={(checked) =>
                updateField("is_published", checked === true)
              }
            />
            Publikasikan sertifikat
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending || isUploading}
            >
              Batal
            </Button>

            <Button type="submit" disabled={isPending || isUploading}>
              {(isPending || isUploading) && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              {isEdit ? "Simpan Perubahan" : "Tambah Sertifikat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
