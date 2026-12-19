"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { setupPrompt } from "@/lib/setup-prompt";

const RESET_MS = 2000;

const LABELS = {
  idle: "Copy prompt",
  copied: "Copied",
  failed: "Copy failed",
} as const;

/** A card that copies the setup prompt for AI coding agents and lets people read it first. */
export function SetupPrompt({ className }: { className?: string }) {
  const [status, setStatus] = useState<keyof typeof LABELS>("idle");
  const details = useRef<HTMLDetailsElement>(null);
  const text = useRef<HTMLPreElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (status !== "copied") return;
    const timer = setTimeout(() => setStatus("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(setupPrompt);
      setStatus("copied");
    } catch {
      // The browser blocked clipboard access: show the prompt, selected, so it can be copied by hand.
      setStatus("failed");
      if (details.current) details.current.open = true;
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "not-prose overflow-hidden rounded-xl border bg-fd-card text-fd-card-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        <div className="min-w-0 flex-1 basis-64">
          <p id={titleId} className="font-medium">
            Set up Ravex with your coding agent
          </p>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            Open your app in Claude Code, Cursor, Codex or a similar tool and paste this prompt.
          </p>
        </div>
        <Button
          onClick={copy}
          size="lg"
          className="focus-visible:ring-offset-2 focus-visible:ring-offset-fd-card focus-visible:ring-fd-muted-foreground"
        >
          {status === "copied" ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Copy aria-hidden className="size-4" />
          )}
          {LABELS[status]}
        </Button>
        <span role="status" className="sr-only">
          {status === "copied" && "Prompt copied to clipboard"}
          {status === "failed" && "Copying failed. The prompt is selected below; copy it yourself."}
        </span>
      </div>
      <details ref={details} className="border-t">
        <summary className="cursor-pointer px-4 py-2.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fd-muted-foreground">
          Read the prompt
        </summary>
        <pre
          ref={text}
          // Scrollable, so it must be reachable by keyboard.
          tabIndex={0}
          aria-label="Setup prompt"
          className="max-h-96 overflow-y-auto whitespace-pre-wrap border-t bg-fd-background px-4 py-3 font-mono text-[0.8125rem] leading-relaxed wrap-break-word focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fd-muted-foreground"
        >
          {setupPrompt}
        </pre>
      </details>
    </section>
  );
}
