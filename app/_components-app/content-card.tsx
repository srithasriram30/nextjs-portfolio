import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { isHttpUrl } from "./format";

export type CardLink = { href: string; label: string; Icon: LucideIcon };

// Card used by Projects and Courses: image (or tech-stack cover), title,
// description, tech tags and outbound links.
export function ContentCard({
  title,
  description,
  image,
  imageAlt,
  tech,
  links,
}: {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tech: string[];
  links: CardLink[];
}) {
  const hasImage = isHttpUrl(image ?? "");
  const validLinks = links.filter(({ href }) => href && isHttpUrl(href));

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card">
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={imageAlt} className="aspect-[5/2] w-full border-b object-cover" />
      ) : (
        <TechCover tech={tech} />
      )}

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-xl leading-snug font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">{description}</p>

        {/* With no image the stack is already the cover, so it isn't repeated here. */}
        {hasImage && tech.length > 0 && (
          <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5">
            {tech.map((item) => (
              <li key={item} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
                {item}
              </li>
            ))}
          </ul>
        )}

        {validLinks.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            {validLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <Icon />
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

// Placeholder when there's no image: the tech stack set as a typographic
// cover, so the space still says something about the item.
function TechCover({ tech }: { tech: string[] }) {
  return (
    <div className="flex aspect-[5/2] w-full items-end border-b bg-secondary px-6 py-5">
      {tech.length > 0 ? (
        <ul
          aria-label="Tech stack"
          className="flex flex-wrap items-baseline gap-y-0 font-display text-2xl leading-tight font-semibold tracking-[-0.02em] [font-stretch:85%]"
        >
          {tech.map((item, index) => (
            <li key={item} className="flex items-baseline">
              {item}
              {/* Trailing separator, so a wrapped line never starts with "/". */}
              {index < tech.length - 1 && (
                <span aria-hidden className="px-2 font-normal text-muted-foreground/60">
                  /
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <span aria-hidden className="h-2 w-16 rounded-full bg-border" />
      )}
    </div>
  );
}
