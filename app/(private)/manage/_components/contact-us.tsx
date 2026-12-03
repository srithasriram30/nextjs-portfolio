"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCwIcon, ReplyIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { ContactUsQuery } from "@/interfaces";
import { deleteContactUsQuery, getContactUsQueries } from "@/server-actions/users";
import { useUserStore } from "@/store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "./empty-state";
import { SectionHeader } from "./section-header";

const FETCH_ERROR = "Your messages couldn't be loaded.";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

// The result is tagged with the user it was fetched for, so a different
// signed-in user never sees the previous user's queries while loading.
type FetchResult =
  | { userId: number; queries: ContactUsQuery[]; error: null }
  | { userId: number; queries: null; error: string };

const toFetchResult = (
  userId: number,
  result: Awaited<ReturnType<typeof getContactUsQueries>>,
): FetchResult =>
  result.success && result.data
    ? { userId, queries: result.data, error: null }
    : { userId, queries: null, error: result.error ?? FETCH_ERROR };

export function ContactUs() {
  const userId = useUserStore((state) => state.user?.id ?? null);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactUsQuery | null>(null);

  useEffect(() => {
    if (userId === null) return;
    let cancelled = false;

    getContactUsQueries(userId).then((response) => {
      if (cancelled) return;
      const next = toFetchResult(userId, response);
      setResult(next);
      if (next.error) toast.error(next.error);
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const refresh = async () => {
    if (userId === null) return;
    setIsRefreshing(true);
    const next = toFetchResult(userId, await getContactUsQueries(userId));
    setIsRefreshing(false);
    setResult(next);
    if (next.error) toast.error(next.error);
  };

  const current = result && result.userId === userId ? result : null;
  const queries = current?.queries ?? null;

  const removeQuery = (id: number) => {
    setResult((prev) =>
      prev?.queries ? { ...prev, queries: prev.queries.filter((q) => q.id !== id) } : prev,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title={
          <>
            Contact Us
            {queries && (
              <span className="ml-2 text-muted-foreground tabular-nums">{queries.length}</span>
            )}
          </>
        }
        description="Messages visitors sent through your portfolio's contact form, newest first."
        action={
          <Button variant="outline" onClick={refresh} disabled={!current || isRefreshing}>
            <RefreshCwIcon className={isRefreshing ? "animate-spin" : undefined} />
            {isRefreshing ? "Refreshing…" : "Refresh"}
          </Button>
        }
      />

      {!current ? (
        <ContactUsSkeleton />
      ) : current.queries === null ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 bg-card px-6 py-8">
          <h3 className="text-lg font-semibold">Messages didn&rsquo;t load</h3>
          <p className="max-w-[60ch] text-sm text-muted-foreground">
            {current.error} Check your connection, then try again.
          </p>
          <Button onClick={refresh} disabled={isRefreshing}>
            {isRefreshing && <Loader2 className="animate-spin" />}
            Try again
          </Button>
        </div>
      ) : current.queries.length === 0 ? (
        <EmptyState
          title="No messages yet"
          description="When someone fills in the contact form on your portfolio, their message shows up here."
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {current.queries.map((query) => (
            <li key={query.id} className="flex flex-col gap-3 px-5 py-5 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="truncate text-lg leading-snug font-semibold">{query.name}</h3>
                  <p className="flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-muted-foreground">
                    <a
                      href={`mailto:${query.email}`}
                      className="truncate rounded-sm underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current"
                    >
                      {query.email}
                    </a>
                    <time dateTime={query.created_at} className="tabular-nums">
                      {dateFormatter.format(new Date(query.created_at))}
                    </time>
                  </p>
                </div>
                <div className="-mr-2 flex shrink-0 gap-1">
                  <a
                    href={`mailto:${query.email}?subject=${encodeURIComponent("Re: Your message")}`}
                    aria-label={`Reply to ${query.name}`}
                    title="Reply by email"
                    className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                  >
                    <ReplyIcon />
                  </a>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete message from ${query.name}`}
                    title="Delete message"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(query)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
              <p className="max-w-[65ch] text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap">
                {query.query}
              </p>
            </li>
          ))}
        </ul>
      )}

      {userId !== null && (
        <DeleteQueryDialog
          userId={userId}
          query={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={removeQuery}
        />
      )}
    </div>
  );
}

function DeleteQueryDialog({
  userId,
  query,
  onClose,
  onDeleted,
}: {
  userId: number;
  query: ContactUsQuery | null;
  onClose: () => void;
  onDeleted: (id: number) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const onDelete = async () => {
    if (!query) return;
    setIsDeleting(true);
    const result = await deleteContactUsQuery({ id: query.id, userId });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "The message couldn't be deleted. Try again.");
      return;
    }

    onDeleted(query.id);
    toast.success("Message deleted.");
    onClose();
  };

  return (
    <AlertDialog
      open={query !== null}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this message?</AlertDialogTitle>
          <AlertDialogDescription>
            {query
              ? `The message from ${query.name} will be permanently deleted.`
              : "This message will be permanently deleted."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete} disabled={isDeleting}>
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ContactUsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-px overflow-hidden rounded-xl border bg-border">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-28 animate-pulse bg-card" />
      ))}
    </div>
  );
}
