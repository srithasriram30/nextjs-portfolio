"use client";

import { useRouter } from "next/navigation";

import { useUserStore } from "@/store";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export function Header() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark href="/manage" />

        <div className="flex min-w-0 items-center gap-1">
          <ThemeToggle />
          <span aria-hidden className="mx-2 h-6 w-px bg-border" />
          {user ? (
            <div className="flex min-w-0 items-center gap-2.5 pr-1">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xs font-semibold text-primary-foreground"
              >
                {getInitials(user.name)}
              </span>
              <span className="hidden truncate text-sm font-medium sm:inline">{user.name}</span>
            </div>
          ) : (
            <span className="h-8 w-8 animate-pulse rounded-full bg-muted sm:w-32" />
          )}

          <LogoutButton disabled={!user} onLoggedOut={() => router.push("/login")} />
        </div>
      </div>
    </header>
  );
}
