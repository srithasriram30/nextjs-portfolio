import type { Portfolio } from "@/lib/portfolio";
import { Section } from "./section";
import { Timeline } from "./timeline";

export function Education({ educations }: { educations: Portfolio["educations"] }) {
  if (educations.length === 0) return null;

  return (
    <Section id="education" title="Education">
      <Timeline
        entries={educations.map((item) => ({
          from: item.from,
          to: item.to,
          title: item.degree,
          organisation: item.institution,
          location: item.location,
          description: item.description,
        }))}
      />
    </Section>
  );
}
