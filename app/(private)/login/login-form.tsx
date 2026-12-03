"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import type { IUser } from "@/interfaces";
import { loginUser } from "@/server-actions/users";
import { useUserStore } from "@/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const FIELDS: {
  name: keyof LoginFormValues;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
}[] = [
  { name: "email", label: "Email", type: "email", placeholder: "jane@example.com", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", placeholder: "Your password", autoComplete: "current-password" },
];

export function LoginForm() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit: SubmitHandler<LoginFormValues> = async (values) => {
    try {
      const result = await loginUser(values);

      if (!result.success) {
        toast.error(result.error ?? "Login failed. Please try again.");
        return;
      }

      setUser(result.data as IUser);
      toast.success("Logged in successfully.");
      router.push("/manage");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed. Please try again.");
    }
  };

  return (
    <Card className="w-full [--card-spacing:--spacing(6)]">
      <CardContent>
        <form id="login-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            {FIELDS.map(({ name, label, type, placeholder, autoComplete }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`login-${name}`}>{label}</FieldLabel>
                    <Input
                      {...field}
                      id={`login-${name}`}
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
        <Button type="submit" form="login-form" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-current">
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
