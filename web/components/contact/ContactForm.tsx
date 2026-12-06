"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export default function ContactForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const message = String(formData.get("message") ?? "");
    const subject = encodeURIComponent(`Website enquiry from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );

    window.location.href = `mailto:info@itqaanict.com?subject=${subject}&body=${body}`;
  }

  return (
    <section
      id="contact-form"
      className="mx-auto mt-16 max-w-2xl scroll-mt-28 sm:mt-20"
    >
      <div className="mb-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Contact
        </p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Let us know how we can help
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-card bg-card p-6 shadow-[0_18px_60px_color-mix(in_oklab,var(--ink)_9%,transparent)] sm:p-9"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Label>
            Your name
            <Input shape="pill" autoComplete="name" name="name" placeholder="Name" required />
          </Label>
          <Label>
            Your email
            <Input
              shape="pill"
              autoComplete="email"
              name="email"
              placeholder="Email"
              required
              type="email"
            />
          </Label>
        </div>

        <Label className="mt-5">
          Message
          <Textarea
            shape="pill"
            name="message"
            placeholder="How can we help?"
            required
            rows={5}
          />
        </Label>

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button
            className="h-11 min-w-36 rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
            type="submit"
          >
            Contact us
          </Button>
          <p className="text-center text-xs leading-5 text-foreground/60">
            Submitting opens your email app to send the message to our team.
          </p>
        </div>
      </form>
    </section>
  );
}
