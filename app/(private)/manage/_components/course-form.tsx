"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserCourses } from "@/server-actions/users";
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ImagePreview, optionalUrl, TagInput } from "./shared-fields";

export type ICourse = IUser["courses"][number];

const courseSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  purchase_link: optionalUrl("Purchase link"),
  image: optionalUrl("Image URL"),
  tech_stack: z.array(z.string()).min(1, "Add at least one technology."),
});

type CourseFormValues = z.infer<typeof courseSchema>;

const toFormValues = (course?: ICourse): CourseFormValues => ({
  title: course?.title ?? "",
  description: course?.description ?? "",
  purchase_link: course?.purchase_link ?? "",
  image: course?.image ?? "",
  tech_stack: course?.tech_stack ?? [],
});

type CourseFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: IUser;
  // Index into user.courses to edit, or null to add a new one.
  editIndex: number | null;
};

export function CourseForm({ open, onOpenChange, user, editIndex }: CourseFormProps) {
  const isEditing = editIndex !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit course" : "Add course"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this course and save your changes." : "Add a course to your portfolio."}
          </DialogDescription>
        </DialogHeader>
        {/* The popup unmounts when closed, so the form starts fresh on every open. */}
        <CourseFormBody
          key={editIndex ?? "new"}
          user={user}
          editIndex={editIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function CourseFormBody({
  user,
  editIndex,
  onSaved,
}: {
  user: IUser;
  editIndex: number | null;
  onSaved: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const courses = user.courses ?? [];
  const isEditing = editIndex !== null;

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: toFormValues(isEditing ? courses[editIndex] : undefined),
  });

  const isSubmitting = form.formState.isSubmitting;
  const imageValue = useWatch({ control: form.control, name: "image" });

  const onSubmit: SubmitHandler<CourseFormValues> = async (values) => {
    const course: ICourse = {
      title: values.title.trim(),
      description: values.description.trim(),
      purchase_link: values.purchase_link.trim(),
      image: values.image.trim(),
      tech_stack: values.tech_stack,
    };

    // New courses go to the top; edits keep their position.
    const next = isEditing
      ? courses.map((item, index) => (index === editIndex ? course : item))
      : [course, ...courses];

    const result = await updateUserCourses({ userId: user.id, courses: next });

    if (!result.success) {
      toast.error(result.error ?? "Could not save this course. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success(isEditing ? "Course updated." : "Course added.");
    onSaved();
  };

  return (
    <>
      <form id="course-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="course-title">Title</FieldLabel>
                <Input
                  {...field}
                  id="course-title"
                  placeholder="Next.js from Zero to Production"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="course-description">Description</FieldLabel>
                <Textarea
                  {...field}
                  id="course-description"
                  placeholder="What the course covers and who it's for"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  rows={3}
                  className="min-h-20 resize-y"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="purchase_link"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="course-purchase_link">
                  Purchase link <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Input
                  {...field}
                  id="course-purchase_link"
                  type="url"
                  inputMode="url"
                  placeholder="https://www.udemy.com/course/my-course"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="image"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="course-image">
                  Image URL <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <div className="flex items-start gap-3">
                  <ImagePreview src={imageValue.trim()} alt="Course image preview" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Input
                      {...field}
                      id="course-image"
                      type="url"
                      inputMode="url"
                      placeholder="https://example.com/course-cover.png"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>Paste a link to the course cover image.</FieldDescription>
                    )}
                  </div>
                </div>
              </Field>
            )}
          />

          <Controller
            name="tech_stack"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="course-tech">Tech stack</FieldLabel>
                <TagInput
                  id="course-tech"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  placeholder="React, Next.js, Tailwind CSS"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>Press Enter or comma to add a technology.</FieldDescription>
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </form>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>Cancel</DialogClose>
        <Button
          type="submit"
          form="course-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}
