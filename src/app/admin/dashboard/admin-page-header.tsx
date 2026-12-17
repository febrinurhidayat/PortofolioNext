"use client";

import { IoIosArrowDown } from "react-icons/io";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAdmin } from "../actions";
import { TbLogout, TbUser } from "react-icons/tb";

const titles: Record<string, string> = {
  dashboard: "Dashboard",
  intro: "Intro Card",
  projects: "Project",
  skills: "Skill",
  certificates: "Certificate",
};

export default function AdminPageHeader() {
  const pathname = usePathname();

  const segment =
    pathname.replace(/\/+$/, "").split("/").pop()?.toLowerCase() || "dashboard";

  const pageTitle = titles[segment] || "Administration Panel";

  return (
    <div className="flex flex-1 items-center justify-between">
      <div>
        <p className="text-sm font-medium">{pageTitle}</p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="group inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none sm:flex">
          <span>Febri Nur Hidayat</span>

          <IoIosArrowDown
            size={14}
            className="text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="z-50 w-48 rounded-md border border-border bg-white p-1 text-gray-900 opacity-100 shadow-lg dark:bg-gray-900 dark:text-gray-100"
        >
          <DropdownMenuSeparator />

          <DropdownMenuItem>
            <Link
              href="/admin/profile"
              className="flex cursor-pointer items-center gap-2 px-3 py-2"
            >
              <TbUser size={16} />
              Profile
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
            <form action={logoutAdmin}>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2"
              >
                <TbLogout size={16} />
                Logout
              </button>
            </form>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
