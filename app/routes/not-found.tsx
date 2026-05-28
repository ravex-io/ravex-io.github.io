import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Link } from "react-router";

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { Button } from "@/components/ui/button";
import { baseOptions } from "@/lib/layout.shared";

import type { Route } from "./+types/not-found";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Not Found" }, { name: "robots", content: "noindex" }];
}

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <AnimatedGridPattern
        opacity={0.5}
        className="mask-[radial-gradient(500px_circle_at_center,white,transparent)]"
      />
      <div className="min-h-[90dvh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-9xl">404</div>
          <div className="text-2xl">This page doesn't exist</div>

          <Button className="mt-8" asChild>
            <Link to="/docs">Explore Docs</Link>
          </Button>
        </div>
      </div>
    </HomeLayout>
  );
}
