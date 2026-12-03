// Shown when a section has nothing in it yet: says what goes here and offers the way to add it.
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-input px-6 py-10 sm:px-8">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-[55ch] text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}
