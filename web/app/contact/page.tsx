import type { Metadata } from "next";
import ContactPage from "@/components/contact/ContactPage";

export const metadata: Metadata = {
  title: "Contact | Itqaan",
  description: "Get in touch with the Itqaan team.",
};

export default function Page() {
  return <ContactPage />;
}
