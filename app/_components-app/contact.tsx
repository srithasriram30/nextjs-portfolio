import { MailIcon, PhoneIcon } from "lucide-react";

import type { Portfolio } from "@/lib/portfolio";
import { ContactForm } from "./contact-form";
import { Section } from "./section";

export function Contact({ portfolio }: { portfolio: Portfolio }) {
  const { name, email, phone } = portfolio;
  const firstName = name.trim().split(/\s+/)[0] || name;

  return (
    <Section id="contact" title="Contact Us">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <p className="max-w-[40ch] text-lg leading-relaxed">
            Have a role, a project or a question? Send {firstName} a message and you&rsquo;ll get a reply by email.
          </p>
          {(email || phone) && (
            <dl className="flex flex-col gap-4 text-[0.9375rem]">
              {email && (
                <div className="flex flex-col gap-1">
                  <dt className="text-sm text-muted-foreground">Prefer to write directly?</dt>
                  <dd>
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-2 rounded-sm font-medium underline decoration-border underline-offset-4 hover:decoration-current"
                    >
                      <MailIcon className="size-4" aria-hidden />
                      {email}
                    </a>
                  </dd>
                </div>
              )}
              {phone && (
                <div className="flex flex-col gap-1">
                  <dt className="text-sm text-muted-foreground">Or call</dt>
                  <dd>
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-2 rounded-sm font-medium tabular-nums underline decoration-border underline-offset-4 hover:decoration-current"
                    >
                      <PhoneIcon className="size-4" aria-hidden />
                      {phone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
        <ContactForm ownerFirstName={firstName} />
      </div>
    </Section>
  );
}
