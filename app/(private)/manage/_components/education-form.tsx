"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserEducations } from "@/server-actions/users";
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
import { PRESENT } from "./experience-form";
import { YearPicker } from "./year-picker";

export type IEducation = IUser["educations"][number];

const YEAR_PATTERN = /^\d{4}$/;

const educationSchema = z
  .object({
    institution: z.string().trim().min(1, "Institution is required."),
    degree: z.string().trim().min(1, "Degree is required."),
    location: z.string().trim().min(1, "Location is required."),
    from: z.string().regex(YEAR_PATTERN, "Start year is required."),
    to: z.string(),
    current: z.boolean(),
    description: z.string().trim(),
  })
  .superRefine((values, ctx) => {
    if (values.current) return;
    if (!YEAR_PATTERN.test(values.to)) {
      ctx.addIssue({ code: "custom", path: ["to"], message: "End year is required." });
    } else if (YEAR_PATTERN.test(values.from) && values.to < values.from) {
      ctx.addIssue({ code: "custom", path: ["to"], message: "End year can't be before the start year." });
    }
  });

type EducationFormValues = z.infer<typeof educationSchema>;

// Newest first by start year; ties put the ongoing / later-ending one first.
export const sortEducations = (educations: IEducation[]) =>
  [...educations].sort((a, b) => {
    if (a.from !== b.from) return b.from.localeCompare(a.from);
    const endA = a.to === PRESENT ? "9999" : a.to;
    const endB = b.to === PRESENT ? "9999" : b.to;
    return endB.localeCompare(endA);
  });

const toFormValues = (education?: IEducation): EducationFormValues => ({
  institution: education?.institution ?? "",
  degree: education?.degree ?? "",
  location: education?.location ?? "",
  from: education?.from ?? "",
  to: education && education.to !== PRESENT ? education.to : "",
  current: education?.to === PRESENT,
  description: education?.description ?? "",
});

const TEXT_FIELDS: {
  name: "institution" | "degree" | "location";
  label: string;
  placeholder: string;
}[] = [
  { name: "institution", label: "Institution", placeholder: "Anna University" },
  { name: "degree", label: "Degree", placeholder: "B.E. Computer Science" },
  { name: "location", label: "Location", placeholder: "Chennai, India" },
];

type EducationFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: IUser;
  // Index into user.educations to edit, or null to add a new one.
  editIndex: number | null;
};

export function EducationForm({ open, onOpenChange, user, editIndex }: EducationFormProps) {
  const isEditing = editIndex !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Wide enough for side-by-side fields; scrolls only if the viewport is too short. */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit education" : "Add education"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this entry and save your changes." : "Add a degree or course of study."}
          </DialogDescription>
        </DialogHeader>
        {/* The popup unmounts when closed, so the form starts fresh on every open. */}
        <EducationFormBody
          key={editIndex ?? "new"}
          user={user}
          editIndex={editIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function EducationFormBody({
  user,
  editIndex,
  onSaved,
}: {
  user: IUser;
  editIndex: number | null;
  onSaved: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const educations = user.educations ?? [];
  const isEditing = editIndex !== null;

  const form = useForm<EducationFormValues>({
    resolver: zodResolver(educationSchema),
    defaultValues: toFormValues(isEditing ? educations[editIndex] : undefined),
  });

  const isSubmitting = form.formState.isSubmitting;
  const isCurrent = useWatch({ control: form.control, name: "current" });
  const fromValue = useWatch({ control: form.control, name: "from" });

  const onSubmit: SubmitHandler<EducationFormValues> = async (values) => {
    const education: IEducation = {
      institution: values.institution.trim(),
      degree: values.degree.trim(),
      location: values.location.trim(),
      from: values.from,
      to: values.current ? PRESENT : values.to,
      description: values.description.trim(),
    };

    const next = isEditing
      ? educations.map((item, index) => (index === editIndex ? education : item))
      : [...educations, education];

    const result = await updateUserEducations({
      userId: user.id,
      educations: sortEducations(next),
    });

    if (!result.success) {
      toast.error(result.error ?? "Could not save this education. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success(isEditing ? "Education updated." : "Education added.");
    onSaved();
  };

  const renderTextField = ({ name, label, placeholder }: (typeof TEXT_FIELDS)[number]) => (
    <Controller
      key={name}
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`education-${name}`}>{label}</FieldLabel>
          <Input
            {...field}
            id={`education-${name}`}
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
      <form id="education-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
                  <FieldLabel htmlFor="education-from">From</FieldLabel>
                  <YearPicker
                    id="education-from"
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
                <FieldLabel htmlFor="education-to">To</FieldLabel>
                <Input id="education-to" value={PRESENT} disabled readOnly />
              </Field>
            ) : (
              <Controller
                name="to"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="education-to">To</FieldLabel>
                    <YearPicker
                      id="education-to"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      minYear={fromValue}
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
                  id="education-current"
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
                <FieldLabel htmlFor="education-current" className="font-normal">
                  I currently study here
                </FieldLabel>
              </Field>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="education-description">
                  Description <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  {...field}
                  id="education-description"
                  placeholder="Grades, focus areas, achievements"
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
          form="education-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}
