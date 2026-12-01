
"use server";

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
