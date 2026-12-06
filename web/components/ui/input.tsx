import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Shared text field styles. `pill` matches the public website's rounded
 * inputs (contact form); `default` is the compact field for the admin
 * dashboard. Colours come only from semantic tokens.
 */
export const fieldVariants = cva(
  "w-full border border-border bg-background text-sm text-foreground outline-none transition placeholder:text-foreground/45 focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/15",
  {
    variants: {
      shape: {
        default: "h-9 rounded-lg px-3",
        pill: "h-11 rounded-full px-4",
      },
    },
    defaultVariants: { shape: "default" },
  }
);

export function Input({
  className,
  shape,
  type = "text",
  ...props
}: React.ComponentProps<"input"> & VariantProps<typeof fieldVariants>) {
  return <input type={type} data-slot="input" className={cn(fieldVariants({ shape }), className)} {...props} />;
}

const textareaShapes = {
  default: "min-h-24 rounded-lg p-3",
  pill: "min-h-36 rounded-2xl p-4",
} as const;

export function Textarea({
  className,
  shape = "default",
  ...props
}: React.ComponentProps<"textarea"> & { shape?: keyof typeof textareaShapes }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldVariants(), "h-auto resize-y", textareaShapes[shape], className)}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("grid gap-2 text-sm font-medium text-foreground/80", className)}
      {...props}
    />
  );
}
