import type { Metadata } from "next";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import FaqExplorer from "@/components/faqs/FaqExplorer";
import HelpContact from "@/components/help/HelpContact";
import { FAQ_COUNT, FAQ_GROUPS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "FAQs | Itqaan",
  description:
    "Answers to common questions about ITQAAN's services, projects, pricing, support and security.",
};

export default function FaqsPage() {
  // Structured data so search engines can show answers directly in results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((g) =>
      g.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      }))
    ),
  };

  return (
    <main className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="relative isolate px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20">
        <SkyBackdrop />
        <div className="text-center">
          <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0e1b3d] shadow-sm ring-1 ring-[#0e1b3d]/10">
            FAQs
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.04em] text-[#0e1b3d] sm:text-6xl">
            Frequently asked questions
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#0e1b3d]/70 sm:text-lg">
            {FAQ_COUNT} quick answers about our services, projects, pricing and
            support.
          </p>
        </div>

        <div className="mt-9">
          <FaqExplorer groups={FAQ_GROUPS} />
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 pb-24 sm:px-0">
        <HelpContact compact />
      </div>
    </main>
  );
}
