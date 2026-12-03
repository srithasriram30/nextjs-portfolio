import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

// Frame for the signed-out pages (log in, register): wordmark bar, then a
// narrow left-aligned column with the page heading above the form.
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 justify-center px-4 pt-[min(12vh,6rem)] pb-16 sm:px-6">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl leading-[1.05] font-bold tracking-[-0.03em] [font-stretch:85%] [font-variation-settings:'opsz'_96]">
              {title}
            </h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </main>
    </>
  );
}
