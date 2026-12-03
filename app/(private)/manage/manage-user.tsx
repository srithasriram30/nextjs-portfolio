"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { IUser } from "@/interfaces";
import { getCurrentUser } from "@/server-actions/users";
import { useUserStore } from "@/store";

const DETAIL_FIELDS = [
  { label: "Name", key: "name" },
  { label: "Email", key: "email" },
  { label: "Phone", key: "phone" },
] as const satisfies readonly { label: string; key: keyof IUser }[];

export function ManageUser() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);

  // The store is in-memory only, so after a refresh restore the profile
  // from the Supabase session. Without a session, go back to login.
  useEffect(() => {
    if (user) return;

    let cancelled = false;

    getCurrentUser().then((result) => {
      if (cancelled) return;

      if (result.success) {
        setUser(result.data as IUser);
      } else {
        router.replace("/login");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user, setUser, router]);

  return (
    <section aria-label="Account details" aria-busy={!user}>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {DETAIL_FIELDS.map(({ label, key }) => (
          <div key={key} className="flex min-w-0 items-baseline gap-1.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 truncate font-medium">
              {user ? (
                user[key] || "Not set"
              ) : (
                <span className="inline-block h-3.5 w-28 animate-pulse rounded bg-muted align-middle" />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
