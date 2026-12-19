import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Tabs, Tab } from "fumadocs-ui/components/tabs";
import { type ReactNode } from "react";

import { SetupPrompt } from "../setup-prompt";
import { Section, SectionHeading } from "./section";

const SERVER_EXAMPLES = {
  express: `
  import express from 'express'
  import { createServer } from 'http'
  import { ChatEngine } from '@ravex/server'

  const app = express()
  const httpServer = createServer(app)

  // authenticate is your own login check: return the user, or null
  // https://ravex-io.github.io/docs/guides/authentication
  const engine = new ChatEngine(httpServer, { authenticate })

  httpServer.listen(3000, () => {
    console.log('Express + Ravex running on port 3000')
  })`,
  koa: `
  import Koa from 'koa'
  import { createServer } from 'http'
  import { ChatEngine } from '@ravex/server'

  const app = new Koa()
  const httpServer = createServer(app.callback())

  // authenticate is your own login check: return the user, or null
  // https://ravex-io.github.io/docs/guides/authentication
  const engine = new ChatEngine(httpServer, { authenticate })

  httpServer.listen(3000, () => {
    console.log('Koa + Ravex running on port 3000')
  })`,
  http: `
  import { createServer } from 'http'
  import { ChatEngine } from '@ravex/server'

  const httpServer = createServer()

  // authenticate is your own login check: return the user, or null
  // https://ravex-io.github.io/docs/guides/authentication
  const engine = new ChatEngine(httpServer, { authenticate })

  httpServer.listen(3000, () => {
    console.log('Chat server running on port 3000')
  })`,
  Hono: `
  import { serve } from '@hono/node-server'
  import { Hono } from 'hono'
  import { ChatEngine } from '@ravex/server'
  import type { Server } from 'http'

  const app = new Hono()

  const server = serve({
    fetch: app.fetch,
    port: 3000
  }, (info) => {
    console.log("Hono + Ravex running on port " + info.port)
  })

  // Pass the returned server instance to ChatEngine
  // authenticate is your own login check: return the user, or null
  // https://ravex-io.github.io/docs/guides/authentication
  const engine = new ChatEngine(server as Server, { authenticate })`,
  Fastify: `
  import Fastify from 'fastify'
  import { ChatEngine } from '@ravex/server'

  const fastify = Fastify()

  // Fastify exposes its underlying Node.js HTTP server natively
  // authenticate is your own login check: return the user, or null
  // https://ravex-io.github.io/docs/guides/authentication
  const engine = new ChatEngine(fastify.server, { authenticate })

  // Set the host: with the default, Fastify opens a second server Ravex isn't attached to
  fastify.listen({ port: 3000, host: '127.0.0.1' }, () => {
    console.log('Fastify + Ravex running on port 3000')
  })`,
  NestJS: `
  import { NestFactory } from '@nestjs/core'
  import { AppModule } from './app.module'
  import { ChatEngine } from '@ravex/server'

  async function bootstrap() {
    const app = await NestFactory.create(AppModule)

    // Extract the underlying HTTP server from the Nest application
    const httpServer = app.getHttpServer()

    // authenticate is your own login check: return the user, or null
    // https://ravex-io.github.io/docs/guides/authentication
    const engine = new ChatEngine(httpServer, { authenticate })

    await app.listen(3000)
    console.log('NestJS + Ravex running on port 3000')
  }
  bootstrap()`,
};

const CLIENT_EXAMPLE = `import { ChatClient } from '@ravex/client'

const client = new ChatClient({
  url: 'http://localhost:3000',
  auth: async () => ({ token: await getSessionToken() }),
})

client.onMessage((message) => {
  console.log(message.senderName, message.content)
})

const room = await client.createRoom({ type: 'group', name: 'General' })
await client.sendMessage({ roomId: room.id, content: 'Hello!' })`;

function Step({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-1 gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h3 className="text-xl font-medium">{title}</h3>
        <p className="mt-2 max-w-[42ch] text-fd-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

export function Setup() {
  return (
    <Section id="setup">
      <SectionHeading title="Three steps to the first message">
        Start with your coding agent or one command. Both work on the app you already have.
      </SectionHeading>
      {/* The numbers are in the titles, so the list markers would repeat them. */}
      <ol className="mt-12 list-none space-y-16">
        <Step
          title="01. Install the packages"
          description="The prompt has your agent do the whole setup. The command installs both packages and shows the change that connects them to your server."
        >
          <Tabs items={["Prompt", "Init command"]} className="my-0">
            {/* The tab already draws the frame, so the card fills it without its own. */}
            <Tab className="p-0">
              <SetupPrompt className="rounded-none border-0 bg-transparent" />
            </Tab>
            <Tab>
              <DynamicCodeBlock lang="bash" code="npx @ravex/init" />
            </Tab>
          </Tabs>
        </Step>
        <Step
          title="02. Use it with any server"
          description="Already done if you used the prompt or applied the command's change. Otherwise, hand ChatEngine the HTTP server your framework already runs on."
        >
          <Tabs items={Object.keys(SERVER_EXAMPLES)} className="my-0">
            {Object.values(SERVER_EXAMPLES).map((c, i) => (
              <Tab key={i}>
                <DynamicCodeBlock lang="ts" code={c} />
              </Tab>
            ))}
          </Tabs>
        </Step>
        <Step
          title="03. Connect your frontend"
          description="ChatClient runs in any framework, or none. Listen for messages, create a room and send."
        >
          <DynamicCodeBlock lang="ts" code={CLIENT_EXAMPLE} codeblock={{ className: "my-0" }} />
        </Step>
      </ol>
    </Section>
  );
}
