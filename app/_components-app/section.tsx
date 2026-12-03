// Shared frame for each portfolio section: anchor target, hairline above,
// and a heading with an optional count.
export function Section({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-28 border-t md:scroll-mt-20 py-16 sm:py-20">
      <h2
        id={`${id}-heading`}
        className="mb-10 text-3xl leading-tight font-bold tracking-[-0.025em] [font-stretch:88%] sm:text-4xl"
      >
        {title}
        {count !== undefined && (
          <span className="ml-3 text-xl font-medium tracking-normal text-muted-foreground tabular-nums [font-stretch:100%] sm:text-2xl">
            {count}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}
