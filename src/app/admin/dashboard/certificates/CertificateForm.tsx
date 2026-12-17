"use client";

import {
  useState,
  type FormEvent,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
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
  ArrowLeft,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

type CertificateMedia = {
  id: string;
  file_url: string;
  file_type: "image";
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

type FormErrors = Record<string, string>;

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p className="text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

export default function CertificateForm({
  certificate,
  availableSkills,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const isEdit = Boolean(certificate);

  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  const [retainedMedia, setRetainedMedia] = useState<CertificateMedia[]>(
    [...(certificate?.certificate_media ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
  );

  const [form, setForm] = useState({
    id: certificate?.id ?? "",
    title: certificate?.title ?? "",
    issuer: certificate?.issuer ?? "",
    issue_date: certificate?.issue_date ?? "",
    valid_until: certificate?.valid_until ?? "",
    credential_id: certificate?.credential_id ?? "",
    credential_url: certificate?.credential_url ?? "",
    skills: certificate?.certificate_skills.map((item) => item.skill) ?? [],
    is_published: certificate?.is_published ?? false,
    sort_order: String(certificate?.sort_order ?? 0),
  });

  function updateField(
    field: keyof typeof form,
    value: string | boolean | string[],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  }

  function toggleSkill(skill: string, checked: boolean) {
    setForm((previous) => ({
      ...previous,
      skills: checked
        ? [...previous.skills, skill]
        : previous.skills.filter((item) => item !== skill),
    }));
  }

  function validateForm() {
    const newErrors: FormErrors = {};

    if (!form.id.trim()) {
      newErrors.id = "ID sertifikat wajib diisi.";
    }

    if (!form.title.trim()) {
      newErrors.title = "Nama sertifikat wajib diisi.";
    }

    if (!form.issuer.trim()) {
      newErrors.issuer = "Penerbit sertifikat wajib diisi.";
    }

    if (!form.issue_date) {
      newErrors.issue_date = "Tanggal terbit wajib diisi.";
    }

    if (form.valid_until && form.issue_date) {
      if (form.valid_until < form.issue_date) {
        newErrors.valid_until =
          "Tanggal berlaku tidak boleh sebelum tanggal terbit.";
      }
    }

    if (!form.sort_order.trim()) {
      newErrors.sort_order = "Urutan wajib diisi.";
    } else if (!Number.isInteger(Number(form.sort_order))) {
      newErrors.sort_order = "Urutan harus berupa bilangan bulat.";
    } else if (Number(form.sort_order) < 0) {
      newErrors.sort_order = "Urutan tidak boleh negatif.";
    }

    if (form.credential_url.trim()) {
      try {
        const url = new URL(form.credential_url.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          newErrors.credential_url = "URL harus menggunakan HTTP atau HTTPS.";
        }
      } catch {
        newErrors.credential_url = "Masukkan URL yang valid.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function addFiles(files: File[]) {
    const validFiles: File[] = [];

    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: format file tidak didukung.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: ukuran maksimal 50 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles((previous) => [...previous, ...validFiles]);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) => previous.filter((_, i) => i !== index));
  }

  function removeRetainedMedia(id: string) {
    setRetainedMedia((previous) => previous.filter((item) => item.id !== id));
  }

  async function uploadImages(certificateId: string) {
    const uploadedPaths: string[] = [];

    const uploadedMedia: {
      file_url: string;
      file_type: "image";
      sort_order: number;
    }[] = [];

    try {
      for (const [index, file] of selectedFiles.entries()) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";

        const path = `${certificateId}/${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from("certificates")
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });

        if (error) throw error;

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

      return { uploadedPaths, uploadedMedia };
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("certificates").remove(uploadedPaths);
      }

      throw error;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) {
      toast.error("Periksa kembali data yang wajib diisi.");
      return;
    }

    if (isSaving) return;

    setIsSaving(true);

    let uploadedPaths: string[] = [];

    try {
      const { uploadedPaths: paths, uploadedMedia } = await uploadImages(
        form.id.trim(),
      );

      uploadedPaths = paths;

      const media = [
        ...retainedMedia.map((item, index) => ({
          id: item.id,
          file_url: item.file_url,
          file_type: item.file_type,
          sort_order: index,
        })),
        ...uploadedMedia.map((item, index) => ({
          ...item,
          sort_order: retainedMedia.length + index,
        })),
      ];

      const payload: CertificateInput = {
        id: form.id.trim(),
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        issue_date: form.issue_date,
        valid_until: form.valid_until.trim() || "",
        credential_id: form.credential_id.trim() || "",
        credential_url: form.credential_url.trim() || "",
        image_url: media[0]?.file_url ?? "",
        skills: form.skills,
        is_published: form.is_published,
        sort_order: Number(form.sort_order),
        media,
      };

      const result = isEdit
        ? await updateCertificate(certificate!.id, payload)
        : await createCertificate(payload);

      if (!result.success) {
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("certificates").remove(uploadedPaths);
          uploadedPaths = [];
        }

        toast.error(result.message || "Gagal menyimpan sertifikat.");
        return;
      }

      toast.success(
        isEdit
          ? "Sertifikat berhasil diperbarui."
          : "Sertifikat berhasil ditambahkan.",
      );

      router.push("/admin/dashboard/certificates");
      router.refresh();
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("certificates").remove(uploadedPaths);
      }

      console.error("Certificate form error:", error);

      toast.error("Terjadi kesalahan saat menyimpan sertifikat.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEdit ? "Edit Sertifikat" : "Tambah Sertifikat"}
        </h1>

        <p className="text-sm text-muted-foreground">
          {isEdit
            ? "Perbarui informasi sertifikat."
            : "Tambahkan sertifikat baru ke portofolio."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Informasi Sertifikat */}
        <section className="space-y-5 rounded-xl border bg-card p-6">
          <h2 className="font-semibold">Informasi Sertifikat</h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="id">
                ID Sertifikat <span className="text-red-500">*</span>
              </Label>

              <Input
                id="id"
                value={form.id}
                disabled={isEdit}
                aria-invalid={!!errors.id}
                aria-describedby={errors.id ? "id-error" : undefined}
                onChange={(e) => updateField("id", e.target.value)}
              />

              <div className="text-red-500" id="id-error">
                <FieldError message={errors.id} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sort_order">
                Urutan <span className="text-red-500">*</span>
              </Label>

              <Input
                id="sort_order"
                type="number"
                min="0"
                step="1"
                value={form.sort_order}
                aria-invalid={!!errors.sort_order}
                aria-describedby={
                  errors.sort_order ? "sort_order-error" : undefined
                }
                onChange={(e) => updateField("sort_order", e.target.value)}
              />

              <div className="text-red-500" id="sort_order-error">
                <FieldError message={errors.sort_order} />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">
                Nama Sertifikat <span className="text-red-500">*</span>
              </Label>

              <Input
                id="title"
                value={form.title}
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? "title-error" : undefined}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Masukkan nama sertifikat"
              />

              <div className="text-red-500" id="title-error">
                <FieldError message={errors.title} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="issuer">
                Penerbit <span className="text-red-500">*</span>
              </Label>

              <Input
                id="issuer"
                value={form.issuer}
                aria-invalid={!!errors.issuer}
                aria-describedby={errors.issuer ? "issuer-error" : undefined}
                onChange={(e) => updateField("issuer", e.target.value)}
                placeholder="Masukkan nama penerbit"
              />

              <div className="text-red-500" id="issuer-error">
                <FieldError message={errors.issuer} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="credential_id">Credential ID</Label>

              <Input
                id="credential_id"
                value={form.credential_id}
                onChange={(e) => updateField("credential_id", e.target.value)}
                placeholder="Masukkan credential ID"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="issue_date">
                Tanggal Terbit <span className="text-red-500">*</span>
              </Label>

              <Input
                id="issue_date"
                type="date"
                value={form.issue_date}
                aria-invalid={!!errors.issue_date}
                aria-describedby={
                  errors.issue_date ? "issue_date-error" : undefined
                }
                onChange={(e) => updateField("issue_date", e.target.value)}
              />

              <div className="text-red-500" id="issue_date-error">
                <FieldError message={errors.issue_date} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="valid_until">Berlaku Hingga</Label>

              <Input
                id="valid_until"
                type="date"
                value={form.valid_until}
                aria-invalid={!!errors.valid_until}
                aria-describedby={
                  errors.valid_until ? "valid_until-error" : undefined
                }
                onChange={(e) => updateField("valid_until", e.target.value)}
              />

              <div className="text-red-500" id="valid_until-error">
                <FieldError message={errors.valid_until} />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="credential_url">Credential URL</Label>

              <Input
                id="credential_url"
                type="url"
                value={form.credential_url}
                aria-invalid={!!errors.credential_url}
                aria-describedby={
                  errors.credential_url ? "credential_url-error" : undefined
                }
                onChange={(e) => updateField("credential_url", e.target.value)}
                placeholder="https://..."
              />

              <div className="text-red-500" id="credential_url-error">
                <FieldError message={errors.credential_url} />
              </div>
            </div>
          </div>
        </section>

        {/* Media Sertifikat */}
        <section className="space-y-5 rounded-xl border bg-card p-6">
          <div>
            <h2 className="font-semibold">Media Sertifikat</h2>

            <p className="text-sm text-muted-foreground">
              Format JPEG, PNG, atau WebP. Maksimal 50 MB per gambar.
            </p>
          </div>

          <label
            htmlFor="certificate-images"
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setIsDragging(false);
              }
            }}
            onDrop={handleDrop}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center transition hover:bg-muted/50 ${
              isDragging ? "border-primary bg-muted/50" : ""
            }`}
          >
            <ImagePlus className="size-8 text-muted-foreground" />

            <span className="text-sm font-medium">
              Klik untuk memilih gambar
            </span>

            <span className="text-xs text-muted-foreground">
              JPEG, PNG, WebP — klik atau seret gambar ke sini
            </span>

            <input
              id="certificate-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {retainedMedia.length > 0 && (
            <div className="space-y-3">
              <Label>Gambar tersimpan</Label>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {retainedMedia.map((media) => (
                  <div
                    key={media.id}
                    className="relative overflow-hidden rounded-lg border"
                  >
                    <img
                      src={media.file_url}
                      alt="Media sertifikat"
                      className="h-40 w-full object-cover"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="absolute right-2 top-2 text-red-500 hover:text-red-500"
                      onClick={() => removeRetainedMedia(media.id)}
                      aria-label="Hapus gambar tersimpan"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <Label>Gambar baru</Label>

              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Upload className="size-4 shrink-0 text-muted-foreground" />

                    <span className="truncate text-sm">{file.name}</span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSelectedFile(index)}
                    aria-label={`Hapus ${file.name}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Keterampilan */}
        <section className="space-y-5 rounded-xl border bg-card p-6">
          <h2 className="font-semibold">Keterampilan Terkait</h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableSkills.map((skill) => (
              <label
                key={skill.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border p-3"
              >
                <Checkbox
                  checked={form.skills.includes(skill.name)}
                  onCheckedChange={(checked) =>
                    toggleSkill(skill.name, checked === true)
                  }
                />

                <span className="text-sm">{skill.name}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Publikasi */}
        <section className="rounded-xl border bg-card p-6">
          <label className="flex cursor-pointer items-center gap-3">
            <Checkbox
              checked={form.is_published}
              onCheckedChange={(checked) =>
                updateField("is_published", checked === true)
              }
            />

            <div>
              <p className="text-sm font-medium">Publikasikan sertifikat</p>

              <p className="text-xs text-muted-foreground">
                Sertifikat akan ditampilkan di halaman portofolio.
              </p>
            </div>
          </label>
        </section>

        {/* Tombol Aksi */}
        <div className="flex flex-row justify-end gap-3">
          <Link
            href="/admin/dashboard/certificates"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" />
            Batal
          </Link>

          <Button
            type="submit"
            disabled={isSaving}
            className="h-10 gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="size-4" />
                {isEdit ? "Simpan Perubahan" : "Tambah Sertifikat"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
