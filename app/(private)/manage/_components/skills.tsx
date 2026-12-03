"use client";

import { useState } from "react";
import { Loader2, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { IUser } from "@/interfaces";
import { updateUserSkills } from "@/server-actions/users";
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
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "./empty-state";
import { SectionHeader } from "./section-header";
import { MAX_PROFICIENCY, SkillForm } from "./skill-form";

export function Skills() {
  const user = useUserStore((state) => state.user);
  const [formOpen, setFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const openForm = (index: number | null) => {
    setEditIndex(index);
    setFormOpen(true);
  };

  const skills = user?.skills ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Skills"
        description="What you're good at, rated 1 to 10. Highest first."
        action={
          <Button onClick={() => openForm(null)} disabled={!user}>
            <PlusIcon />
            Add skill
          </Button>
        }
      />

      {!user ? (
        <SkillsSkeleton />
      ) : skills.length === 0 ? (
        <EmptyState
          title="No skills added"
          description="Add a skill and rate how confident you are with it, from 1 to 10."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill, index) => {
            const percent = Math.min(100, Math.max(0, (skill.proficiency / MAX_PROFICIENCY) * 100));
            return (
              <li key={`${skill.name}-${index}`}>
                <Card size="sm" className="h-full">
                  <CardHeader>
                    <CardTitle className="truncate">{skill.name}</CardTitle>
                    <CardDescription className="tabular-nums">
                      {skill.proficiency} / {MAX_PROFICIENCY}
                    </CardDescription>
                    <CardAction className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${skill.name}`}
                        onClick={() => openForm(index)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${skill.name}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteIndex(index)}
                      >
                        <Trash2Icon />
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <div
                      role="meter"
                      aria-label={`${skill.name} proficiency`}
                      aria-valuemin={0}
                      aria-valuemax={MAX_PROFICIENCY}
                      aria-valuenow={skill.proficiency}
                      className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    >
                      <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {user && (
        <>
          <SkillForm open={formOpen} onOpenChange={setFormOpen} user={user} editIndex={editIndex} />
          <DeleteSkillDialog user={user} index={deleteIndex} onClose={() => setDeleteIndex(null)} />
        </>
      )}
    </div>
  );
}

function DeleteSkillDialog({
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
  const skills = user.skills ?? [];
  const skill = index !== null ? skills[index] : undefined;

  const onDelete = async () => {
    if (index === null) return;
    setIsDeleting(true);
    const result = await updateUserSkills({
      userId: user.id,
      skills: skills.filter((_, i) => i !== index),
    });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "Could not delete this skill. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success("Skill deleted.");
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
          <AlertDialogTitle>Delete this skill?</AlertDialogTitle>
          <AlertDialogDescription>
            {skill
              ? `${skill.name} will be removed from your portfolio.`
              : "This skill will be removed from your portfolio."}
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

function SkillsSkeleton() {
  return (
    <div aria-busy className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-24 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
