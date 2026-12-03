"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserExperiences } from "@/server-actions/users";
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
import { Textarea } from "@/components/ui/textarea";
import { MonthPicker } from "./month-picker";

export type IExperience = IUser["experiences"][number];

export const PRESENT = "Present";
const MONTH_PATTERN = /^\d{4}-\d{2}$/;

const experienceSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required."),
    role: z.string().trim().min(1, "Role is required."),
    location: z.string().trim().min(1, "Location is required."),
    from: z.string().regex(MONTH_PATTERN, "Start month is required."),
    to: z.string(),
    current: z.boolean(),
    description: z.string().trim().min(1, "Description is required."),
  })
  .superRefine((values, ctx) => {
    if (values.current) return;
    if (!MONTH_PATTERN.test(values.to)) {
      ctx.addIssue({ code: "custom", path: ["to"], message: "End month is required." });
    } else if (MONTH_PATTERN.test(values.from) && values.to < values.from) {
      ctx.addIssue({ code: "custom", path: ["to"], message: "End month can't be before the start month." });
    }
  });

type ExperienceFormValues = z.infer<typeof experienceSchema>;

// Newest first by start month; ties put the ongoing / later-ending one first.
export const sortExperiences = (experiences: IExperience[]) =>
  [...experiences].sort((a, b) => {
    if (a.from !== b.from) return b.from.localeCompare(a.from);
    const endA = a.to === PRESENT ? "9999-99" : a.to;
    const endB = b.to === PRESENT ? "9999-99" : b.to;
    return endB.localeCompare(endA);
  });

const toFormValues = (experience?: IExperience): ExperienceFormValues => ({
  company: experience?.company ?? "",
  role: experience?.role ?? "",
  location: experience?.location ?? "",
  from: experience?.from ?? "",
  to: experience && experience.to !== PRESENT ? experience.to : "",
  current: experience?.to === PRESENT,
  description: experience?.description ?? "",
});

const TEXT_FIELDS: {
  name: "company" | "role" | "location";
  label: string;
  placeholder: string;
}[] = [
  { name: "company", label: "Company", placeholder: "Acme Inc." },
  { name: "role", label: "Role", placeholder: "Frontend Developer" },
  { name: "location", label: "Location", placeholder: "Bengaluru, India" },
];

type ExperienceFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: IUser;
  // Index into user.experiences to edit, or null to add a new one.
  editIndex: number | null;
};

export function ExperienceForm({ open, onOpenChange, user, editIndex }: ExperienceFormProps) {
  const isEditing = editIndex !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Wide enough for side-by-side fields; scrolls only if the viewport is too short. */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit experience" : "Add experience"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this role and save your changes." : "Add a role to your work history."}
          </DialogDescription>
        </DialogHeader>
        {/* The popup unmounts when closed, so the form starts fresh on every open. */}
        <ExperienceFormBody
          key={editIndex ?? "new"}
          user={user}
          editIndex={editIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ExperienceFormBody({
  user,
  editIndex,
  onSaved,
}: {
  user: IUser;
  editIndex: number | null;
  onSaved: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const experiences = user.experiences ?? [];
  const isEditing = editIndex !== null;

  const form = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: toFormValues(isEditing ? experiences[editIndex] : undefined),
  });

  const isSubmitting = form.formState.isSubmitting;
  const isCurrent = useWatch({ control: form.control, name: "current" });
  const fromValue = useWatch({ control: form.control, name: "from" });

  const onSubmit: SubmitHandler<ExperienceFormValues> = async (values) => {
    const experience: IExperience = {
      company: values.company.trim(),
      role: values.role.trim(),
      location: values.location.trim(),
      from: values.from,
      to: values.current ? PRESENT : values.to,
      description: values.description.trim(),
    };

    const next = isEditing
      ? experiences.map((item, index) => (index === editIndex ? experience : item))
      : [...experiences, experience];

    const result = await updateUserExperiences({
      userId: user.id,
      experiences: sortExperiences(next),
    });

    if (!result.success) {
      toast.error(result.error ?? "Could not save this experience. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success(isEditing ? "Experience updated." : "Experience added.");
    onSaved();
  };

  const renderTextField = ({ name, label, placeholder }: (typeof TEXT_FIELDS)[number]) => (
    <Controller
      key={name}
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`experience-${name}`}>{label}</FieldLabel>
          <Input
            {...field}
            id={`experience-${name}`}
            placeholder={placeholder}
            aria-invalid={fieldState.invalid}
            disabled={isSubmitting}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );

  return (
    <>
      <form id="experience-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {TEXT_FIELDS.filter(({ name }) => name !== "location").map(renderTextField)}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {TEXT_FIELDS.filter(({ name }) => name === "location").map(renderTextField)}
            <Controller
              name="from"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="experience-from">From</FieldLabel>
                  <MonthPicker
                    id="experience-from"
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      // Re-check "To" when "From" moves past it.
                      if (form.getValues("to")) void form.trigger("to");
                    }}
                    onBlur={field.onBlur}
                    invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            {isCurrent ? (
              <Field>
                <FieldLabel htmlFor="experience-to">To</FieldLabel>
                <Input id="experience-to" value={PRESENT} disabled readOnly />
              </Field>
            ) : (
              <Controller
                name="to"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="experience-to">To</FieldLabel>
                    <MonthPicker
                      id="experience-to"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      minMonth={fromValue}
                      invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}
          </div>

          <Controller
            name="current"
            control={form.control}
            render={({ field }) => (
              <Field orientation="horizontal">
                <input
                  id="experience-current"
                  type="checkbox"
                  name={field.name}
                  ref={field.ref}
                  checked={field.value}
                  onBlur={field.onBlur}
                  onChange={(event) => {
                    field.onChange(event.target.checked);
                    form.clearErrors("to");
                  }}
                  disabled={isSubmitting}
                  className="size-4 shrink-0 accent-primary"
                />
                <FieldLabel htmlFor="experience-current" className="font-normal">
                  I currently work here
                </FieldLabel>
              </Field>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="experience-description">Description</FieldLabel>
                <Textarea
                  {...field}
                  id="experience-description"
                  placeholder="What you worked on and achieved"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  rows={3}
                  className="min-h-20 resize-y"
                />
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
          form="experience-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}
