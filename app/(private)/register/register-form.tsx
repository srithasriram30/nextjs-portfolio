"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import { registerUser } from "@/server-actions/users";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .pipe(z.email("Enter a valid email address.")),
  phone: z.string().trim().min(1, "Phone is required."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters."),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const FIELDS: {
  name: keyof RegisterFormValues;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
}[] = [
  { name: "name", label: "Name", type: "text", placeholder: "Jane Doe", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", placeholder: "jane@example.com", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+1 555 123 4567", autoComplete: "tel" },
  { name: "password", label: "Password", type: "password", placeholder: "At least 8 characters", autoComplete: "new-password" },
];

export function RegisterForm() {
  const router = useRouter();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit: SubmitHandler<RegisterFormValues> = async (values) => {
    try {
      const result = await registerUser(values);

      if (!result.success) {
        toast.error(result.error ?? "Registration failed. Please try again.");
        return;
      }

      toast.success("Account created successfully. Please log in.");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Registration failed. Please try again.",
      );
    }
  };

  return (
    <Card className="w-full [--card-spacing:--spacing(6)]">
      <CardContent>
        <form id="register-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            {FIELDS.map(({ name, label, type, placeholder, autoComplete }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`register-${name}`}>{label}</FieldLabel>
                    <Input
                      {...field}
                      id={`register-${name}`}
                      type={type}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            ))}
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button type="submit" form="register-form" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-current">
            Log in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
