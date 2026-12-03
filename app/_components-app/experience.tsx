import type { Portfolio } from "@/lib/portfolio";
import { Section } from "./section";
import { Timeline } from "./timeline";

export function Experience({ experiences }: { experiences: Portfolio["experiences"] }) {
  if (experiences.length === 0) return null;

  return (
    <Section id="experience" title="Experience">
      <Timeline
        highlightCurrent
        entries={experiences.map((item) => ({
          from: item.from,
          to: item.to,
          title: item.role,
          organisation: item.company,
          location: item.location,
          description: item.description,
        }))}
      />
    </Section>
  );
}
