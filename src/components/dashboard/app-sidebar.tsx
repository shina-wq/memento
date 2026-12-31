"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { LogoMark } from "@/components/logo";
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
  useSidebar,
} from "@/components/ui/sidebar";

import { isActivePath, navItems } from "./nav-items";

// `user` is a slot so the server can stream the signed-in user in.
export function AppSidebar({ user }: { user: ReactNode }) {
  // On phones the sidebar is a drawer: close it after choosing a page.
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/dashboard" onClick={closeMobile} />}
              tooltip="Memento"
            >
              <LogoMark />
              <span className="text-base font-semibold tracking-tight">
                Memento
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          {/* The URL isn't known while prerendering pages with dynamic
              params, so the menu shows without a highlight until it is. */}
          <Suspense fallback={<NavMenu onNavigate={closeMobile} />}>
            <ActiveNavMenu onNavigate={closeMobile} />
          </Suspense>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>{user}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function ActiveNavMenu({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <NavMenu pathname={pathname} onNavigate={onNavigate} />;
}

function NavMenu({
  pathname,
  onNavigate,
}: {
  pathname?: string;
  onNavigate: () => void;
}) {
  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            render={<Link href={item.href} onClick={onNavigate} />}
            isActive={
              pathname !== undefined && isActivePath(pathname, item.href)
            }
            tooltip={item.title}
          >
            <item.icon />
            <span>{item.title}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
