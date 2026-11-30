import type { Metadata } from "next";
import ResourcePage from "../../components/ResourcePage";

export const metadata: Metadata = {
  title: "Blogs | Itqaan",
  description: "Akhriso qoraallada iyo wararkii ugu dambeeyay ee Itqaan.",
};

export default function BlogPage() {
  return (
    <ResourcePage
      title="Blogs"
      description="Fikrado, xog, iyo qoraallo wax ku ool ah ayaa halkan kula wadaagi doonnaa."
    />
  );
}
