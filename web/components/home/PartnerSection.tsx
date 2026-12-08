import Partner from "@/components/Partner";
import { getPartnerRows } from "@/lib/partners";

/** Homepage partner marquee — only renders when at least one published partner exists. */
export default async function PartnerSection() {
  const rows = await getPartnerRows();
  if (rows.length === 0) return null;
  return <Partner rows={rows} />;
}