"use client";

import Link from "next/link";

import { useUserStore } from "@/store";
import { buttonVariants } from "@/components/ui/button";

// Signed-in users (already in the store) go straight to their portfolio;
// everyone else gets log in / create account.
export function HomeActions() {
  const user = useUserStore((state) => state.user);

  if (user) {
    return (
      <Link href="/manage" className={buttonVariants({ size: "lg", className: "h-11 px-5 text-[0.9375rem]" })}>
        Edit your portfolio
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link href="/login" className={buttonVariants({ size: "lg", className: "h-11 px-5 text-[0.9375rem]" })}>
        Log in
      </Link>
      <Link
        href="/register"
        className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-5 text-[0.9375rem]" })}
      >
        Create an account
      </Link>
    </div>
  );
}
