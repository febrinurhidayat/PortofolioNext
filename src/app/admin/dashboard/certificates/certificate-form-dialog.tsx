"use client";

import { useState, useTransition, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

import {
  createCertificate,
  updateCertificate,
  type CertificateInput,
} from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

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
  Plus,
  Upload,
  X,
  Loader2,
  Edit,
  ImageIcon,
} from "lucide-react";

type CertificateMedia = {
  id: string;
  file_url: string;
  file_type: "image" | "pdf";
  sort_order: number;
};

type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  valid_until: string | null;
  credential_id: string | null;
  image_url: string | null;
  credential_url: string | null;
  is_published: boolean;
  sort_order: number;
  certificate_skills: { skill: string }[];
  certificate_media: CertificateMedia[];
};

type SkillOption = {
  id: string;
  name: string;
};

type Props = {
  certificate?: Certificate;
  availableSkills: SkillOption[];
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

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
  media: [],
};

export function CertificateFormDialog({
  certificate,
  availableSkills,
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(certificate);

  const [open, setOpen] = useState(false);
  const [isPending] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [retainedMedia, setRetainedMedia] = useState<CertificateMedia[]>(() =>
    (certificate?.certificate_media ?? [])
      .filter((media) => media.file_type === "image")
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
  );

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
          image_url: certificate.image_url ?? "",
          credential_url: certificate.credential_url ?? "",
          skills:
            certificate.certificate_skills?.map((item) => item.skill) ?? [],
          is_published: certificate.is_published,
          sort_order: certificate.sort_order,
          media: [],
        }
      : {}),
  }));

  function resetForm() {
    setForm({
      ...initialForm,
      ...(certificate
        ? {
            id: certificate.id,
            title: certificate.title,
            issuer: certificate.issuer,
            issue_date: certificate.issue_date,
            valid_until: certificate.valid_until ?? "",
            credential_id: certificate.credential_id ?? "",
            image_url: certificate.image_url ?? "",
            credential_url: certificate.credential_url ?? "",
            skills:
              certificate.certificate_skills?.map((item) => item.skill) ?? [],
            is_published: certificate.is_published,
            sort_order: certificate.sort_order,
            media: [],
          }
        : {}),
    });

    setRetainedMedia(
      (certificate?.certificate_media ?? [])
        .filter((media) => media.file_type === "image")
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
    );

    setSelectedFiles([]);
  }

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (value) {
      resetForm();
    }
  }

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

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    const validFiles = files.filter((file) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: format gambar tidak didukung.`);
        return false;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: ukuran maksimal 5 MB.`);
        return false;
      }

      return true;
    });

    setSelectedFiles((previous) => [...previous, ...validFiles]);
    event.target.value = "";
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) =>
      previous.filter((_, i) => i !== index),
    );
  }

  function removeRetainedMedia(mediaId: string) {
    setRetainedMedia((previous) =>
      previous.filter((item) => item.id !== mediaId)
    );
  }

  async function uploadImages(certificateId: string) {
    const supabase = createClient();

    const uploadedPaths: string[] = [];
    const uploadedMedia: CertificateInput["media"] = [];

    try {
      for (const [index, file] of selectedFiles.entries()) {
        const extension =
          file.name.split(".").pop()?.toLowerCase() || "jpg";

        const path = `${certificateId}/${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from("certificates")
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (error) {
          throw new Error(error.message);
        }

        uploadedPaths.push(path);

        const { data } = supabase.storage
          .from("certificates")
          .getPublicUrl(path);

        uploadedMedia.push({
          file_url: data.publicUrl,
          file_type: "image",
          sort_order: retainedMedia.length + index,
        });
      }

      return { uploadedMedia, uploadedPaths };
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("certificates")
          .remove(uploadedPaths);
      }

      throw error;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.id.trim() || !form.title.trim() || !form.issuer.trim()) {
      toast.error("ID, nama sertifikat, dan penerbit wajib diisi.");
      return;
    }

    if (!form.issue_date) {
      toast.error("Tanggal terbit wajib diisi.");
      return;
    }

    const parsedSortOrder = Number(form.sort_order);

    if (!Number.isInteger(parsedSortOrder)) {
      toast.error("Urutan harus berupa bilangan bulat.");
      return;
    }

    setIsUploading(true);

    let uploadedPaths: string[] = [];

    try {
      const uploaded = await uploadImages(form.id.trim());
      uploadedPaths = uploaded.uploadedPaths;

      const combinedMedia: CertificateInput["media"] = [
        ...retainedMedia.map((item, idx) => ({
          id: item.id,
          file_url: item.file_url,
          file_type: "image" as const,
          sort_order: idx,
        })),
        ...uploaded.uploadedMedia,
      ];

      const payload: CertificateInput = {
        ...form,
        id: form.id.trim(),
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        issue_date: form.issue_date,
        valid_until: form.valid_until || "",
        credential_id: form.credential_id.trim(),
        credential_url: form.credential_url.trim(),
        image_url: combinedMedia[0]?.file_url ?? "",
        sort_order: parsedSortOrder,
        media: combinedMedia,
      };

      const result = isEdit
        ? await updateCertificate(certificate!.id, payload)
        : await createCertificate(payload);

      if (!result.success) {
        if (uploadedPaths.length > 0) {
          const supabase = createClient();
          await supabase.storage
            .from("certificates")
            .remove(uploadedPaths);
        }

        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      router.refresh();
    } catch (error) {
      if (uploadedPaths.length > 0) {
        const supabase = createClient();
        await supabase.storage
          .from("certificates")
          .remove(uploadedPaths);
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan sertifikat.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            size={isEdit ? "icon" : "default"}
            variant={isEdit ? "outline" : "default"}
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
            Lengkapi informasi sertifikat dan tambahkan gambar sertifikat.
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

          {/* Upload banyak gambar */}
          <div className="space-y-3">
            <div>
              <Label>Gambar Sertifikat</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, atau WebP. Maksimal 5 MB per gambar.
              </p>
            </div>

            <label
              htmlFor="certificate-images"
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition hover:bg-muted/50"
            >
              <Upload className="mb-2 size-6 text-muted-foreground" />
              <span className="text-sm font-medium">
                Klik untuk memilih gambar
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                Kamu dapat memilih beberapa gambar sekaligus.
              </span>
            </label>

            <Input
              id="certificate-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Gambar tersimpan */}
            {retainedMedia.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Gambar tersimpan ({retainedMedia.length})
                </p>

                {retainedMedia.map((media) => (
                  <div
                    key={media.id}
                    className="flex items-center gap-2 rounded-md border p-2"
                  >
                    <ImageIcon className="size-4 shrink-0 text-muted-foreground" />

                    <a
                      href={media.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 truncate text-xs hover:underline"
                    >
                      {media.file_url.split("/").pop()}
                    </a>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeRetainedMedia(media.id)}
                      title="Hapus gambar ini"
                    >
                      <X className="size-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Gambar baru */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Gambar baru ({selectedFiles.length})
                </p>

                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-2 rounded-md border p-2"
                  >
                    <ImageIcon className="size-4 shrink-0 text-muted-foreground" />

                    <span className="min-w-0 flex-1 truncate text-xs">
                      {file.name}
                    </span>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeSelectedFile(index)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skills */}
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

          {/* Publish */}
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

            <Button
              type="submit"
              disabled={isPending || isUploading}
            >
              {(isPending || isUploading) && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}

              {isPending || isUploading
                ? "Mengunggah..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Tambah Sertifikat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}