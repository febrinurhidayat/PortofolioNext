"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  PanelsTopLeft,
  FolderKanban,
  Code2,
  Award,
  LogOut,
} from "lucide-react";

import { logoutAdmin } from "@/app/admin/actions";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const navigation = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Intro Cards",
    url: "/admin/dashboard/intro",
    icon: PanelsTopLeft,
  },
  {
    title: "Projects",
    url: "/admin/dashboard/projects",
    icon: FolderKanban,
  },
  {
    title: "Skills",
    url: "/admin/dashboard/skills",
    icon: Code2,
  },
  {
    title: "Certificates",
    url: "/admin/dashboard/certificates",
    icon: Award,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" variant="inset">
      {/* Brand */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="cursor-default hover:bg-transparent group-data-[collapsible=icon]:justify-center"
            >
              <svg
                viewBox="0 0 24 24"
                aria-label="Next.js logo"
                role="img"
                className="size-6 shrink-0 text-foreground"
                fill="none"
              >
                <path
                  d="M4 4v16h3V9.2L17.6 20H20L7.2 4H4Zm13 0v9.1l3 3.8V4h-3Z"
                  fill="currentColor"
                />
              </svg>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">
                  Portfolio Admin
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  Febri Nur Hidayat
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>MENU UTAMA</SidebarGroupLabel>

          <SidebarMenu>
            {navigation.map((item) => {
              const isActive =
                item.url === "/admin/dashboard"
                  ? pathname === item.url
                  : pathname === item.url ||
                    pathname.startsWith(`${item.url}/`);

              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    className={`
                      border border-transparent
                      transition-all duration-200
                      ${
                        isActive
                          ? "border-[#3267d5] bg-[#3267d5]/5 text-[#3267d5] font-semibold"
                          : "border-transparent"
                      }
                    `}
                    render={<Link href={item.url} />}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Logout */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={logoutAdmin} className="w-full">
              <SidebarMenuButton
                type="submit"
                tooltip="Logout"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
