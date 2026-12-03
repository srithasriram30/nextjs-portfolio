import Link from "next/link";
import { cn } from "@/lib/utils";

// The admin product's wordmark. "/" is the public portfolio, so it links to /start by default.
export function Wordmark({ className, href = "/start" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "font-display text-lg font-bold tracking-[-0.02em] [font-stretch:88%] [font-variation-settings:'opsz'_36] rounded-sm",
        className,
      )}
    >
      Portfolio Manager
    </Link>
  );
}
