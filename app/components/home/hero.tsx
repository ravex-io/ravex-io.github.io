import { useReducedMotion } from "motion/react";
import { lazy, Suspense, useRef, type PointerEvent } from "react";
import { Link } from "react-router";

import { ErrorBoundary } from "@/components/error-boundary";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { Button } from "@/components/ui/button";
import { gitConfig } from "@/lib/shared";

// three.js is most of this page's JavaScript, so it loads after the text.
const ModelViewer = lazy(() => import("./model-viewer"));

export function Hero() {
  const pointer = useRef({ x: 0, y: 0 });
  const reduceMotion = useReducedMotion();

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  return (
    <section
      onPointerMove={onPointerMove}
      onPointerLeave={() => (pointer.current = { x: 0, y: 0 })}
      className="relative isolate overflow-hidden border-b"
    >
      <AnimatedGridPattern
        opacity={0.5}
        numSquares={reduceMotion ? 0 : 50}
        // Kept behind the raven: the squares make text on top of them hard to read.
        className="-z-10 mask-[radial-gradient(220px_circle_at_50%_70%,white,transparent)] lg:mask-[radial-gradient(500px_circle_at_70%_50%,white,transparent)]"
      />
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-x-8 px-4 py-10 lg:min-h-[min(38rem,calc(100dvh-9rem))] lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-medium tracking-tight text-balance sm:text-5xl xl:text-6xl">
            Add real-time chat to any Node.js server
          </h1>
          <p className="mt-6 max-w-[48ch] text-lg text-pretty text-fd-muted-foreground">
            Rooms, presence, typing, reactions and read receipts, attached to the server and login
            you already have.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link to="/docs/getting-started">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a
                href={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                GitHub
              </a>
            </Button>
          </div>
        </div>
        <div className="h-72 sm:h-96 lg:h-[30rem]">
          <ErrorBoundary>
            <Suspense>
              <ModelViewer pointer={pointer} />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>
    </section>
  );
}
