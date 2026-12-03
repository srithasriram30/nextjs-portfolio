"use client";

import { useActionState } from "react";
import { CheckIcon, Loader2 } from "lucide-react";

import type { ContactFormState } from "@/lib/contact-schema";
import { submitContactQuery } from "@/server-actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const INITIAL: ContactFormState = { status: "idle" };

export function ContactForm({ ownerFirstName }: { ownerFirstName: string }) {
  const [state, formAction, isPending] = useActionState(submitContactQuery, INITIAL);

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-6 sm:p-8">
        <span className="flex size-9 items-center justify-center rounded-full bg-marker text-marker-foreground">
          <CheckIcon className="size-5" aria-hidden />
        </span>
        <h3 className="text-xl font-semibold">Message sent</h3>
        <p className="max-w-[50ch] text-muted-foreground">
          {ownerFirstName} will reply to the email address you gave.
        </p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fieldErrors ?? {} : {};
  const values = state.status === "error" ? state.values : {};
  // Remount the fields after each failed submit so they show the values sent back.
  const formKey = state.status === "error" ? JSON.stringify(values) : "idle";

  return (
    <form key={formKey} action={formAction} noValidate className="flex flex-col gap-5 rounded-xl border bg-card p-6 sm:p-8">
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            defaultValue={values.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            disabled={isPending}
            className="h-10"
          />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            defaultValue={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            disabled={isPending}
            className="h-10"
          />
        </Field>
      </div>

      <Field id="contact-query" label="Message" error={errors.query}>
        <Textarea
          id="contact-query"
          name="query"
          rows={6}
          className="min-h-36"
          maxLength={2000}
          defaultValue={values.query}
          aria-invalid={Boolean(errors.query)}
          aria-describedby={errors.query ? "contact-query-error" : undefined}
          disabled={isPending}
        />
      </Field>

      {/* Honeypot: hidden from people and screen readers; see server-actions/contact.ts. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" size="lg" disabled={isPending} className="h-11 self-start px-5 text-[0.9375rem]">
        {isPending && <Loader2 className="animate-spin" />}
        {isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
