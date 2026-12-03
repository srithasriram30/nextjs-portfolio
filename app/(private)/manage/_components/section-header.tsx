// Heading row shared by every Manage tab: what the section is, and its main action.
export function SectionHeader({
  title,
  description,
  action,
}: {
  title: React.ReactNode;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="flex max-w-[60ch] flex-col gap-1">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.015em] [font-stretch:92%]">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
