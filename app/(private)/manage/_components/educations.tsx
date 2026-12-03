"use client";

import { useState } from "react";
import { GraduationCapIcon, Loader2, MapPinIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { IUser } from "@/interfaces";
import { updateUserEducations } from "@/server-actions/users";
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
import { EducationForm, type IEducation } from "./education-form";

const formatPeriod = ({ from, to }: IEducation) => `${from} – ${to}`;

export function Educations() {
  const user = useUserStore((state) => state.user);
  const [formOpen, setFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const openForm = (index: number | null) => {
    setEditIndex(index);
    setFormOpen(true);
  };

  const educations = user?.educations ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Education"
        description="Degrees and schools, newest first."
        action={
          <Button onClick={() => openForm(null)} disabled={!user}>
            <PlusIcon />
            Add education
          </Button>
        }
      />

      {!user ? (
        <EducationsSkeleton />
      ) : educations.length === 0 ? (
        <EmptyState
          title="No education added"
          description="Add the degrees or programs you've completed or are studying now."
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {educations.map((education, index) => (
            <li
              key={`${education.institution}-${education.from}-${index}`}
              className="grid gap-x-8 gap-y-2 px-5 py-5 sm:grid-cols-[10rem_1fr_auto] sm:px-6"
            >
              <p className="pt-1 text-sm text-muted-foreground tabular-nums">{formatPeriod(education)}</p>
              <div className="flex min-w-0 flex-col gap-1.5">
                <h3 className="text-lg leading-snug font-semibold">{education.degree}</h3>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCapIcon className="size-3.5" aria-hidden />
                    {education.institution}
                  </span>
                  {education.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPinIcon className="size-3.5" aria-hidden />
                      {education.location}
                    </span>
                  )}
                </p>
                {education.description && (
                  <p className="mt-1 max-w-[65ch] text-sm leading-relaxed whitespace-pre-line">
                    {education.description}
                  </p>
                )}
              </div>
              <div className="-mr-2 flex gap-1 sm:-mt-1 sm:self-start">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${education.degree} at ${education.institution}`}
                  onClick={() => openForm(index)}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${education.degree} at ${education.institution}`}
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
          <EducationForm open={formOpen} onOpenChange={setFormOpen} user={user} editIndex={editIndex} />
          <DeleteEducationDialog user={user} index={deleteIndex} onClose={() => setDeleteIndex(null)} />
        </>
      )}
    </div>
  );
}

function DeleteEducationDialog({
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
  const educations = user.educations ?? [];
  const education = index !== null ? educations[index] : undefined;

  const onDelete = async () => {
    if (index === null) return;
    setIsDeleting(true);
    const result = await updateUserEducations({
      userId: user.id,
      educations: educations.filter((_, i) => i !== index),
    });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "Could not delete this education. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success("Education deleted.");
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
          <AlertDialogTitle>Delete this education?</AlertDialogTitle>
          <AlertDialogDescription>
            {education
              ? `${education.degree} at ${education.institution} will be removed from your portfolio.`
              : "This education will be removed from your portfolio."}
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

function EducationsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-px overflow-hidden rounded-xl border bg-border">
      {[0, 1].map((item) => (
        <div key={item} className="h-28 animate-pulse bg-card" />
      ))}
    </div>
  );
}
