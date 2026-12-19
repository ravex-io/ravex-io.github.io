import { type ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A landing page section, aligned with the navbar. */
export function Section({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("mx-auto w-full max-w-[1400px] scroll-mt-14 px-4 py-16 md:py-24", className)}
    >
      {children}
    </section>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 className="text-3xl font-medium tracking-tight text-balance md:text-4xl">{title}</h2>
      {children && (
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-fd-muted-foreground">{children}</p>
      )}
    </div>
  );
}
