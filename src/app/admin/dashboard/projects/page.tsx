import { LuFolderKanban } from "react-icons/lu";
import { FolderKanban, Globe, Image as ImageIcon, Tags } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import { ProjectFormDialog } from "./project-form-dialog";
import { DeleteProjectButton } from "./delete-project-button";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaEye, FaEyeSlash, FaImages } from "react-icons/fa";
import Image from "next/image";

type Project = {
  id: string;
  title: string;
  description: string;
  code_url: string | null;
  demo_url: string | null;
  is_published: boolean;
  sort_order: number;
  project_images: {
    id: string;
    image_url: string;
    sort_order: number;
  }[];
  project_tags: {
    id: string;
    tag: string;
  }[];
};

export default async function ProjectsPage() {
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
      is_published,
      sort_order,
      project_images (
        id,
        image_url,
        sort_order
      ),
      project_tags (
        id,
        tag
      )
    `,
    )
    .order("sort_order", { ascending: true });

  const projects = (data ?? []) as unknown as Project[];

  const totalProjects = projects.length;
  const publishedProjects = projects.filter(
    (project) => project.is_published,
  ).length;
  const draftProjects = totalProjects - publishedProjects;
  const totalImages = projects.reduce(
    (total, project) => total + (project.project_images?.length ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola project yang ditampilkan pada portfolio kamu.
          </p>
        </div>

        <ProjectFormDialog />
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Projects
            </CardTitle>
            <LuFolderKanban className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
            <p className="text-xs text-muted-foreground">Semua project</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <FaEye className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedProjects}</div>
            <p className="text-xs text-muted-foreground">Project ditampilkan</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <FaEyeSlash className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftProjects}</div>
            <p className="text-xs text-muted-foreground">
              Belum dipublikasikan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Images</CardTitle>
            <FaImages className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalImages}</div>
            <p className="text-xs text-muted-foreground">Gambar project</p>
          </CardContent>
        </Card>
      </div>

      {/* Project list */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Daftar Projects</CardTitle>
            </div>
            <Badge variant="secondary">{totalProjects} Project</Badge>
          </div>
        </CardHeader>

        <CardContent>
          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              Gagal mengambil data project: {error.message}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg py-12 text-center">
              <FolderKanban className="mb-3 size-10 text-muted-foreground" />
              <h3 className="font-semibold">Belum ada project</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Tambahkan project pertama kamu.
              </p>
              <div className="mt-4">
                <ProjectFormDialog />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => {
                const sortedImages = [...(project.project_images ?? [])].sort(
                  (a, b) => a.sort_order - b.sort_order,
                );

                const thumbnail = sortedImages[0]?.image_url;

                return (
                  <Card key={project.id} className="transition-colors">
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row">
                      {/* Thumbnail */}
                      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44">
                        {thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <Image
                            src={thumbnail}
                            alt={project.title}
                            width={1200}
                            height={800}
                            loading="eager"
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center">
                            <ImageIcon className="size-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      {/* Information */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{project.title}</h3>

                            {project.is_published ? (
                              <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white">
                                Published
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="bg-amber-500 hover:bg-amber-600 text-white"
                              >
                                Draft
                              </Badge>
                            )}

                            <Badge
                              variant="outline"
                              className="bg-purple-500 hover:bg-purple-600 text-white"
                            >
                              #{project.sort_order}
                            </Badge>
                          </div>

                          <p className="line-clamp-2 text-sm text-muted-foreground">
                            {project.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <ImageIcon className="size-3.5" />
                              {sortedImages.length} gambar
                            </span>

                            <span className="flex items-center gap-1">
                              <Tags className="size-3.5" />
                              {project.project_tags?.length ?? 0} teknologi
                            </span>

                            {project.demo_url && (
                              <span className="flex items-center gap-1">
                                <Globe className="size-3.5" />
                                Demo tersedia
                              </span>
                            )}
                          </div>

                          {project.project_tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {project.project_tags.map((item) => (
                                <Badge
                                  key={item.id}
                                  variant="outline"
                                  className="font-normal px-3 py-3 bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                  {item.tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between gap-3 pt-3">
                          <span className="truncate text-xs text-muted-foreground">
                            ID: {project.id}
                          </span>

                          <div className="flex shrink-0 items-center gap-2">
                            <ProjectFormDialog project={project} />
                            <DeleteProjectButton
                              projectId={project.id}
                              title={project.title}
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
