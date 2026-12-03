"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, Loader2 } from "lucide-react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { updateUserIntro } from "@/server-actions/users";
import { useUserStore } from "@/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeader } from "./section-header";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const introSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required."),
    caption: z.string().trim().min(1, "Caption is required."),
    about: z.string().trim().min(1, "About is required."),
    // URL of the image already saved on the profile ("" when there is none).
    hero_image: z.string(),
    // A newly picked file, uploaded on save.
    hero_image_file: z
      .custom<File | null>((value) => value === null || value instanceof File)
      .refine((file) => !file || file.type.startsWith("image/"), "Choose an image file.")
      .refine((file) => !file || file.size <= MAX_IMAGE_BYTES, "Image must be 5 MB or smaller."),
  })
  .refine((values) => values.hero_image || values.hero_image_file, {
    message: "Hero image is required.",
    path: ["hero_image_file"],
  });

type IntroFormValues = z.infer<typeof introSchema>;

const TEXT_FIELDS: {
  name: "title" | "caption" | "about";
  label: string;
  placeholder: string;
  multiline?: boolean;
}[] = [
  { name: "title", label: "Title", placeholder: "Jane Doe" },
  { name: "caption", label: "Caption", placeholder: "Full Stack Developer" },
  { name: "about", label: "About", placeholder: "A few lines about yourself", multiline: true },
];

const toFormValues = (user: IUser): IntroFormValues => ({
  title: user.intro?.title ?? "",
  caption: user.intro?.caption ?? "",
  about: user.intro?.about ?? "",
  hero_image: user.intro?.hero_image ?? "",
  hero_image_file: null,
});

export function IntroForm() {
  const user = useUserStore((state) => state.user);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Intro"
        description="The first thing visitors see: your name, a one-line caption, a short bio and a hero image."
      />
      <Card className="[--card-spacing:--spacing(6)]">
        {user ? <IntroFormBody user={user} /> : <IntroFormSkeleton />}
      </Card>
    </div>
  );
}

function IntroFormBody({ user }: { user: IUser }) {
  const setUser = useUserStore((state) => state.setUser);
  // Bumped after a save to remount the file input and clear its selection.
  const [fileInputKey, setFileInputKey] = useState(0);

  const form = useForm<IntroFormValues>({
    resolver: zodResolver(introSchema),
    defaultValues: toFormValues(user),
  });

  const isSubmitting = form.formState.isSubmitting;
  const savedImage = useWatch({ control: form.control, name: "hero_image" });
  const pickedFile = useWatch({ control: form.control, name: "hero_image_file" });

  const localPreview = useMemo(
    () => (pickedFile ? URL.createObjectURL(pickedFile) : null),
    [pickedFile],
  );

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const previewSrc = localPreview ?? savedImage;

  const onSubmit: SubmitHandler<IntroFormValues> = async (values) => {
    const result = await updateUserIntro({
      userId: user.id,
      intro: {
        title: values.title.trim(),
        caption: values.caption.trim(),
        about: values.about.trim(),
      },
      currentHeroImage: values.hero_image,
      heroImageFile: values.hero_image_file,
    });

    if (!result.success) {
      toast.error(result.error ?? "Could not save your intro. Please try again.");
      return;
    }

    const updatedUser = result.data as IUser;
    setUser(updatedUser);
    form.reset(toFormValues(updatedUser));
    setFileInputKey((key) => key + 1);
    toast.success("Intro saved.");
  };

  return (
    <>
      <CardContent>
        <form id="intro-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-6 md:grid-cols-2">
            <FieldGroup>
              {TEXT_FIELDS.map(({ name, label, placeholder, multiline }) => (
                <Controller
                  key={name}
                  name={name}
                  control={form.control}
                  render={({ field, fieldState }) => {
                    const Control = multiline ? Textarea : Input;
                    return (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`intro-${name}`}>{label}</FieldLabel>
                        <Control
                          {...field}
                          id={`intro-${name}`}
                          placeholder={placeholder}
                          aria-invalid={fieldState.invalid}
                          disabled={isSubmitting}
                          className={multiline ? "min-h-24" : undefined}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    );
                  }}
                />
              ))}
            </FieldGroup>

            <Controller
              name="hero_image_file"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="intro-hero-image">Hero image</FieldLabel>
                  <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {previewSrc ? (
                      // Supabase Storage URLs and blob: previews aren't configured for next/image.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewSrc} alt="Hero image preview" className="size-full object-cover" />
                    ) : (
                      <ImageIcon className="size-10 text-muted-foreground" aria-hidden />
                    )}
                  </div>
                  <Input
                    key={fileInputKey}
                    id="intro-hero-image"
                    name={field.name}
                    ref={field.ref}
                    type="file"
                    accept="image/*"
                    aria-invalid={fieldState.invalid}
                    disabled={isSubmitting}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.files?.[0] ?? null)}
                  />
                  <FieldDescription>Images only, max 5 MB. Uploaded when you click Save.</FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </form>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          type="submit"
          form="intro-form"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Saving…" : "Save intro"}
        </Button>
      </CardFooter>
    </>
  );
}

function IntroFormSkeleton() {
  return (
    <CardContent aria-busy className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-9 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
      <div className="aspect-video animate-pulse rounded-lg bg-muted" />
    </CardContent>
  );
}
