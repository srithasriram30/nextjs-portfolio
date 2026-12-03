import { MailIcon, PhoneIcon } from "lucide-react";

import type { Portfolio } from "@/lib/portfolio";
import { buttonVariants } from "@/components/ui/button";

export function Intro({ portfolio }: { portfolio: Portfolio }) {
  const { name, email, phone, intro } = portfolio;
  const firstName = name.trim().split(/\s+/)[0] || name;

  return (
    <section
      id="top"
      aria-labelledby="intro-heading"
      className="grid scroll-mt-28 items-end gap-10 pt-12 pb-16 sm:pt-20 sm:pb-20 lg:grid-cols-[1fr_19rem] lg:gap-16"
    >
      <div className="flex flex-col gap-6">
        <p className="text-lg font-medium">{name}</p>
        <h1
          id="intro-heading"
          className="text-5xl leading-[0.95] font-bold tracking-[-0.035em] [font-stretch:80%] [font-variation-settings:'opsz'_96] sm:text-7xl lg:text-[5.5rem]"
        >
          {intro.title || name}
        </h1>
        {intro.caption && (
          <p className="text-xl leading-snug text-muted-foreground sm:text-2xl">{intro.caption}</p>
        )}
        {intro.about && (
          <p className="mt-2 max-w-[62ch] text-base leading-relaxed sm:text-[1.0625rem]">{intro.about}</p>
        )}
        {(email || phone) && (
          <div className="mt-2 flex flex-wrap gap-3">
            {email && (
              <a
                href={`mailto:${email}`}
                className={buttonVariants({ size: "lg", className: "h-11 px-5 text-[0.9375rem]" })}
              >
                <MailIcon />
                Email {firstName}
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-5 text-[0.9375rem] tabular-nums",
                })}
              >
                <PhoneIcon />
                {phone}
              </a>
            )}
          </div>
        )}
      </div>

      {intro.hero_image && (
        // Storage URLs are user-provided, so a plain <img> avoids next/image remote config.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={intro.hero_image}
          alt={`Hero image for ${name}`}
          className="order-first aspect-square w-28 rounded-xl border object-cover sm:w-36 lg:order-none lg:aspect-[4/5] lg:w-full"
        />
      )}
    </section>
  );
}
