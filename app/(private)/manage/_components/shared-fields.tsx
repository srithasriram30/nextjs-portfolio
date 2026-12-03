"use client";

// Pieces shared by the Projects and Courses modules.

import { useState } from "react";
import { ImageIcon, XIcon } from "lucide-react";
import * as z from "zod";

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// Optional link: empty, or an http(s) URL.
export const optionalUrl = (label: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || isHttpUrl(value), `${label} must be a valid http(s) URL.`);

// Thumbnail for a pasted image URL; falls back to an icon when empty, invalid or broken.
export function ImagePreview({ src, alt }: { src: string; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src !== "" && isHttpUrl(src) && failedSrc !== src;

  return (
    <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
      {showImage ? (
        // Arbitrary user-supplied hosts, so next/image (which needs configured domains) isn't used.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <ImageIcon className="size-6 text-muted-foreground" aria-hidden />
      )}
    </div>
  );
}

// Card banner image; shows a muted placeholder when there's no URL or it fails to load.
export function BannerImage({ src, alt }: { src: string; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src !== "" && isHttpUrl(src) && failedSrc !== src;

  return (
    <div className="flex aspect-video w-full items-center justify-center bg-muted">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <ImageIcon className="size-10 text-muted-foreground" aria-hidden />
      )}
    </div>
  );
}

// Read-only list of tech chips for cards.
export function TechChips({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5">
      {items.map((tech) => (
        <li key={tech} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
          {tech}
        </li>
      ))}
    </ul>
  );
}

// Chip input for string[]: Enter or comma adds, × or Backspace on an empty input removes.
export function TagInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  invalid: boolean;
  disabled: boolean;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  // Adds comma-separated text as tags, skipping blanks and case-insensitive duplicates.
  const addTags = (text: string) => {
    const next = [...value];
    for (const part of text.split(",").map((item) => item.trim())) {
      if (part && !next.some((tag) => tag.toLowerCase() === part.toLowerCase())) next.push(part);
    }
    if (next.length !== value.length) onChange(next);
  };

  const commitDraft = () => {
    addTags(draft);
    setDraft("");
  };

  const removeTag = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <div
      data-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      className="flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent px-2 py-1.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-disabled:opacity-50 data-invalid:border-destructive data-invalid:ring-destructive/20 dark:bg-input/30"
    >
      {value.map((tag, index) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(index)}
            disabled={disabled}
            aria-label={`Remove ${tag}`}
            className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(event) => {
          const text = event.target.value;
          // Pasting or typing a comma commits everything before it.
          const lastComma = text.lastIndexOf(",");
          if (lastComma !== -1) addTags(text.slice(0, lastComma));
          setDraft(text.slice(lastComma + 1));
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            // Don't submit the form while adding a tag.
            event.preventDefault();
            commitDraft();
          } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
            removeTag(value.length - 1);
          }
        }}
        onBlur={() => {
          // So a typed-but-not-entered tech still counts when Save is clicked.
          commitDraft();
          onBlur();
        }}
        placeholder={value.length === 0 ? placeholder : ""}
        aria-invalid={invalid}
        disabled={disabled}
        className="min-w-24 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      />
    </div>
  );
}
