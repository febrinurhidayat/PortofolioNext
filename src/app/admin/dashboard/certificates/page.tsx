import { createClient } from "@/lib/supabase/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { CertificateFormDialog } from "./certificate-form-dialog";
import { DeleteCertificateButton } from "./delete-certificate-button";

import { Award, CalendarDays, Car, ExternalLink } from "lucide-react";
import { FaAward, FaEye, FaEyeSlash } from "react-icons/fa";

export default async function CertificatesPage() {
  const supabase = await createClient();

  const [
    { data: certificates, error: certificatesError },
    { data: skills, error: skillsError },
  ] = await Promise.all([
    supabase
      .from("certificates")
      .select(
        `
        *,
        certificate_skills (
          skill
        )
      `,
      )
      .order("sort_order", { ascending: true }),

    supabase
      .from("skills")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (certificatesError) {
    throw new Error(certificatesError.message);
  }

  if (skillsError) {
    throw new Error(skillsError.message);
  }

  const certificateList = certificates ?? [];
  const skillList = skills ?? [];

  const publishedCount = certificateList.filter(
    (item) => item.is_published,
  ).length;

  const draftCount = certificateList.length - publishedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Certificates
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola sertifikat dan pencapaian yang ditampilkan di portofolio.
          </p>
        </div>

        <CertificateFormDialog availableSkills={skillList} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Sertifikat
            </CardTitle>
            <FaAward className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{certificateList.length}</div>
            <p className="text-xs text-muted-foreground">Semua sertifikat</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Dipublikasikan
            </CardTitle>
            <FaEye className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedCount}</div>
            <p className="text-xs text-muted-foreground">
              Semua sertifikat yang dipublikasikan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <FaEyeSlash className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftCount}</div>
            <p className="text-xs text-muted-foreground">
              Sertifikat yang belum dipublikasikan
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Daftar Sertifikat</CardTitle>
            </div>
            <Badge variant="secondary">
              {certificateList.length} Sertifikat
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {certificateList.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Award className="mb-3 size-10 text-muted-foreground" />
                <h3 className="font-semibold">Belum ada sertifikat</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tambahkan sertifikat pertama untuk portofoliomu.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {certificateList.map((certificate) => (
                <Card key={certificate.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted sm:w-52">
                        <img
                          src={certificate.image_url}
                          alt={certificate.title}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-semibold">
                              {certificate.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {certificate.issuer}
                            </p>
                          </div>

                          <Badge
                            variant={
                              certificate.is_published ? "outline" : "secondary"
                            }
                            className={`
                            ${certificate.is_published ? "py-3 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs" : "px-3 py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs"}
                          `}
                          >
                            {certificate.is_published ? "Published" : "Draft"}
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="size-3.5 text-emerald-600" />
                            Terbit: {certificate.issue_date}
                          </span>

                          {certificate.valid_until && (
                            <span>
                              Berlaku sampai: {certificate.valid_until}
                            </span>
                          )}

                          <span>Urutan: {certificate.sort_order}</span>
                        </div>

                        {certificate.credential_id && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Credential ID: {certificate.credential_id}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {certificate.certificate_skills?.map(
                            (item: { skill: string }) => (
                              <Badge
                                key={item.skill}
                                variant="outline"
                                className="px-3 py-3 bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                {item.skill}
                              </Badge>
                            ),
                          )}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-4">
                          {certificate.credential_url && (
                            <a
                              href={certificate.credential_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mr-auto inline-flex items-center gap-1 text-sm text-primary hover:underline"
                            >
                              Lihat Credential
                              <ExternalLink className="size-3.5" />
                            </a>
                          )}

                          <CertificateFormDialog
                            certificate={certificate}
                            availableSkills={skillList}
                          />

                          <DeleteCertificateButton
                            certificateId={certificate.id}
                            certificateTitle={certificate.title}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
