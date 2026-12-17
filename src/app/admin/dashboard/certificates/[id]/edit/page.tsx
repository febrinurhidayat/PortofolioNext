import { notFound } from "next/navigation";
import CertificateForm from "../../CertificateForm";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditCertificatePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: certificate, error: certificateError }, { data: skills, error: skillsError }] =
    await Promise.all([
      supabase
        .from("certificates")
        .select(`
          *,
          certificate_skills(skill),
          certificate_media(
            id,
            file_url,
            file_type,
            sort_order
          )
        `)
        .eq("id", id)
        .single(),

      supabase
        .from("skills")
        .select("id, name")
        .order("name"),
    ]);

  if (certificateError || !certificate) notFound();
  if (skillsError) throw new Error(skillsError.message);

  return (
    <CertificateForm
      certificate={certificate}
      availableSkills={skills ?? []}
    />
  );
}