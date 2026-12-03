import { AccountActions } from "./account-actions";

// Sticky top bar: the owner's name, links to the sections on the page, and
// account buttons. On small screens the name and account buttons share the top
// row and the section links move to a second row that scrolls sideways.
export function PortfolioHeader({
  name,
  links,
}: {
  name: string;
  links: { href: string; label: string }[];
}) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center px-4 sm:px-6 md:h-16 md:flex-nowrap md:gap-2">
        <a
          href="#top"
          className="mr-auto flex h-14 min-w-0 items-center truncate rounded-sm font-display text-lg font-bold tracking-[-0.02em] [font-stretch:88%] md:h-auto"
        >
          {name}
        </a>

        {links.length > 0 && (
          <nav
            aria-label="Sections"
            className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto [scrollbar-width:none] sm:-mx-6 sm:w-[calc(100%+3rem)] md:order-none md:mx-0 md:w-auto [&::-webkit-scrollbar]:hidden"
          >
            <ul className="flex w-max items-center gap-1 px-2 pb-2 sm:px-4 md:px-0 md:pb-0">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="block rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <span aria-hidden className="mx-2 hidden h-6 w-px shrink-0 bg-border md:block" />
        <AccountActions />
      </div>
    </header>
  );
}
