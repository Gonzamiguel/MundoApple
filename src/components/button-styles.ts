import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
  {
    variants: {
      variant: {
        primary: "bg-ink text-white hover:bg-black",
        secondary: "border border-line bg-white text-ink hover:bg-mist",
        ghost: "text-ink hover:bg-mist",
        inverse: "bg-white text-ink hover:bg-mist",
      },
      size: {
        sm: "min-h-9 px-3 text-xs",
        md: "min-h-11",
        lg: "min-h-12 px-6",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function buttonClass(variant: VariantProps<typeof buttonVariants>["variant"] = "primary", className?: string) {
  return cn(buttonVariants({ variant, size: "md" }), className);
}
