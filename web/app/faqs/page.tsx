import type { Metadata } from "next";
import ResourcePage from "../../components/ResourcePage";

export const metadata: Metadata = {
  title: "FAQs | Itqaan",
  description: "Jawaabaha su'aalaha inta badan laga weydiiyo Itqaan.",
};

export default function FAQsPage() {
  return (
    <ResourcePage
      title="FAQs"
      description="Jawaabaha su'aalaha inta badan nala weydiiyo ayaad ka heli doontaa halkan."
    />
  );
}
