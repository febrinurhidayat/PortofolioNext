
"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Authentication
export async function loginAdmin(
  _prevState: { error: string },
  formData: FormData
): Promise<{ error: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  const supabase = await createClient();

  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError) {
    console.error("LOGIN ERROR:", loginError.message);
    return { error: "Email atau password tidak valid." };
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc(
    "is_portfolio_admin"
  );

  console.log("ADMIN CHECK:", {
    isAdmin,
    adminError: adminError?.message ?? null,
  });

  if (adminError || isAdmin !== true) {
    await supabase.auth.signOut();

    return {
      error: "Akun ini tidak memiliki akses sebagai administrator.",
    };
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

  const { data: isAdmin, error } = await supabase.rpc(
    "is_portfolio_admin"
  );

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

export async function updateIntroCard(
  id: string,
  input: IntroCardInput
) {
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

  const { error } = await supabase
    .from("intro_cards")
    .delete()
    .eq("id", id);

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
  return [...new Set(
    images.map((image) => image.trim()).filter(Boolean)
  )];
}

function normalizeProjectTags(tags: string[]) {
  return [...new Set(
    tags.map((tag) => tag.trim()).filter(Boolean)
  )];
}

// Tambah project
export async function createProject(input: ProjectInput) {
  const supabase = await verifyAdmin();

  const validationError = validateProjectInput(input);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const projectId = input.id.trim();

  const { error: projectError } = await supabase
    .from("projects")
    .insert({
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
      }))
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
      }))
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
export async function updateProject(
  projectId: string,
  input: ProjectInput
) {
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
      }))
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
      }))
    );

    if (error) {
      return { success: false, message: error.message };
    }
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

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    return { success: false, message: error.message };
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

  const { error } = await supabase
    .from("skills")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "Skill berhasil dihapus.",
  };
}


// Helper untuk mengekstrak path file dari Public URL Supabase Storage
function extractStoragePathFromUrl(fileUrl: string, bucket = "certificates") {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = fileUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(fileUrl.slice(index + marker.length));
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
        }))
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
        }))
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
  input: CertificateInput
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
  const { data: oldMediaRows } = await supabase
    .from("certificate_media")
    .select("file_url")
    .eq("certificate_id", certificateId);

  const keptUrls = new Set(media.map((m) => m.file_url));
  const removedStoragePaths = (oldMediaRows ?? [])
    .filter((row) => !keptUrls.has(row.file_url))
    .map((row) => extractStoragePathFromUrl(row.file_url))
    .filter((path): path is string => Boolean(path));

  // Perbarui informasi sertifikat
  const { error: certificateError } = await supabase
    .from("certificates")
    .update({
      title: input.title.trim(),
      issuer: input.issuer.trim(),
      issue_date: input.issue_date,
      valid_until: input.valid_until || null,
      credential_id: input.credential_id.trim() || null,
      image_url: media[0]?.file_url || null, // Sinkronkan thumbnail utama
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
        }))
      );

    if (insertSkillsError) {
      return { success: false, message: insertSkillsError.message };
    }
  }

  // Sinkronkan ulang media (hapus lama di DB, insert daftar final yang rapi)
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
        }))
      );

    if (mediaError) {
      return { success: false, message: mediaError.message };
    }
  }

  // Bersihkan file yang dihapus dari Supabase Storage
  if (removedStoragePaths.length > 0) {
    await supabase.storage.from("certificates").remove(removedStoragePaths);
  }

  refreshCertificatePages();
  return { success: true, message: "Sertifikat berhasil diperbarui." };
}

// Hapus sertifikat
export async function deleteCertificate(certificateId: string) {
  const supabase = await verifyAdmin();

  if (!certificateId.trim()) {
    return { success: false, message: "ID sertifikat tidak valid." };
  }

  // Ambil daftar file sebelum row terhapus cascade
  const { data: mediaRows } = await supabase
    .from("certificate_media")
    .select("file_url")
    .eq("certificate_id", certificateId);

  const { error } = await supabase
    .from("certificates")
    .delete()
    .eq("id", certificateId);

  if (error) {
    return { success: false, message: error.message };
  }

  // Hapus semua file gambar terkait dari Supabase Storage
  const storagePaths = (mediaRows ?? [])
    .map((row) => extractStoragePathFromUrl(row.file_url))
    .filter((path): path is string => Boolean(path));

  if (storagePaths.length > 0) {
    await supabase.storage.from("certificates").remove(storagePaths);
  }

  refreshCertificatePages();
  return { success: true, message: "Sertifikat berhasil dihapus." };
}