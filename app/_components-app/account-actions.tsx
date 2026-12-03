"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutDashboardIcon, LogInIcon } from "lucide-react";

import type { IUser } from "@/interfaces";
import { getCurrentUser } from "@/server-actions/users";
import { useUserStore } from "@/store";
import { buttonVariants } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";

const quiet = buttonVariants({ variant: "outline", size: "sm", className: "h-8 px-3 text-sm" });

// Header buttons on the public portfolio: "Log in" for visitors, "Manage" +
// "Log out" for anyone signed in. The page itself is cached and static, so the
// session is checked here in the browser after load.
export function AccountActions() {
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const [checked, setChecked] = useState(false);

  // The store is in-memory, so after a refresh restore it from the Supabase session.
  useEffect(() => {
    if (user) return;
    let cancelled = false;

    getCurrentUser().then((result) => {
      if (cancelled) return;
      if (result.success) setUser(result.data as IUser);
      setChecked(true);
    });

    return () => {
      cancelled = true;
    };
  }, [user, setUser]);

  // Until the session check finishes, hold a button-sized space so nothing jumps.
  if (!user && !checked) {
    return <div aria-hidden className="h-8 w-[5.5rem]" />;
  }

  if (!user) {
    return (
      <Link href="/login" className={`${quiet} animate-[fade-in_160ms_ease-out]`}>
        <LogInIcon />
        Log in
      </Link>
    );
  }

  return (
    <div className="flex animate-[fade-in_160ms_ease-out] items-center gap-1">
      <Link href="/manage" className={quiet}>
        <LayoutDashboardIcon />
        Manage
      </Link>
      {/* Stays on the portfolio; the header switches back to "Log in". */}
      <LogoutButton size="icon-sm" />
    </div>
  );
}
