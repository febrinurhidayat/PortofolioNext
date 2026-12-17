import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Award,
  CalendarDays,
  ExternalLink,
  ImageIcon,
  Edit,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// import { CertificateFormDialog } from "./certificate-form-dialog";
import { DeleteCertificateButton } from "./delete-certificate-button";

import { FaAward, FaEye, FaEyeSlash } from "react-icons/fa";
import Image from "next/image";

type CertificateMedia = {
  id: string;
  file_url: string;
  file_type: "image";
  sort_order: number;
};

type CertificateItem = {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  valid_until: string | null;
  credential_id: string | null;
  image_url: string | null;
  credential_url: string | null;
  is_published: boolean;
  sort_order: number;
  certificate_skills: { skill: string }[];
  certificate_media: CertificateMedia[];
};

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
        ),
        certificate_media (
          id,
          file_url,
          file_type,
          sort_order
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

  const certificateList: CertificateItem[] = (
    (certificates as CertificateItem[] | null) ?? []
  ).map((certificate) => ({
    ...certificate,
    certificate_media: [...(certificate.certificate_media ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
  }));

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

        <Link
          href="/admin/dashboard/certificates/create"
          className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:border-blue-700 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
        >
          <Plus className="size-4" />
          Tambah Sertifikat
        </Link>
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
            <CardTitle>Daftar Sertifikat</CardTitle>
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
              {certificateList.map((certificate) => {
                const primaryImage =
                  certificate.image_url ||
                  certificate.certificate_media[0]?.file_url;

                return (
                  <Card key={certificate.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-gray-300 sm:w-52">
                          {primaryImage ? (
                            <Image
                              src={primaryImage}
                              alt={certificate.title}
                              width={1200}
                              height={800}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-muted-foreground">
                              <ImageIcon className="size-8 opacity-50" />
                              <span className="text-xs">Tanpa gambar</span>
                            </div>
                          )}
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
                                  ? "outline"
                                  : "secondary"
                              }
                              className={
                                certificate.is_published
                                  ? "bg-emerald-600 px-3 py-3 text-xs text-white hover:bg-emerald-700"
                                  : "bg-amber-500 px-3 py-3 text-xs text-white hover:bg-amber-600"
                              }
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
                            <span className="flex items-center gap-1">
                              <ImageIcon className="size-3.5" />
                              {certificate.certificate_media.length} gambar
                            </span>
                          </div>

                          {certificate.credential_id && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              Credential ID: {certificate.credential_id}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {certificate.certificate_skills?.map((item) => (
                              <Badge
                                key={item.skill}
                                variant="outline"
                                className="bg-blue-600 px-3 py-3 text-white hover:bg-blue-700"
                              >
                                {item.skill}
                              </Badge>
                            ))}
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

                            <Button variant="outline" size="icon">
                              <Link
                                href={`/admin/dashboard/certificates/${certificate.id}/edit`}
                              >
                                <Edit className="size-4 text-amber-500" />
                              </Link>
                            </Button>
                            <DeleteCertificateButton
                              certificateId={certificate.id}
                              certificateTitle={certificate.title}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
