import { ShoppingBagIcon } from "lucide-react";

import type { Portfolio } from "@/lib/portfolio";
import { ContentCard } from "./content-card";
import { Section } from "./section";

export function Courses({ courses }: { courses: Portfolio["courses"] }) {
  if (courses.length === 0) return null;

  return (
    <Section id="courses" title="Courses" count={courses.length}>
      <ul className="grid gap-6 md:grid-cols-2">
        {courses.map((course, index) => (
          <li key={`${course.title}-${index}`}>
            <ContentCard
              title={course.title}
              description={course.description}
              image={course.image}
              imageAlt={`Cover image for ${course.title}`}
              tech={course.tech_stack ?? []}
              links={[{ href: course.purchase_link, label: "Buy course", Icon: ShoppingBagIcon }]}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
