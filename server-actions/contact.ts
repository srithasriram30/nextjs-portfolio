"use server";

import { createClient } from "@supabase/supabase-js";

import { contactSchema, type ContactFields, type ContactFormState } from "@/lib/contact-schema";
import { PORTFOLIO_USER_ID } from "@/lib/portfolio";

// Hidden field that people never see or fill in; bots that fill every input do.
const HONEYPOT_FIELD = "website";

// Saves a visitor's message for the portfolio owner. The recipient is fixed on
// the server (PORTFOLIO_USER_ID), never taken from the form.
export async function submitContactQuery(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values: Partial<ContactFields> = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    query: String(formData.get("query") ?? ""),
  };

  // Pretend success so a bot gets no signal to retry differently.
  if (String(formData.get(HONEYPOT_FIELD) ?? "") !== "") {
    return { status: "sent" };
  }

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactFields, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactFields;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", fieldErrors, values };
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // No .select(): visitors can insert but shouldn't be able to read messages back.
  const { error } = await supabase
    .from("portfolio_contact_us_query")
    .insert({ ...parsed.data, user_id: PORTFOLIO_USER_ID });

  if (error) {
    console.error("submitContactQuery failed:", error.message);
    return {
      status: "error",
      message: "Your message wasn't sent because of a problem on our side. Try again, or use the email address instead.",
      values,
    };
  }

  return { status: "sent" };
}
