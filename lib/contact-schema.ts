import * as z from "zod";

// Shared by the contact form (inline errors) and the server action (the real check).
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Keep your name under 100 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email so the reply can reach you.")
    .max(254, "That email address is too long.")
    .pipe(z.email("Enter a valid email address, like name@example.com.")),
  query: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(2000, "Keep your message under 2,000 characters."),
});

export type ContactFields = z.infer<typeof contactSchema>;

export type ContactFormState =
  | { status: "idle" }
  | { status: "sent" }
  | {
      status: "error";
      message?: string;
      fieldErrors?: Partial<Record<keyof ContactFields, string>>;
      values: Partial<ContactFields>;
    };
