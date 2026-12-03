import { CodeIcon, ExternalLinkIcon } from "lucide-react";

import type { Portfolio } from "@/lib/portfolio";
import { ContentCard } from "./content-card";
import { Section } from "./section";

export function Projects({ projects }: { projects: Portfolio["projects"] }) {
  if (projects.length === 0) return null;

  return (
    <Section id="projects" title="Projects" count={projects.length}>
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          <li key={`${project.title}-${index}`}>
            <ContentCard
              title={project.title}
              description={project.description}
              image={project.image}
              imageAlt={`Screenshot of ${project.title}`}
              tech={project.tech_stack ?? []}
              links={[
                { href: project.demo_link, label: "Live demo", Icon: ExternalLinkIcon },
                { href: project.github_link, label: "Source code", Icon: CodeIcon },
              ]}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
