"use client";

import * as Popover from "@radix-ui/react-popover";
import { LogOut, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { logout } from "@/app/login/actions";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/Menu";
import { LiveDot } from "./LiveDot";
import { useTheme } from "./ThemeToggle";

export function UserMenu({ trigger, align = "end" }: { trigger: ReactNode; align?: "start" | "end" }) {
  const { me } = useStore();
  const { dark, toggle } = useTheme();
  return (
    <Menu trigger={trigger} align={align}>
      <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-1.5">
        <span className="truncate text-[14px] font-medium">{me?.name}</span>
        <LiveDot withLabel />
      </div>
      <MenuSeparator />
      <MenuItem icon={dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} onSelect={toggle}>
        {dark ? "Light mode" : "Dark mode"}
      </MenuItem>
      <form action={logout}>
        <Popover.Close asChild>
          <button
            type="submit"
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] text-red transition-colors hover:bg-fill active:bg-fill-strong md:min-h-9 md:text-sm"
          >
            <span className="flex w-4 justify-center">
              <LogOut className="h-4 w-4" />
            </span>
            Sign out
          </button>
        </Popover.Close>
      </form>
    </Menu>
  );
}
