import { cacheLife } from "next/cache";

// Cached so the year can be read during prerendering (Cache Components).
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer({ name, email }: { name: string; email: string }) {
  const year = await currentYear();

  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="font-display text-base font-semibold text-foreground">{name}</p>
          {email && (
            <a href={`mailto:${email}`} className="self-start rounded-sm hover:text-foreground">
              {email}
            </a>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <p>
            &copy; {year} {name}
          </p>
        </div>
      </div>
    </footer>
  );
}
