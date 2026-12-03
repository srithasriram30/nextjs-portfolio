import type { Metadata } from "next";
import { HomeActions } from "@/components/home-actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

const SECTIONS = [
  { name: "Intro", detail: "Your name, a one-line caption, a short bio and a hero image." },
  { name: "Experience", detail: "Roles you've held, with dates and what you worked on." },
  { name: "Skills", detail: "What you're good at, rated from 1 to 10." },
  { name: "Education", detail: "Degrees and programs, finished or in progress." },
  { name: "Projects", detail: "Things you've built, with screenshots, links and tech." },
  { name: "Courses", detail: "Courses you teach or sell, with where to buy them." },
  { name: "Contact Us", detail: "Messages visitors send through your contact form." },
];

export const metadata: Metadata = {
  title: "Get started",
  description: "Log in or create an account to manage your portfolio.",
};

export default function StartPage() {
  return (
    <>
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        <ThemeToggle />
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-12 px-4 pt-[min(14vh,7rem)] pb-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[0.98] font-bold tracking-[-0.035em] [font-stretch:82%] [font-variation-settings:'opsz'_96] sm:text-6xl lg:text-7xl">
            Keep your portfolio as current as your work.
          </h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
            Edit every section of your portfolio in one place, and read the messages visitors send you.
          </p>
          <HomeActions />
        </div>

        <section aria-labelledby="sections-heading" className="rounded-xl border bg-card">
          <h2 id="sections-heading" className="border-b px-6 py-4 text-base font-semibold">
            What you can edit
          </h2>
          <dl className="divide-y">
            {SECTIONS.map(({ name, detail }) => (
              <div key={name} className="grid gap-1 px-6 py-3.5 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
                <dt className="font-display font-semibold">{name}</dt>
                <dd className="text-sm text-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}
