import { HomeLayout } from "fumadocs-ui/layouts/home";
import { type ComponentProps } from "react";

import { ClosingCall, Footer } from "@/components/home/footer";
import { Hero } from "@/components/home/hero";
import { LiveDemo } from "@/components/home/live-demo";
import {
  Auth,
  ClientApi,
  HowItFits,
  Limits,
  Persistence,
  Questions,
} from "@/components/home/sections";
import { Setup } from "@/components/home/setup";
import { baseOptions } from "@/lib/layout.shared";
import { siteUrl } from "@/lib/shared";

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  const description =
    "Plug-and-play chat for any Node.js server: rooms, presence, typing, reactions and read receipts, using the login you already have.";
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

/** The default container is a <main>, which would put the navbar and footer inside it. */
function Container({ children }: ComponentProps<"main">) {
  return (
    <div id="nd-home-layout" className="flex flex-1 flex-col [--fd-layout-width:1400px]">
      {children}
    </div>
  );
}

export default function HomePage() {
  return (
    <HomeLayout
      {...baseOptions()}
      links={[
        { text: "Docs", url: "/docs" },
        { text: "Server", url: "/docs/server" },
        { text: "Client", url: "/docs/client" },
      ]}
      slots={{ container: Container }}
    >
      <main>
        <Hero />
        <LiveDemo />
        <Setup />
        <ClientApi />
        <Auth />
        <HowItFits />
        <Persistence />
        <Limits />
        <Questions />
        <ClosingCall />
      </main>
      <Footer />
    </HomeLayout>
  );
}
