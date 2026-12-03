import { MapPinIcon } from "lucide-react";

import { byNewest, formatMonth, isPresent } from "./format";

export type TimelineEntry = {
  from: string;
  to: string;
  title: string;
  organisation: string;
  location: string;
  description: string;
};

// Dated entries (Experience, Education), newest first, with the period in a left column.
export function Timeline({ entries, highlightCurrent = false }: { entries: TimelineEntry[]; highlightCurrent?: boolean }) {
  return (
    <ol className="flex flex-col">
      {[...entries].sort(byNewest).map((entry, index) => {
        const current = isPresent(entry.to);
        const period =
          entry.from === entry.to
            ? formatMonth(entry.from)
            : `${formatMonth(entry.from)} – ${current ? "Present" : formatMonth(entry.to)}`;

        return (
          <li
            key={`${entry.organisation}-${entry.from}-${index}`}
            className="grid gap-x-10 gap-y-3 border-t py-8 first:border-t-0 first:pt-0 md:grid-cols-[11rem_1fr]"
          >
            <p className="pt-1 text-sm font-medium text-muted-foreground tabular-nums">
              {/* The one place the marker appears on the page: the role you're in now. */}
              <span
                className={
                  highlightCurrent && current
                    ? "rounded-[3px] bg-marker px-1.5 py-0.5 text-marker-foreground box-decoration-clone"
                    : undefined
                }
              >
                {period}
              </span>
            </p>
            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="text-xl leading-snug font-semibold tracking-[-0.01em]">{entry.title}</h3>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem] text-muted-foreground">
                <span className="font-medium text-foreground">{entry.organisation}</span>
                {entry.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon className="size-3.5" aria-hidden />
                    {entry.location}
                  </span>
                )}
              </p>
              {entry.description && (
                <p className="mt-1 max-w-[68ch] text-[0.9375rem] leading-relaxed">{entry.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
