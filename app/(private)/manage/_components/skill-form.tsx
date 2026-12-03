"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserSkills } from "@/server-actions/users";
import { useUserStore } from "@/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export type ISkill = IUser["skills"][number];

export const MIN_PROFICIENCY = 1;
export const MAX_PROFICIENCY = 10;

// Highest proficiency first; ties alphabetical.
export const sortSkills = (skills: ISkill[]) =>
  [...skills].sort((a, b) => b.proficiency - a.proficiency || a.name.localeCompare(b.name));

const buildSchema = (takenNames: string[]) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, "Skill name is required.")
      .max(50, "Skill name must be 50 characters or fewer.")
      .refine((name) => !takenNames.includes(name.toLowerCase()), "You've already added this skill."),
    proficiency: z.number().int().min(MIN_PROFICIENCY).max(MAX_PROFICIENCY),
  });

type SkillFormValues = z.infer<ReturnType<typeof buildSchema>>;

type SkillFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: IUser;
  // Index into user.skills to edit, or null to add a new one.
  editIndex: number | null;
};

export function SkillForm({ open, onOpenChange, user, editIndex }: SkillFormProps) {
  const isEditing = editIndex !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit skill" : "Add skill"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this skill and save your changes." : "Add a skill and rate your proficiency."}
          </DialogDescription>
        </DialogHeader>
        {/* The popup unmounts when closed, so the form starts fresh on every open. */}
        <SkillFormBody
          key={editIndex ?? "new"}
          user={user}
          editIndex={editIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function SkillFormBody({
  user,
  editIndex,
  onSaved,
}: {
  user: IUser;
  editIndex: number | null;
  onSaved: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const skills = user.skills ?? [];
  const isEditing = editIndex !== null;
  const existing = isEditing ? skills[editIndex] : undefined;

  // Other skills' names (the one being edited may keep its own name).
  const takenNames = skills
    .filter((_, index) => index !== editIndex)
    .map((skill) => skill.name.trim().toLowerCase());

  const form = useForm<SkillFormValues>({
    resolver: zodResolver(buildSchema(takenNames)),
    defaultValues: {
      name: existing?.name ?? "",
      proficiency: existing?.proficiency ?? MIN_PROFICIENCY,
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit: SubmitHandler<SkillFormValues> = async (values) => {
    const skill: ISkill = { name: values.name.trim(), proficiency: values.proficiency };

    const next = isEditing
      ? skills.map((item, index) => (index === editIndex ? skill : item))
      : [...skills, skill];

    const result = await updateUserSkills({ userId: user.id, skills: sortSkills(next) });

    if (!result.success) {
      toast.error(result.error ?? "Could not save this skill. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success(isEditing ? "Skill updated." : "Skill added.");
    onSaved();
  };

  return (
    <>
      <form id="skill-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="skill-name">Skill</FieldLabel>
                <Input
                  {...field}
                  id="skill-name"
                  placeholder="TypeScript"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="proficiency"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="skill-proficiency">Proficiency</FieldLabel>
                  <output htmlFor="skill-proficiency" className="text-sm font-medium tabular-nums">
                    {field.value} / {MAX_PROFICIENCY}
                  </output>
                </div>
                <input
                  id="skill-proficiency"
                  type="range"
                  name={field.name}
                  ref={field.ref}
                  min={MIN_PROFICIENCY}
                  max={MAX_PROFICIENCY}
                  step={1}
                  value={field.value}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  aria-valuetext={`${field.value} out of ${MAX_PROFICIENCY}`}
                  className="w-full accent-primary disabled:opacity-50"
                />
                <div className="flex justify-between text-xs text-muted-foreground" aria-hidden>
                  <span>Beginner</span>
                  <span>Expert</span>
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      </form>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>Cancel</DialogClose>
        <Button
          type="submit"
          form="skill-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}
