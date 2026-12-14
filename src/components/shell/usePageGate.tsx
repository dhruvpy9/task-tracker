"use client";

import { AlertCircle, UserX } from "lucide-react";
import { useStore } from "@/lib/store";
import { logout } from "@/app/login/actions";
import { EmptyState, ListSkeleton } from "@/components/ui/primitives";

/**
 * Returns a placeholder while data loads (or can't load), otherwise null.
 * Pages call it and render its result in place of their content.
 */
export function usePageGate() {
  const { status, error } = useStore();
  if (status === "loading") return <ListSkeleton />;
  if (status === "ready") return null;
  const noProfile = status === "no-profile";
  return (
    <EmptyState
      icon={noProfile ? <UserX className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      title={noProfile ? "No team profile for this account" : "Couldn't load your data"}
      hint={noProfile ? "Ask an admin to add you to the profiles table (supabase/seed.sql)." : (error ?? undefined)}
      action={
        <form action={logout}>
          <button type="submit" className="h-11 rounded-xl bg-fill px-4 text-[14px] font-medium active:scale-95">
            Sign out
          </button>
        </form>
      }
    />
  );
}
