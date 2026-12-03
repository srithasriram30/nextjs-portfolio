import type { Portfolio } from "@/lib/portfolio";
import { Section } from "./section";

const MAX = 10;

export function Skills({ skills }: { skills: Portfolio["skills"] }) {
  if (skills.length === 0) return null;

  const sorted = [...skills].sort((a, b) => b.proficiency - a.proficiency || a.name.localeCompare(b.name));

  return (
    <Section id="skills" title="Skills">
      <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((skill) => {
          const value = Math.min(MAX, Math.max(0, skill.proficiency));
          return (
            <li key={skill.name} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4">
                <span className="truncate font-display text-lg font-semibold tracking-[-0.01em]">{skill.name}</span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {value} / {MAX}
                </span>
              </div>
              <div
                role="meter"
                aria-label={`${skill.name} proficiency`}
                aria-valuemin={0}
                aria-valuemax={MAX}
                aria-valuenow={value}
                aria-valuetext={`${value} out of ${MAX}`}
                className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
              >
                <div className="h-full rounded-full bg-primary" style={{ width: `${(value / MAX) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
