import { useState } from "react";

import Examples from "@/components/home/examples";
import ModelViewer from "@/components/home/model-viewer";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { Marquee } from "@/components/ui/marquee";
import { siteUrl } from "@/lib/shared";

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  const description = "Plug n Play chat system for any Node.js server";
  return [
    { title: "ravex" },
    { name: "description", content: description },
    { property: "og:title", content: "ravex" },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: siteUrl },
    { name: "twitter:title", content: "ravex" },
    { name: "twitter:description", content: description },
  ];
}

export default function HomePage() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouse({ x, y });
  };

  const handleMouseLeave = () => setMouse({ x: 0, y: 0 });

  return (
    <>
      <AnimatedGridPattern
        opacity={0.5}
        className="mask-[radial-gradient(500px_circle_at_center,white,transparent)]"
      />
      <div onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="py-10 px-5">
        <div className="container mx-auto">
          <div className="text-center text-3xl">Chat system for any Node.js server</div>
          <div className="text-center mb-10 text-fd-foreground/80">
            <em>Type-safe, plug-and-play — presence, typing indicators, and reactions included</em>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-4">
            <div className="w-full h-full">
              <ModelViewer key="Hello" mouse={mouse} />
            </div>
            <Examples />
          </div>
        </div>
        <Marquee pauseOnHover className="[--duration:30s] my-16">
          {[
            "Type-Safe",
            "◆",
            "Built on SocketIO",
            "◆",
            "Minimal Setup",
            "◆",
            "Works on Any Framework",
            "◆",
            "Frontend Client Package",
            "◆",
            "Presence Tracking",
            "◆",
            "Typing Indicator",
            "◆",
            "Direct Messaging",
            "◆",
            "Message Reactions",
            "◆",
            "Rate Limiting",
            "◆",
            "Message Replies",
            "◆",
            "Group Chat",
            "◆",
          ].map((f, i) => (
            <div key={i} className="text-2xl not-odd:text-fd-foreground/50">
              {f}
            </div>
          ))}
        </Marquee>
      </div>
    </>
  );
}
