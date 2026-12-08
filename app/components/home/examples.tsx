import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Tabs, Tab } from "fumadocs-ui/components/tabs";

import { gitConfig } from "@/lib/shared";

import { Button } from "../ui/button";

const INSTALL_COMMANDS = {
  pnpm: "pnpm add",
  npm: "npm install",
  yarn: "yarn add",
};

const SERVER_EXAMPLES = {
  express: `
  import express from 'express'
  import { createServer } from 'http'
  import { ChatEngine } from '@ravex/server'

  const app = express()
  const httpServer = createServer(app)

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

  const engine = new ChatEngine(httpServer, { authenticate })

  httpServer.listen(3000, () => {
    console.log('Koa + Ravex running on port 3000')
  })`,
  http: `
  import { createServer } from 'http'
  import { ChatEngine } from '@ravex/server'

  const httpServer = createServer()

  // 2. Initialize the ChatEngine
  const engine = new ChatEngine(httpServer, { authenticate })

  // 3. Listen on a port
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
  const engine = new ChatEngine(server as Server, { authenticate })`,
  Fastify: `
  import Fastify from 'fastify'
  import { ChatEngine } from '@ravex/server'

  const fastify = Fastify()

  // Fastify exposes its underlying Node.js HTTP server natively
  const engine = new ChatEngine(fastify.server, { authenticate })

  fastify.listen({ port: 3000 }, () => {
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

    const engine = new ChatEngine(httpServer, { authenticate })

    await app.listen(3000)
    console.log('NestJS + Ravex running on port 3000')
  }
  bootstrap()`,
};

const Examples = () => {
  return (
    <div>
      <div className="text-xl">01. Install the package</div>
      <Tabs items={Object.keys(INSTALL_COMMANDS)} className="mt-1 mb-8">
        {Object.values(INSTALL_COMMANDS).map((c, i) => (
          <Tab key={i}>
            <DynamicCodeBlock lang="bash" code={`${c} @ravex/server`} />
          </Tab>
        ))}
      </Tabs>
      <div className="text-xl">02. Use it with any server</div>
      <Tabs items={Object.keys(SERVER_EXAMPLES)} className="mt-1">
        {Object.values(SERVER_EXAMPLES).map((c, i) => (
          <Tab key={i}>
            <DynamicCodeBlock lang="ts" code={c} />
          </Tab>
        ))}
      </Tabs>

      <div className="flex items-center gap-4 mt-8">
        <Button asChild>
          <a href="/docs">Explore Docs</a>
        </Button>
        <Button variant="outline" asChild>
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
  );
};

export default Examples;
