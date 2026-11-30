import ContactForm from "@/components/contact/ContactForm";
import ContactIntro from "@/components/contact/ContactIntro";
import ContactMap from "@/components/contact/ContactMap";
import ContactMethods from "@/components/contact/ContactMethods";
import StartToday from "@/components/contact/StartToday";

export default function ContactPage() {
  return (
    <main className="relative isolate overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] bg-[radial-gradient(ellipse_at_50%_20%,rgba(169,207,56,0.12),transparent_48%),radial-gradient(ellipse_at_50%_70%,rgba(66,90,168,0.09),transparent_55%)]"
      />
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20 lg:px-10">
        <ContactIntro />
        <ContactMethods />
        <ContactForm />
        <ContactMap />
      </div>
      <StartToday />
    </main>
  );
}
