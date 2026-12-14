import { CheckCircle2, Layers, ListTodo, Sun } from "lucide-react";

export const NAV = [
  { href: "/", label: "Today", title: "Today", icon: Sun },
  { href: "/tasks", label: "Tasks", title: "Tasks", icon: ListTodo },
  { href: "/phases", label: "Phases", title: "Phases", icon: Layers },
  { href: "/completed", label: "Done", title: "Completed", icon: CheckCircle2 },
] as const;

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

export const titleFor = (pathname: string) => NAV.find((n) => isActive(pathname, n.href))?.title ?? "Tracker";
