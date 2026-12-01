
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
