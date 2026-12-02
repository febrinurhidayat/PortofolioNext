"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  X,
  Upload,
  Image as ImageIcon,
  Loader2,
  Edit,
} from "lucide-react";

import {
  createProject,
  updateProject,
  type ProjectInput,
} from "@/app/admin/actions";

import { createClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ProjectData = {
  id: string;
  title: string;
  description: string;
  code_url: string | null;
  demo_url: string | null;
  is_published: boolean;
  sort_order: number;
  project_images?: {
    id?: string;
    image_url: string;
    sort_order: number;
  }[];
  project_tags?: {
    tag: string;
  }[];
};

type Props = {
  project?: ProjectData | null;
};

export function ProjectFormDialog({ project = null }: Props) {
  const router = useRouter();
  const isEdit = Boolean(project);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [id, setId] = useState(project?.id ?? "");
  const [title, setTitle] = useState(project?.title ?? "");
  const [description, setDescription] = useState(
    project?.description ?? ""
  );
  const [codeUrl, setCodeUrl] = useState(project?.code_url ?? "");
  const [demoUrl, setDemoUrl] = useState(project?.demo_url ?? "");
  const [sortOrder, setSortOrder] = useState(
    String(project?.sort_order ?? 0)
  );
  const [isPublished, setIsPublished] = useState(
    project?.is_published ?? true
  );

  const [images, setImages] = useState<string[]>(
    project?.project_images
      ?.slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => image.image_url) ?? []
  );

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [tags, setTags] = useState<string[]>(
    project?.project_tags?.map((item) => item.tag) ?? []
  );
  const [tagInput, setTagInput] = useState("");

  function resetForm() {
    setId(project?.id ?? "");
    setTitle(project?.title ?? "");
    setDescription(project?.description ?? "");
    setCodeUrl(project?.code_url ?? "");
    setDemoUrl(project?.demo_url ?? "");
    setSortOrder(String(project?.sort_order ?? 0));
    setIsPublished(project?.is_published ?? true);

    setImages(
      project?.project_images
        ?.slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => image.image_url) ?? []
    );

    setSelectedFiles([]);
    setTags(project?.project_tags?.map((item) => item.tag) ?? []);
    setTagInput("");
  }

  function handleOpenChange(value: boolean) {
    setOpen(value);

    if (value) {
      resetForm();
    }
  }

  function handleAddTag() {
    const value = tagInput.trim();

    if (!value) return;

    if (tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      toast.error("Tag sudah ditambahkan.");
      return;
    }

    setTags((previous) => [...previous, value]);
    setTagInput("");
  }

  function handleTagKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddTag();
    }
  }

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const validFiles = files.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: format gambar tidak didukung.`);
        return false;
      }

      if (file.size > 50 * 1024 * 1024) {
        toast.error(`${file.name}: ukuran maksimal 50 MB.`);
        return false;
      }

      return true;
    });

    setSelectedFiles((previous) => [...previous, ...validFiles]);

    event.target.value = "";
  }

  async function uploadImages(projectId: string) {
    const supabase = createClient();
    const uploadedPaths: string[] = [];
    const uploadedUrls: string[] = [];

    for (const file of selectedFiles) {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${projectId}/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("projects")
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        await supabase.storage
          .from("projects")
          .remove(uploadedPaths);

        throw new Error(error.message);
      }

      uploadedPaths.push(path);

      const { data } = supabase.storage
        .from("projects")
        .getPublicUrl(path);

      uploadedUrls.push(data.publicUrl);
    }

    return { uploadedUrls, uploadedPaths };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Judul project wajib diisi.");
      return;
    }

    if (!description.trim()) {
      toast.error("Deskripsi project wajib diisi.");
      return;
    }

    const projectId =
      id.trim() ||
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    if (!projectId) {
      toast.error("ID project tidak valid.");
      return;
    }

    const parsedSortOrder = Number(sortOrder);

    if (!Number.isInteger(parsedSortOrder)) {
      toast.error("Urutan harus berupa bilangan bulat.");
      return;
    }

    setLoading(true);

    let uploadedPaths: string[] = [];

    try {
      const uploaded = await uploadImages(projectId);
      uploadedPaths = uploaded.uploadedPaths;

      const input: ProjectInput = {
        id: projectId,
        title: title.trim(),
        description: description.trim(),
        code_url: codeUrl.trim(),
        demo_url: demoUrl.trim(),
        is_published: isPublished,
        sort_order: parsedSortOrder,
        images: [...images, ...uploaded.uploadedUrls],
        tags,
      };

      const result = isEdit
        ? await updateProject(project!.id, input)
        : await createProject(input);

      if (!result.success) {
        if (uploadedPaths.length > 0) {
          const supabase = createClient();

          await supabase.storage
            .from("projects")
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
          .from("projects")
          .remove(uploadedPaths);
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan project."
      );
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
            className={!isEdit ? "bg-blue-600 text-white hover:bg-blue-700" : undefined}
            aria-label={isEdit ? "Edit project" : undefined}
          >
            {isEdit ? (
              <Edit className="size-4 text-amber-500" />
            ) : (
              <>
                <Plus className="mr-2 size-4" />
                Tambah Project
              </>
            )}
          </Button>
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Project" : "Tambah Project"}
          </DialogTitle>
          <DialogDescription>
            Isi informasi project dan tambahkan gambar serta teknologi
            yang digunakan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="project-id">ID Project</Label>
              <Input
                id="project-id"
                value={id}
                onChange={(event) => setId(event.target.value)}
                placeholder="fintrack"
                disabled={isEdit}
              />
              <p className="text-xs text-muted-foreground">
                Contoh: fintrack, bloomie-mart.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-order">Urutan</Label>
              <Input
                id="project-order"
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-title">Judul Project</Label>
            <Input
              id="project-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: FinTrack"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-description">Deskripsi</Label>
            <Textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Jelaskan project yang kamu buat..."
              rows={5}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="project-code">GitHub URL</Label>
              <Input
                id="project-code"
                type="url"
                value={codeUrl}
                onChange={(event) => setCodeUrl(event.target.value)}
                placeholder="https://github.com/..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-demo">Demo URL</Label>
              <Input
                id="project-demo"
                type="url"
                value={demoUrl}
                onChange={(event) => setDemoUrl(event.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label>Gambar Project</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, atau WebP. Maksimal 5 MB per gambar.
              </p>
            </div>

            <label
              htmlFor="project-images"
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

            <input
              id="project-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            {images.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Gambar tersimpan ({images.length})
                </p>

                {images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="flex items-center gap-2 rounded-md border p-2"
                  >
                    <ImageIcon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate text-xs">
                      {image.split("/").pop()}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        setImages((previous) =>
                          previous.filter((_, i) => i !== index)
                        )
                      }
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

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
                      onClick={() =>
                        setSelectedFiles((previous) =>
                          previous.filter((_, i) => i !== index)
                        )
                      }
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="project-tag">Teknologi / Tags</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Contoh: Flutter, Dart, Supabase, Next.js.
              </p>
            </div>

            <div className="flex gap-2">
              <Input
                id="project-tag"
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Masukkan teknologi..."
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTag}
              >
                Tambah
              </Button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted px-2.5 py-1 text-xs"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() =>
                        setTags((previous) =>
                          previous.filter((item) => item !== tag)
                        )
                      }
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Hapus tag ${tag}`}
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="size-4 accent-primary"
            />
            <span className="flex-1">
              <span className="block text-sm font-medium">
                Publish Project
              </span>
              <span className="text-xs text-muted-foreground">
                Project dapat ditampilkan di halaman portfolio.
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
                "Tambah Project"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
