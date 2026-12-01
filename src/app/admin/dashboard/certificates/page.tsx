
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { CertificateFormDialog } from "./certificate-form-dialog";
import { DeleteCertificateButton } from "./delete-certificate-button";

import {
  Award,
  Eye,
  EyeOff,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

export default async function CertificatesPage() {
  const supabase = await createClient();

  const [
    { data: certificates, error: certificatesError },
    { data: skills, error: skillsError },
  ] = await Promise.all([
    supabase
      .from("certificates")
      .select(`
        *,
        certificate_skills (
          skill
        )
      `)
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
    (item) => item.is_published
  ).length;

  const draftCount = certificateList.length - publishedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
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
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Sertifikat
              </p>
              <p className="mt-1 text-2xl font-bold">
                {certificateList.length}
              </p>
            </div>
            <Award className="size-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Dipublikasikan
              </p>
              <p className="mt-1 text-2xl font-bold">
                {publishedCount}
              </p>
            </div>
            <Eye className="size-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Draft
              </p>
              <p className="mt-1 text-2xl font-bold">
                {draftCount}
              </p>
            </div>
            <EyeOff className="size-5 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Daftar Sertifikat</h2>
          <p className="text-sm text-muted-foreground">
            {certificateList.length} sertifikat tersimpan.
          </p>
        </div>

        <Separator />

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
                            certificate.is_published
                              ? "default"
                              : "secondary"
                          }
                        >
                          {certificate.is_published
                            ? "Published"
                            : "Draft"}
                        </Badge>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="size-3.5" />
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
                            >
                              {item.skill}
                            </Badge>
                          )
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
      </div>
    </div>
  );
}
