import { CheckCircle2, Layers, ListTodo, Sun } from "lucide-react";

export const NAV = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/tasks", label: "Pending", icon: ListTodo },
  { href: "/phases", label: "Phases", icon: Layers },
  { href: "/completed", label: "Completed", icon: CheckCircle2 },
] as const;

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);
