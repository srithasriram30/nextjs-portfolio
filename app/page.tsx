import type { Metadata } from "next";
import Link from "next/link";

import { getPortfolio, PORTFOLIO_USER_ID } from "@/lib/portfolio";
import { Contact } from "./_components-app/contact";
import { Courses } from "./_components-app/courses";
import { Education } from "./_components-app/education";
import { Experience } from "./_components-app/experience";
import { Footer } from "./_components-app/footer";
import { Intro } from "./_components-app/intro";
import { PortfolioHeader } from "./_components-app/portfolio-header";
import { Projects } from "./_components-app/projects";
import { Skills } from "./_components-app/skills";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio(PORTFOLIO_USER_ID);
  if (!portfolio) return { title: "Portfolio not found" };

  const { name, intro } = portfolio;
  return {
    title: { absolute: intro.title ? `${name}, ${intro.title}` : name },
    description: intro.caption || intro.about.slice(0, 160) || undefined,
  };
}

export default async function Home() {
  const portfolio = await getPortfolio(PORTFOLIO_USER_ID);

  if (!portfolio) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-4 px-4 py-24 sm:px-6">
        <h1 className="text-4xl font-bold tracking-[-0.03em] [font-stretch:85%]">This portfolio isn&rsquo;t available</h1>
        <p className="max-w-[55ch] text-muted-foreground">
          The profile couldn&rsquo;t be loaded. If it&rsquo;s yours, check that it exists and can be read publicly in
          Supabase.
        </p>
        <Link href="/start" className="rounded-sm font-medium underline underline-offset-4">
          Go to Portfolio Manager
        </Link>
      </main>
    );
  }

  // Work-first order; empty sections are hidden, so their links are too.
  const links = [
    portfolio.skills.length > 0 && { href: "#skills", label: "Skills" },
    portfolio.experiences.length > 0 && { href: "#experience", label: "Experience" },
    portfolio.projects.length > 0 && { href: "#projects", label: "Projects" },
    portfolio.educations.length > 0 && { href: "#education", label: "Education" },
    portfolio.courses.length > 0 && { href: "#courses", label: "Courses" },
    { href: "#contact", label: "Contact" },
  ].filter((link): link is { href: string; label: string } => Boolean(link));

  return (
    <>
      <PortfolioHeader name={portfolio.name} links={links} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">
        <Intro portfolio={portfolio} />
        <Skills skills={portfolio.skills} />
        <Experience experiences={portfolio.experiences} />
        <Projects projects={portfolio.projects} />
        <Education educations={portfolio.educations} />
        <Courses courses={portfolio.courses} />
        <Contact portfolio={portfolio} />
      </main>
      <Footer name={portfolio.name} email={portfolio.email} />
    </>
  );
}
