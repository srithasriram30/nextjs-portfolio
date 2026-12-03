"use client";

import { useState } from "react";
import { BriefcaseIcon, Loader2, MapPinIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { IUser } from "@/interfaces";
import { updateUserExperiences } from "@/server-actions/users";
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
import { Button } from "@/components/ui/button";
import { EmptyState } from "./empty-state";
import { SectionHeader } from "./section-header";
import { ExperienceForm, PRESENT, type IExperience } from "./experience-form";

// "2022-03" -> "Mar 2022"; anything else is shown as stored.
const formatMonth = (value: string) => {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const formatPeriod = ({ from, to }: IExperience) =>
  `${formatMonth(from)} – ${to === PRESENT ? PRESENT : formatMonth(to)}`;

export function Experiences() {
  const user = useUserStore((state) => state.user);
  const [formOpen, setFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const openForm = (index: number | null) => {
    setEditIndex(index);
    setFormOpen(true);
  };

  const experiences = user?.experiences ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Experience"
        description="Roles you've held, newest first."
        action={
          <Button onClick={() => openForm(null)} disabled={!user}>
            <PlusIcon />
            Add experience
          </Button>
        }
      />

      {!user ? (
        <ExperiencesSkeleton />
      ) : experiences.length === 0 ? (
        <EmptyState
          title="No experience added"
          description="Add the roles you've held. Each one shows the company, dates and what you worked on."
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {experiences.map((experience, index) => (
            <li
              key={`${experience.company}-${experience.from}-${index}`}
              className="grid gap-x-8 gap-y-2 px-5 py-5 sm:grid-cols-[10rem_1fr_auto] sm:px-6"
            >
              <p className="pt-1 text-sm text-muted-foreground tabular-nums">{formatPeriod(experience)}</p>
              <div className="flex min-w-0 flex-col gap-1.5">
                <h3 className="text-lg leading-snug font-semibold">{experience.role}</h3>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseIcon className="size-3.5" aria-hidden />
                    {experience.company}
                  </span>
                  {experience.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPinIcon className="size-3.5" aria-hidden />
                      {experience.location}
                    </span>
                  )}
                </p>
                {experience.description && (
                  <p className="mt-1 max-w-[65ch] text-sm leading-relaxed whitespace-pre-line">
                    {experience.description}
                  </p>
                )}
              </div>
              <div className="-mr-2 flex gap-1 sm:-mt-1 sm:self-start">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${experience.role} at ${experience.company}`}
                  onClick={() => openForm(index)}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${experience.role} at ${experience.company}`}
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleteIndex(index)}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {user && (
        <>
          <ExperienceForm open={formOpen} onOpenChange={setFormOpen} user={user} editIndex={editIndex} />
          <DeleteExperienceDialog
            user={user}
            index={deleteIndex}
            onClose={() => setDeleteIndex(null)}
          />
        </>
      )}
    </div>
  );
}

function DeleteExperienceDialog({
  user,
  index,
  onClose,
}: {
  user: IUser;
  index: number | null;
  onClose: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const [isDeleting, setIsDeleting] = useState(false);
  const experiences = user.experiences ?? [];
  const experience = index !== null ? experiences[index] : undefined;

  const onDelete = async () => {
    if (index === null) return;
    setIsDeleting(true);
    const result = await updateUserExperiences({
      userId: user.id,
      experiences: experiences.filter((_, i) => i !== index),
    });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "Could not delete this experience. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success("Experience deleted.");
    onClose();
  };

  return (
    <AlertDialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this experience?</AlertDialogTitle>
          <AlertDialogDescription>
            {experience
              ? `${experience.role} at ${experience.company} will be removed from your portfolio.`
              : "This experience will be removed from your portfolio."}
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

function ExperiencesSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-px overflow-hidden rounded-xl border bg-border">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-28 animate-pulse bg-card" />
      ))}
    </div>
  );
}
