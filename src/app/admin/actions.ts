"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

// Authentication

export async function loginAdmin(
  _prevState: { error: string },
  formData: FormData,
): Promise<{ error: string }> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  // Ambil IP dari request Vercel
  const requestHeaders = await headers();

  const forwardedIp = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();

  const ip =
    requestHeaders.get("x-real-ip")?.trim() ||
    forwardedIp ||
    (process.env.NODE_ENV !== "production" ? "127.0.0.1" : "");

  if (!ip) {
    return {
      error: "Tidak dapat memverifikasi koneksi. Silakan coba lagi.",
    };
  }

  // Hash identifier
  const hashIdentifier = (value: string) =>
    createHash("sha256").update(value).digest("hex");

  const identifiers = [
    hashIdentifier(`email:${email}`),
    hashIdentifier(`ip:${ip}`),
  ];

  const rateLimiter = createAdminClient();

  // Periksa kedua limiter
  for (const identifier of identifiers) {
    const { data, error } = await rateLimiter.rpc("check_login_rate_limit", {
      p_email_hash: identifier,
    });

    if (error || !data) {
      console.error("RATE LIMIT CHECK ERROR:", error);

      return {
        error: "Layanan login sedang mengalami gangguan.",
      };
    }

    if (data.locked_until) {
      const remaining = Math.ceil(
        (new Date(data.locked_until).getTime() - Date.now()) / 60000,
      );

      if (remaining > 0) {
        return {
          error: `Terlalu banyak percobaan login. Silakan coba lagi dalam ${remaining} menit.`,
        };
      }
    }
  }

  // Catat kegagalan pada kedua limiter
  const recordFailures = async () => {
    const results = [];

    for (const identifier of identifiers) {
      const { data, error } = await rateLimiter.rpc("record_login_failure", {
        p_email_hash: identifier,
      });

      if (error || !data) {
        console.error("RECORD FAILURE ERROR:", error);
        return null;
      }

      results.push(data);
    }

    return results;
  };

  // Login Supabase
  const supabase = await createClient();

  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError) {
    const results = await recordFailures();

    if (!results) {
      return {
        error: "Login gagal dan sistem keamanan mengalami gangguan.",
      };
    }

    const locked = results.some((result) => result.locked_until);

    if (locked) {
      return {
        error:
          "Login diblokir selama 10 menit karena terlalu banyak percobaan gagal.",
      };
    }

    const remaining = Math.min(
      ...results.map((result) => 5 - result.failed_attempts),
    );

    return {
      error: `Email atau password salah. Sisa percobaan: ${remaining} kali.`,
    };
  }

  // Periksa hak akses administrator
  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_portfolio_admin");

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();

    const results = await recordFailures();

    if (!results) {
      return {
        error: "Akun tidak memiliki akses administrator.",
      };
    }

    if (results.some((result) => result.locked_until)) {
      return {
        error:
          "Login diblokir selama 10 menit karena terlalu banyak percobaan gagal.",
      };
    }

    return {
      error: "Akun ini tidak memiliki akses sebagai administrator.",
    };
  }

  // Reset kedua limiter setelah login berhasil
  for (const identifier of identifiers) {
    const { error } = await rateLimiter.rpc("reset_login_attempts", {
      p_email_hash: identifier,
    });

    if (error) {
      console.error("RESET RATE LIMIT ERROR:", error);

      await supabase.auth.signOut();

      return {
        error: "Terjadi gangguan pada sistem keamanan. Silakan coba lagi.",
      };
    }
  }

  redirect("/admin/dashboard");
}

export async function logoutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  redirect("/admin/login");
}

// CRUD intro
export type IntroCardInput = {
  number: string;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
};

async function verifyAdmin() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims?.sub) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error } = await supabase.rpc("is_portfolio_admin");

  if (error || isAdmin !== true) {
    redirect("/admin/login");
  }

  return supabase;
}

export async function createIntroCard(input: IntroCardInput) {
  const supabase = await verifyAdmin();

  const { error } = await supabase.from("intro_cards").insert({
    id: crypto.randomUUID(),
    number: input.number,
    title: input.title,
    description: input.description,
    sort_order: input.sort_order,
    is_published: input.is_published,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "Intro Card berhasil ditambahkan." };
}

export async function updateIntroCard(id: string, input: IntroCardInput) {
  const supabase = await verifyAdmin();

  const { error } = await supabase
    .from("intro_cards")
    .update({
      number: input.number,
      title: input.title,
      description: input.description,
      sort_order: input.sort_order,
      is_published: input.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "Intro Card berhasil diperbarui." };
}

export async function deleteIntroCard(id: string) {
  const supabase = await verifyAdmin();

  const { error } = await supabase.from("intro_cards").delete().eq("id", id);

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "Intro Card berhasil dihapus." };
}

// CRUD project
export type ProjectInput = {
  id: string;
  title: string;
  description: string;
  code_url: string;
  demo_url: string;
  is_published: boolean;
  sort_order: number;
  images: string[];
  tags: string[];
};

const PROJECT_BUCKET = "projects";

function validateProjectInput(input: ProjectInput) {
  if (!input.id.trim()) {
    return "ID project wajib diisi.";
  }

  if (!input.title.trim()) {
    return "Judul project wajib diisi.";
  }

  if (!input.description.trim()) {
    return "Deskripsi project wajib diisi.";
  }

  if (!Number.isInteger(input.sort_order)) {
    return "Urutan project harus berupa bilangan bulat.";
  }

  return null;
}

function normalizeProjectImages(images: string[]) {
  return [...new Set(images.map((image) => image.trim()).filter(Boolean))];
}

function normalizeProjectTags(tags: string[]) {
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];
}

function getStoragePathsFromUrls(urls: string[], bucket: string) {
  return [
    ...new Set(
      urls
        .map((url) => extractStoragePathFromUrl(url, bucket))
        .filter((path): path is string => Boolean(path)),
    ),
  ];
}

async function removeStorageFiles(bucket: string, paths: string[]) {
  if (paths.length === 0) {
    return { deleted: [] as string[], error: null as string | null };
  }

  const admin = createAdminClient();

  const { data, error } = await admin.storage.from(bucket).remove(paths);

  return {
    deleted: data?.map((file) => file.name) ?? [],
    error: error?.message ?? null,
  };
}

// Tambah project
export async function createProject(input: ProjectInput) {
  const supabase = await verifyAdmin();

  const validationError = validateProjectInput(input);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const projectId = input.id.trim();

  const { error: projectError } = await supabase.from("projects").insert({
    id: projectId,
    title: input.title.trim(),
    description: input.description.trim(),
    code_url: input.code_url.trim() || null,
    demo_url: input.demo_url.trim() || null,
    is_published: input.is_published,
    sort_order: input.sort_order,
  });

  if (projectError) {
    return { success: false, message: projectError.message };
  }

  const images = normalizeProjectImages(input.images);
  const tags = normalizeProjectTags(input.tags);

  if (images.length > 0) {
    const { error } = await supabase.from("project_images").insert(
      images.map((image, index) => ({
        project_id: projectId,
        image_url: image,
        sort_order: index,
      })),
    );

    if (error) {
      await supabase.from("projects").delete().eq("id", projectId);

      return { success: false, message: error.message };
    }
  }

  if (tags.length > 0) {
    const { error } = await supabase.from("project_tags").insert(
      tags.map((tag) => ({
        project_id: projectId,
        tag,
      })),
    );

    if (error) {
      await supabase.from("projects").delete().eq("id", projectId);

      return { success: false, message: error.message };
    }
  }

  return {
    success: true,
    message: "Project berhasil ditambahkan.",
  };
}

// Edit project
export async function updateProject(projectId: string, input: ProjectInput) {
  const supabase = await verifyAdmin();

  const validationError = validateProjectInput(input);

  if (validationError) {
    return { success: false, message: validationError };
  }

  if (!projectId.trim() || projectId !== input.id.trim()) {
    return {
      success: false,
      message: "ID project tidak valid.",
    };
  }

  // Ambil gambar lama sebelum dihapus dari DB
  const { data: oldImageRows, error: oldImagesError } = await supabase
    .from("project_images")
    .select("image_url")
    .eq("project_id", projectId);

  if (oldImagesError) {
    return {
      success: false,
      message: `Gagal mengambil gambar lama: ${oldImagesError.message}`,
    };
  }

  const { error: projectError } = await supabase
    .from("projects")
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      code_url: input.code_url.trim() || null,
      demo_url: input.demo_url.trim() || null,
      is_published: input.is_published,
      sort_order: input.sort_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId);

  if (projectError) {
    return { success: false, message: projectError.message };
  }

  // Perbarui gambar
  const { error: deleteImagesError } = await supabase
    .from("project_images")
    .delete()
    .eq("project_id", projectId);

  if (deleteImagesError) {
    return { success: false, message: deleteImagesError.message };
  }

  const images = normalizeProjectImages(input.images);

  if (images.length > 0) {
    const { error } = await supabase.from("project_images").insert(
      images.map((image, index) => ({
        project_id: projectId,
        image_url: image,
        sort_order: index,
      })),
    );

    if (error) {
      return { success: false, message: error.message };
    }
  }

  // Perbarui tag teknologi
  const { error: deleteTagsError } = await supabase
    .from("project_tags")
    .delete()
    .eq("project_id", projectId);

  if (deleteTagsError) {
    return { success: false, message: deleteTagsError.message };
  }

  const tags = normalizeProjectTags(input.tags);

  if (tags.length > 0) {
    const { error } = await supabase.from("project_tags").insert(
      tags.map((tag) => ({
        project_id: projectId,
        tag,
      })),
    );

    if (error) {
      return { success: false, message: error.message };
    }
  }

  // Hapus file gambar yang sudah tidak dipakai (hanya setelah DB berhasil)
  const keptUrls = new Set(images);
  const removedUrls = (oldImageRows ?? [])
    .map((row) => row.image_url)
    .filter((url) => !keptUrls.has(url));

  const removedPaths = getStoragePathsFromUrls(removedUrls, PROJECT_BUCKET);
  const storageResult = await removeStorageFiles(PROJECT_BUCKET, removedPaths);

  if (
    storageResult.error ||
    storageResult.deleted.length < removedPaths.length
  ) {
    console.error("GAGAL MENGHAPUS GAMBAR PROJECT DARI STORAGE:", {
      paths: removedPaths,
      deleted: storageResult.deleted,
      error: storageResult.error,
    });
  }

  return {
    success: true,
    message: "Project berhasil diperbarui.",
  };
}

// Hapus project
export async function deleteProject(projectId: string) {
  const supabase = await verifyAdmin();

  if (!projectId.trim()) {
    return {
      success: false,
      message: "ID project tidak valid.",
    };
  }

  // Ambil gambar sebelum row project terhapus
  const { data: imageRows, error: imagesError } = await supabase
    .from("project_images")
    .select("image_url")
    .eq("project_id", projectId);

  if (imagesError) {
    return {
      success: false,
      message: `Gagal mengambil gambar project: ${imagesError.message}`,
    };
  }

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    return { success: false, message: error.message };
  }

  const storagePaths = getStoragePathsFromUrls(
    (imageRows ?? []).map((row) => row.image_url),
    PROJECT_BUCKET,
  );
  const storageResult = await removeStorageFiles(PROJECT_BUCKET, storagePaths);

  if (
    storageResult.error ||
    storageResult.deleted.length < storagePaths.length
  ) {
    console.error("GAGAL MENGHAPUS GAMBAR PROJECT DARI STORAGE:", {
      paths: storagePaths,
      deleted: storageResult.deleted,
      error: storageResult.error,
    });

    return {
      success: true,
      message:
        "Project berhasil dihapus, tetapi beberapa gambar gagal dihapus dari Storage.",
    };
  }

  return {
    success: true,
    message: "Project berhasil dihapus.",
  };
}

// CRUD SKILLS
export type SkillInput = {
  name: string;
  icon_key: string;
  color: string;
  category: string;
  sort_order: number;
  is_published: boolean;
};

function validateSkillInput(input: SkillInput) {
  if (!input.name.trim()) {
    return "Nama skill wajib diisi.";
  }

  if (!input.icon_key.trim()) {
    return "Icon key wajib diisi.";
  }

  if (!input.color.trim()) {
    return "Warna skill wajib diisi.";
  }

  if (!input.category.trim()) {
    return "Kategori skill wajib diisi.";
  }

  if (!Number.isInteger(input.sort_order)) {
    return "Urutan harus berupa bilangan bulat.";
  }

  return null;
}

// Tambah skill
export async function createSkill(input: SkillInput) {
  const supabase = await verifyAdmin();

  const validationError = validateSkillInput(input);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { error } = await supabase.from("skills").insert({
    name: input.name.trim(),
    icon_key: input.icon_key.trim(),
    color: input.color.trim(),
    category: input.category.trim(),
    sort_order: input.sort_order,
    is_published: input.is_published,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "Skill berhasil ditambahkan.",
  };
}

// Edit skill
export async function updateSkill(id: string, input: SkillInput) {
  const supabase = await verifyAdmin();

  if (!id.trim()) {
    return { success: false, message: "ID skill tidak valid." };
  }

  const validationError = validateSkillInput(input);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { error } = await supabase
    .from("skills")
    .update({
      name: input.name.trim(),
      icon_key: input.icon_key.trim(),
      color: input.color.trim(),
      category: input.category.trim(),
      sort_order: input.sort_order,
      is_published: input.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "Skill berhasil diperbarui.",
  };
}

// Hapus skill
export async function deleteSkill(id: string) {
  const supabase = await verifyAdmin();

  if (!id.trim()) {
    return { success: false, message: "ID skill tidak valid." };
  }

  const { error } = await supabase.from("skills").delete().eq("id", id);

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "Skill berhasil dihapus.",
  };
}

// Helper untuk mengekstrak path file dari Public URL Supabase Storage
function extractStoragePathFromUrl(
  fileUrl: string,
  bucket = "certificates",
): string | null {
  try {
    const url = new URL(fileUrl);
    const marker = `/storage/v1/object/public/${bucket}/`;

    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(url.pathname.slice(index + marker.length));
  } catch {
    return null;
  }
}

// CRUD CERTIFICATES
export type CertificateMediaInput = {
  id?: string; // Opsional: ada jika media lama
  file_url: string;
  file_type: "image";
  sort_order: number;
};

export type CertificateInput = {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  valid_until: string;
  credential_id: string;
  image_url?: string;
  credential_url: string;
  skills: string[];
  is_published: boolean;
  sort_order: number;
  media: CertificateMediaInput[]; // Berisi media lama yang dipertahankan + media baru
};

function normalizeCertificateSkills(skills: string[]) {
  return [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
}

function normalizeCertificateMedia(media: CertificateMediaInput[]) {
  return media
    .filter((item) => item.file_url.trim())
    .map((item, index) => ({
      file_url: item.file_url.trim(),
      file_type: "image" as const,
      sort_order: Number.isInteger(item.sort_order) ? item.sort_order : index,
    }));
}

function validateCertificateInput(input: CertificateInput) {
  if (!input.id.trim()) return "ID sertifikat wajib diisi.";
  if (!input.title.trim()) return "Nama sertifikat wajib diisi.";
  if (!input.issuer.trim()) return "Penerbit sertifikat wajib diisi.";
  if (!input.issue_date) return "Tanggal terbit wajib diisi.";
  if (!Number.isInteger(input.sort_order)) {
    return "Urutan harus berupa bilangan bulat.";
  }
  if (input.valid_until && input.valid_until < input.issue_date) {
    return "Tanggal kedaluwarsa tidak boleh sebelum tanggal terbit.";
  }

  for (const item of input.media ?? []) {
    if (!item.file_url.trim()) return "URL gambar sertifikat tidak valid.";
    if (item.file_type !== "image") {
      return "Sertifikat hanya mendukung file gambar.";
    }
  }

  return null;
}

function refreshCertificatePages() {
  revalidatePath("/");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/dashboard/certificates");
}

// Tambah sertifikat
export async function createCertificate(input: CertificateInput) {
  const supabase = await verifyAdmin();

  const validationError = validateCertificateInput(input);
  if (validationError) {
    return { success: false, message: validationError };
  }

  const certificateId = input.id.trim();
  const media = normalizeCertificateMedia(input.media ?? []);

  const { error: certificateError } = await supabase
    .from("certificates")
    .insert({
      id: certificateId,
      title: input.title.trim(),
      issuer: input.issuer.trim(),
      issue_date: input.issue_date,
      valid_until: input.valid_until || null,
      credential_id: input.credential_id.trim() || null,
      image_url: media[0]?.file_url || null, // Simpan gambar pertama sebagai thumbnail utama
      credential_url: input.credential_url.trim() || null,
      is_published: input.is_published,
      sort_order: input.sort_order,
    });

  if (certificateError) {
    return { success: false, message: certificateError.message };
  }

  const skills = normalizeCertificateSkills(input.skills ?? []);
  if (skills.length > 0) {
    const { error: skillsError } = await supabase
      .from("certificate_skills")
      .insert(
        skills.map((skill) => ({
          certificate_id: certificateId,
          skill,
        })),
      );

    if (skillsError) {
      await supabase.from("certificates").delete().eq("id", certificateId);
      return { success: false, message: skillsError.message };
    }
  }

  if (media.length > 0) {
    const { error: mediaError } = await supabase
      .from("certificate_media")
      .insert(
        media.map((item, idx) => ({
          certificate_id: certificateId,
          file_url: item.file_url,
          file_type: "image",
          sort_order: idx,
        })),
      );

    if (mediaError) {
      await supabase.from("certificates").delete().eq("id", certificateId);
      return { success: false, message: mediaError.message };
    }
  }

  refreshCertificatePages();
  return { success: true, message: "Sertifikat berhasil ditambahkan." };
}

// Edit sertifikat
export async function updateCertificate(
  certificateId: string,
  input: CertificateInput,
) {
  const supabase = await verifyAdmin();

  const validationError = validateCertificateInput(input);
  if (validationError) {
    return { success: false, message: validationError };
  }

  if (!certificateId.trim() || certificateId !== input.id.trim()) {
    return { success: false, message: "ID sertifikat tidak valid." };
  }

  const media = normalizeCertificateMedia(input.media ?? []);

  // Ambil media lama dari DB untuk mendeteksi file mana yang dihapus user
  const { data: oldMediaRows, error: oldMediaError } = await supabase
    .from("certificate_media")
    .select("file_url")
    .eq("certificate_id", certificateId);

  if (oldMediaError) {
    return {
      success: false,
      message: `Gagal mengambil gambar lama: ${oldMediaError.message}`,
    };
  }

  // Tentukan file yang dihapus user: ada di DB, tapi tidak ada di daftar yang dipertahankan
  const keptUrls = new Set(media.map((item) => item.file_url));
  const removedStoragePaths = [
    ...new Set(
      (oldMediaRows ?? [])
        .filter((row) => !keptUrls.has(row.file_url))
        .map((row) => extractStoragePathFromUrl(row.file_url))
        .filter((path): path is string => Boolean(path)),
    ),
  ];

  // Perbarui informasi sertifikat
  const { error: certificateError } = await supabase
    .from("certificates")
    .update({
      title: input.title.trim(),
      issuer: input.issuer.trim(),
      issue_date: input.issue_date,
      valid_until: input.valid_until || null,
      credential_id: input.credential_id.trim() || null,
      image_url: media[0]?.file_url || null,
      credential_url: input.credential_url.trim() || null,
      is_published: input.is_published,
      sort_order: input.sort_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", certificateId);

  if (certificateError) {
    return { success: false, message: certificateError.message };
  }

  // Sinkronkan skill
  const { error: deleteSkillsError } = await supabase
    .from("certificate_skills")
    .delete()
    .eq("certificate_id", certificateId);

  if (deleteSkillsError) {
    return { success: false, message: deleteSkillsError.message };
  }

  const skills = normalizeCertificateSkills(input.skills ?? []);
  if (skills.length > 0) {
    const { error: insertSkillsError } = await supabase
      .from("certificate_skills")
      .insert(
        skills.map((skill) => ({
          certificate_id: certificateId,
          skill,
        })),
      );

    if (insertSkillsError) {
      return { success: false, message: insertSkillsError.message };
    }
  }

  // Sinkronkan ulang media
  const { error: deleteMediaError } = await supabase
    .from("certificate_media")
    .delete()
    .eq("certificate_id", certificateId);

  if (deleteMediaError) {
    return { success: false, message: deleteMediaError.message };
  }

  if (media.length > 0) {
    const { error: mediaError } = await supabase
      .from("certificate_media")
      .insert(
        media.map((item, idx) => ({
          certificate_id: certificateId,
          file_url: item.file_url,
          file_type: "image",
          sort_order: idx,
        })),
      );

    if (mediaError) {
      return { success: false, message: mediaError.message };
    }
  }

  // Hapus file lama dari Supabase Storage (hanya setelah DB berhasil diperbarui)
  if (removedStoragePaths.length > 0) {
    const { data: removedFiles, error: storageError } = await supabase.storage
      .from("certificates")
      .remove(removedStoragePaths);

    const deletedCount = removedFiles?.length ?? 0;

    if (storageError || deletedCount < removedStoragePaths.length) {
      console.error("GAGAL MENGHAPUS GAMBAR STORAGE:", {
        paths: removedStoragePaths,
        deleted: removedFiles?.map((file) => file.name) ?? [],
        error: storageError?.message ?? null,
      });

      refreshCertificatePages();

      return {
        success: true,
        message:
          "Sertifikat berhasil diperbarui, tetapi beberapa gambar lama gagal dihapus dari Storage. Periksa izin Storage.",
      };
    }
  }

  refreshCertificatePages();

  return {
    success: true,
    message: "Sertifikat berhasil diperbarui.",
  };
}

// Hapus sertifikat
export async function deleteCertificate(certificateId: string) {
  const supabase = await verifyAdmin();

  if (!certificateId.trim()) {
    return { success: false, message: "ID sertifikat tidak valid." };
  }

  // Ambil daftar file sebelum row terhapus cascade
  const { data: mediaRows, error: mediaError } = await supabase
    .from("certificate_media")
    .select("file_url")
    .eq("certificate_id", certificateId);

  if (mediaError) {
    return {
      success: false,
      message: `Gagal mengambil gambar sertifikat: ${mediaError.message}`,
    };
  }

  // Hapus data sertifikat dari database
  const { error } = await supabase
    .from("certificates")
    .delete()
    .eq("id", certificateId);

  if (error) {
    return { success: false, message: error.message };
  }

  const storagePaths = [
    ...new Set(
      (mediaRows ?? [])
        .map((row) => extractStoragePathFromUrl(row.file_url))
        .filter((path): path is string => Boolean(path)),
    ),
  ];

  if (storagePaths.length > 0) {
    const { data: removedFiles, error: storageError } = await supabase.storage
      .from("certificates")
      .remove(storagePaths);

    const deletedCount = removedFiles?.length ?? 0;

    if (storageError || deletedCount < storagePaths.length) {
      console.error("Gagal menghapus gambar sertifikat dari Storage:", {
        paths: storagePaths,
        deleted: removedFiles?.map((file) => file.name) ?? [],
        error: storageError?.message ?? null,
      });

      return {
        success: true,
        message:
          "Sertifikat berhasil dihapus, tetapi beberapa gambar gagal dihapus dari Storage.",
      };
    }
  }

  refreshCertificatePages();

  return {
    success: true,
    message: "Sertifikat berhasil dihapus.",
  };
}
