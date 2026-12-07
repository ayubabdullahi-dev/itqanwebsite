import { cn } from "@/lib/utils";

const WIDTH = {
  sm: "max-w-4xl",
  md: "max-w-5xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  full: "max-w-none",
} as const;

/** Dashboard page width: left-aligned so wide screens don't leave empty space beside the sidebar. */
export function adminPageClass(size: keyof typeof WIDTH = "full") {
  return cn("w-full min-w-0", WIDTH[size]);
}

export function AdminPage({ size = "full", className, children }: { size?: keyof typeof WIDTH; className?: string; children: React.ReactNode }) {
  return <div className={cn(adminPageClass(size), className)}>{children}</div>;
}