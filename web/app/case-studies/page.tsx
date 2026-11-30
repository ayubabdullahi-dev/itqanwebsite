import type { Metadata } from "next";
import ResourcePage from "../../components/ResourcePage";

export const metadata: Metadata = {
  title: "Case Studies | Itqaan",
  description: "Baro tusaalooyinka iyo waayo-aragnimada Itqaan.",
};

export default function CaseStudiesPage() {
  return (
    <ResourcePage
      title="Case Studies"
      description="Boggan waxaan ku soo bandhigi doonnaa tusaalooyin muujinaya habka aan uga shaqayno caqabadaha iyo fikradaha."
    />
  );
}
