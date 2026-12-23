import { LayoutDashboardIcon, ListChecksIcon, MicIcon } from "lucide-react";

export const navItems = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Meetings", href: "/dashboard/meetings", icon: MicIcon },
  {
    title: "Action items",
    href: "/dashboard/action-items",
    icon: ListChecksIcon,
  },
];

export function isActivePath(pathname: string, href: string) {
  return href === "/dashboard"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}
