"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserProjects } from "@/server-actions/users";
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

export type IProject = IUser["projects"][number];

const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  demo_link: optionalUrl("Demo link"),
  github_link: optionalUrl("GitHub link"),
  image: optionalUrl("Image URL"),
  tech_stack: z.array(z.string()).min(1, "Add at least one technology."),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

const toFormValues = (project?: IProject): ProjectFormValues => ({
  title: project?.title ?? "",
  description: project?.description ?? "",
  demo_link: project?.demo_link ?? "",
  github_link: project?.github_link ?? "",
  image: project?.image ?? "",
  tech_stack: project?.tech_stack ?? [],
});

const LINK_FIELDS: {
  name: "demo_link" | "github_link";
  label: string;
  placeholder: string;
}[] = [
  { name: "demo_link", label: "Demo link", placeholder: "https://my-app.vercel.app" },
  { name: "github_link", label: "GitHub link", placeholder: "https://github.com/me/my-app" },
];

type ProjectFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: IUser;
  // Index into user.projects to edit, or null to add a new one.
  editIndex: number | null;
};

export function ProjectForm({ open, onOpenChange, user, editIndex }: ProjectFormProps) {
  const isEditing = editIndex !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit project" : "Add project"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this project and save your changes." : "Add a project to your portfolio."}
          </DialogDescription>
        </DialogHeader>
        {/* The popup unmounts when closed, so the form starts fresh on every open. */}
        <ProjectFormBody
          key={editIndex ?? "new"}
          user={user}
          editIndex={editIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ProjectFormBody({
  user,
  editIndex,
  onSaved,
}: {
  user: IUser;
  editIndex: number | null;
  onSaved: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const projects = user.projects ?? [];
  const isEditing = editIndex !== null;

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: toFormValues(isEditing ? projects[editIndex] : undefined),
  });

  const isSubmitting = form.formState.isSubmitting;
  const imageValue = useWatch({ control: form.control, name: "image" });

  const onSubmit: SubmitHandler<ProjectFormValues> = async (values) => {
    const project: IProject = {
      title: values.title.trim(),
      description: values.description.trim(),
      demo_link: values.demo_link.trim(),
      github_link: values.github_link.trim(),
      image: values.image.trim(),
      tech_stack: values.tech_stack,
    };

    // New projects go to the top; edits keep their position.
    const next = isEditing
      ? projects.map((item, index) => (index === editIndex ? project : item))
      : [project, ...projects];

    const result = await updateUserProjects({ userId: user.id, projects: next });

    if (!result.success) {
      toast.error(result.error ?? "Could not save this project. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success(isEditing ? "Project updated." : "Project added.");
    onSaved();
  };

  return (
    <>
      <form id="project-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-title">Title</FieldLabel>
                <Input
                  {...field}
                  id="project-title"
                  placeholder="Portfolio Builder"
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
                <FieldLabel htmlFor="project-description">Description</FieldLabel>
                <Textarea
                  {...field}
                  id="project-description"
                  placeholder="What the project does and your part in it"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  rows={3}
                  className="min-h-20 resize-y"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {LINK_FIELDS.map(({ name, label, placeholder }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`project-${name}`}>
                      {label} <span className="font-normal text-muted-foreground">(optional)</span>
                    </FieldLabel>
                    <Input
                      {...field}
                      id={`project-${name}`}
                      type="url"
                      inputMode="url"
                      placeholder={placeholder}
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            ))}
          </div>

          <Controller
            name="image"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-image">
                  Image URL <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <div className="flex items-start gap-3">
                  <ImagePreview src={imageValue.trim()} alt="Project image preview" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Input
                      {...field}
                      id="project-image"
                      type="url"
                      inputMode="url"
                      placeholder="https://example.com/screenshot.png"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>Paste a link to a screenshot of the project.</FieldDescription>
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
                <FieldLabel htmlFor="project-tech">Tech stack</FieldLabel>
                <TagInput
                  id="project-tech"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  placeholder="React, Next.js, Supabase"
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
          form="project-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}
