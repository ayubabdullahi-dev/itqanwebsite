import type { Metadata } from "next";
import ResourcePage from "../../components/ResourcePage";

export const metadata: Metadata = {
  title: "Help Center | Itqaan",
  description: "Ka hel hagitaan iyo caawimo ku saabsan Itqaan.",
};

export default function HelpCenterPage() {
  return (
    <ResourcePage
      title="Help Center"
      description="Waxaan halkan kuugu diyaarin doonnaa tilmaamo iyo jawaabo kaa caawiya inaad hesho xogta aad u baahan tahay."
    />
  );
}
