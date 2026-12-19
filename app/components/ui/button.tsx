import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/cn";

// Use Fumadocs design tokens instead of default shadcn classes
const buttonVariants = cva(
  "inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-md text-sm font-medium transition-colors duration-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background",
  {
    variants: {
      variant: {
        default: "bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/80",
        primary: "bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/80",
        outline: "border border-fd-border hover:bg-fd-accent hover:text-fd-accent-foreground",
        secondary:
          "bg-fd-secondary text-fd-secondary-foreground hover:bg-fd-accent hover:text-fd-accent-foreground",
        ghost: "hover:bg-fd-accent hover:text-fd-accent-foreground",
        destructive:
          "bg-fd-destructive/10 text-fd-destructive hover:bg-fd-destructive/15 dark:bg-fd-destructive/20 dark:hover:bg-fd-destructive/25",
        link: "text-fd-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-8 gap-2 px-3",
        sm: "h-7 gap-1.5 px-2.5 text-xs",
        lg: "h-9 gap-2 px-4",
        icon: "size-8",
        "icon-sm": "size-7",
        "icon-xs": "size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
