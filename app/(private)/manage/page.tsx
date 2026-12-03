import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContactUs } from "./_components/contact-us";
import { Courses } from "./_components/courses";
import { Educations } from "./_components/educations";
import { Experiences } from "./_components/experiences";
import { Intro } from "./_components/intro";
import { Projects } from "./_components/projects";
import { Skills } from "./_components/skills";
import { ManageUser } from "./manage-user";

export const metadata: Metadata = {
  title: "Your portfolio",
  description: "Edit the sections of your portfolio and read messages from visitors.",
};

const TABS = [
  { value: "intro", label: "Intro", Component: Intro },
  { value: "experience", label: "Experience", Component: Experiences },
  { value: "skills", label: "Skills", Component: Skills },
  { value: "education", label: "Education", Component: Educations },
  { value: "projects", label: "Projects", Component: Projects },
  { value: "courses", label: "Courses", Component: Courses },
  { value: "contact", label: "Contact Us", Component: ContactUs },
];

export default function ManagePage() {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pt-10 pb-16 sm:px-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl leading-[1.05] font-bold tracking-[-0.03em] [font-stretch:85%] [font-variation-settings:'opsz'_96] sm:text-5xl">
            Your portfolio
          </h1>
          <ManageUser />
        </div>

        <Tabs defaultValue="intro" className="gap-8">
          <TabsList
            variant="line"
            className="h-11 w-full justify-start gap-1 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="min-w-fit flex-none px-3 text-[0.9375rem]">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map(({ value, Component }) => (
            <TabsContent key={value} value={value}>
              <Component />
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </>
  );
}
