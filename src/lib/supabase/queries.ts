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
      id,
      title,
      description,
      code_url,
      demo_url,
      sort_order,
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

  return (data ?? []).map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    codeUrl: project.code_url,
    demoUrl: project.demo_url,
    images: (project.project_images ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => image.image_url),
    tags: (project.project_tags ?? []).map((item) => item.tag),
  }));
}

export async function getSkills() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("skills")
    .select("id, name, icon_key, color, category, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching skills:", error.message);

    return {
      tech: [],
      tools: [],
    };
  }

  const mappedSkills = (data ?? []).map((skill) => ({
    id: skill.id,
    name: skill.name,
    iconKey: skill.icon_key,
    color: skill.color,
  }));

  return {
    tech: (data ?? [])
      .filter((skill) => skill.category === "tech")
      .map((skill) => ({
        id: skill.id,
        name: skill.name,
        iconKey: skill.icon_key,
        color: skill.color,
      })),

    tools: (data ?? [])
      .filter((skill) => skill.category === "tools")
      .map((skill) => ({
        id: skill.id,
        name: skill.name,
        iconKey: skill.icon_key,
        color: skill.color,
      })),
  };
}

export async function getCertificates() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("certificates")
    .select(`
      id,
      title,
      issuer,
      issue_date,
      valid_until,
      credential_id,
      image_url,
      credential_url,
      certificate_skills (
        skill
      ),
      certificate_media (
        id,
        file_url,
        file_type,
        sort_order
      )
    `)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Gagal mengambil sertifikat:", error);
    return [];
  }

  return (data ?? []).map((certificate) => {
    const sortedMedia = (certificate.certificate_media ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((item) => ({
        id: item.id,
        url: item.file_url,
        type: item.file_type,
        sortOrder: item.sort_order,
      }));

    const firstImage =
      certificate.image_url ||
      sortedMedia.find((m) => m.type === "image")?.url ||
      null;

    return {
      id: certificate.id,
      title: certificate.title,
      issuer: certificate.issuer,
      issueDate: certificate.issue_date,
      validUntil: certificate.valid_until,
      credentialId: certificate.credential_id,
      image: firstImage,
      images: sortedMedia
        .filter((m) => m.type === "image")
        .map((m) => m.url),
      credentialUrl: certificate.credential_url,
      skills: (certificate.certificate_skills ?? []).map((item) => item.skill),
      media: sortedMedia,
    };
  });
}