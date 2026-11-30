"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";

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
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Let us know how we can help
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white bg-white p-6 shadow-[0_18px_60px_rgba(27,39,71,0.09)] sm:p-9"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Your name
            <input
              autoComplete="name"
              className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              name="name"
              placeholder="Name"
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Your email
            <input
              autoComplete="email"
              className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              name="email"
              placeholder="Email"
              required
              type="email"
            />
          </label>
        </div>

        <label className="mt-5 grid gap-2 text-sm font-medium text-slate-700">
          Message
          <textarea
            className="min-h-36 resize-y rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
            name="message"
            placeholder="How can we help?"
            required
            rows={5}
          />
        </label>

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button
            className="h-11 min-w-36 rounded-full bg-primary px-6 text-white hover:bg-primary/90"
            type="submit"
          >
            Contact us
          </Button>
          <p className="text-center text-xs leading-5 text-slate-500">
            Submitting opens your email app to send the message to our team.
          </p>
        </div>
      </form>
    </section>
  );
}
