import { createClient } from "@/lib/supabase/server";

export async function getIntroCards() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("intro_cards")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching intro cards:", error.message);
    return [];
  }

  return data;
}

export async function getProjects() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_images (
        id,
        image_url,
        sort_order
      ),
      project_tags (
        tag
      )
    `,
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching projects:", error.message);
    return [];
  }

  return data.map((project) => ({
    ...project,
    images: [...project.project_images]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => image.image_url),
    tags: project.project_tags.map((item: { tag: string }) => item.tag),
  }));
}

export async function getSkills() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching skills:", error.message);
    return {
      tech: [],
      tools: [],
    };
  }

  return {
    tech: data.filter((skill) => skill.category === "tech"),
    tools: data.filter((skill) => skill.category === "tools"),
  };
}

export async function getCertificates() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("certificates")
    .select(
      `
      *,
      certificate_skills (
        skill
      )
    `,
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching certificates:", error.message);
    return [];
  }

  return data.map((certificate) => ({
    ...certificate,
    skills: certificate.certificate_skills.map(
      (item: { skill: string }) => item.skill,
    ),
  }));
}
