
import * as FaIcons from "react-icons/fa";
import * as SiIcons from "react-icons/si";
import * as VscIcons from "react-icons/vsc";
import * as MdIcons from "react-icons/md";
import * as TbIcons from "react-icons/tb";

import type { IconType } from "react-icons";

import { createClient } from "@/lib/supabase/server";
import { SkillFormDialog } from "./skill-form-dialog";
import { DeleteSkillButton } from "./delete-skill-button";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Skill = {
  id: string;
  name: string;
  icon_key: string;
  color: string;
  category: string;
  sort_order: number;
  is_published: boolean;
};

// Seluruh koleksi ikon React Icons
const iconCollections: Record<
  string,
  Record<string, IconType>
> = {
  fa: FaIcons as unknown as Record<string, IconType>,
  si: SiIcons as unknown as Record<string, IconType>,
  vsc: VscIcons as unknown as Record<string, IconType>,
  md: MdIcons as unknown as Record<string, IconType>,
  tb: TbIcons as unknown as Record<string, IconType>,
};

// Mengambil ikon berdasarkan icon_key dari Supabase
function getSkillIcon(iconKey: string): IconType {
  const [collection, iconName] = iconKey
    .trim()
    .split(":");

  if (!collection || !iconName) {
    return FaIcons.FaCode;
  }

  const icons = iconCollections[collection.toLowerCase()];

  if (!icons) {
    return FaIcons.FaCode;
  }

  const icon = icons[iconName];

  return typeof icon === "function"
    ? icon
    : FaIcons.FaCode;
}

export default async function SkillsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("skills")
    .select(
      "id, name, icon_key, color, category, sort_order, is_published"
    )
    .order("sort_order", { ascending: true });

  const skills = (data ?? []) as Skill[];

  const totalSkills = skills.length;

  const publishedSkills = skills.filter(
    (skill) => skill.is_published
  ).length;

  const draftSkills = totalSkills - publishedSkills;

  const categories = new Set(
    skills.map((skill) => skill.category)
  ).size;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Skills
          </h1>

          <p className="text-sm text-muted-foreground">
            Kelola keahlian dan teknologi yang kamu kuasai.
          </p>
        </div>

        <SkillFormDialog />
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Skills
            </CardTitle>

            <FaIcons.FaCode className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {totalSkills}
            </div>

            <p className="text-xs text-muted-foreground">
              Semua keahlian
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Published
            </CardTitle>

            <FaIcons.FaEye className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {publishedSkills}
            </div>

            <p className="text-xs text-muted-foreground">
              Ditampilkan di portfolio
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Draft
            </CardTitle>

            <FaIcons.FaEyeSlash className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {draftSkills}
            </div>

            <p className="text-xs text-muted-foreground">
              Belum dipublikasikan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Categories
            </CardTitle>

            <FaIcons.FaLayerGroup className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {categories}
            </div>

            <p className="text-xs text-muted-foreground">
              Kategori keahlian
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Skills Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Daftar Skills</CardTitle>

              <p className="mt-1 text-sm text-muted-foreground">
                Semua keahlian yang tersimpan di database.
              </p>
            </div>

            <Badge variant="secondary">
              {totalSkills} Skills
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              Gagal mengambil data skills: {error.message}
            </div>
          ) : skills.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
              <FaIcons.FaCode className="mb-3 size-10 text-muted-foreground" />

              <h3 className="font-semibold">
                Belum ada skill
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Tambahkan keahlian pertama kamu.
              </p>

              <div className="mt-4">
                <SkillFormDialog />
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3 font-medium">
                      Skill
                    </th>

                    <th className="px-3 py-3 font-medium">
                      Kategori
                    </th>

                    <th className="px-3 py-3 font-medium">
                      Icon Key
                    </th>

                    <th className="px-3 py-3 font-medium">
                      Warna
                    </th>

                    <th className="px-3 py-3 font-medium">
                      Urutan
                    </th>

                    <th className="px-3 py-3 font-medium">
                      Status
                    </th>

                    <th className="px-3 py-3 text-right font-medium">
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {skills.map((skill) => {
                    const SkillIcon = getSkillIcon(
                      skill.icon_key
                    );

                    return (
                      <tr
                        key={skill.id}
                        className="border-b last:border-0 hover:bg-muted/30"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex size-9 shrink-0 items-center justify-center rounded-lg border"
                              style={{
                                backgroundColor: `${skill.color}15`,
                                color: skill.color,
                              }}
                            >
                              <SkillIcon className="size-4" />
                            </div>

                            <span className="font-medium">
                              {skill.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <Badge variant="outline">
                            {skill.category}
                          </Badge>
                        </td>

                        <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                          {skill.icon_key}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="size-5 rounded-full border"
                              style={{
                                backgroundColor: skill.color,
                              }}
                            />

                            <span className="font-mono text-xs text-muted-foreground">
                              {skill.color}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-3 tabular-nums">
                          {skill.sort_order}
                        </td>

                        <td className="px-3 py-3">
                          {skill.is_published ? (
                            <Badge className="bg-emerald-600 hover:bg-emerald-600">
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              Draft
                            </Badge>
                          )}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-2">
                            <SkillFormDialog skill={skill} />

                            <DeleteSkillButton
                              skillId={skill.id}
                              name={skill.name}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
