import type { PublishStatus } from "@itqaan/shared";

import { cn } from "@/lib/utils";

const STYLES: Record<PublishStatus, { label: string; className: string }> = {
  PUBLISHED: { label: "Published", className: "bg-success/12 text-success" },
  DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground" },
  ARCHIVED: { label: "Archived", className: "bg-foreground/8 text-foreground/60" },
};

export default function StatusBadge({ status, className }: { status: PublishStatus; className?: string }) {
  const s = STYLES[status];
  return <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", s.className, className)}>{s.label}</span>;
}
