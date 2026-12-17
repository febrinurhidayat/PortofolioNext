import CertificateForm from "../CertificateForm";
import { createClient } from "@/lib/supabase/server";

export default async function CreateCertificatePage() {
  const supabase = await createClient();

  const { data: skills, error } = await supabase
    .from("skills")
    .select("id, name")
    .order("name");

  if (error) throw new Error(error.message);

  return <CertificateForm availableSkills={skills ?? []} />;
}