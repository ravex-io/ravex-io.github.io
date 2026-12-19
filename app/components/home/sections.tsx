import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { ArrowDown, ArrowLeftRight, ArrowRight, ArrowUpDown } from "lucide-react";
import { type ReactNode } from "react";
import { Link } from "react-router";

import { cn } from "@/lib/cn";

import { Section, SectionHeading } from "./section";

const textLink =
  "rounded-sm font-medium text-fd-foreground underline decoration-raven underline-offset-4 hover:text-raven focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none";

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={textLink}>
      {children}
    </Link>
  );
}

const CLIENT_API = [
  {
    title: "Messages",
    href: "/docs/client/messaging",
    description:
      "Text, replies and attachments. Editing and deleting are off until you allow them on the server.",
    methods: [
      "sendMessage",
      "editMessage",
      "deleteMessage",
      "sendReaction",
      "markAsRead",
      "getHistory",
    ],
  },
  {
    title: "Rooms",
    href: "/docs/client/rooms",
    description: "Personal or group, open or private, with a member limit if you want one.",
    methods: ["createRoom", "joinRoom", "leaveRoom", "deleteRoom", "listRooms", "getRoomMembers"],
  },
  {
    title: "Presence and typing",
    href: "/docs/client/presence-typing",
    description: "Show who is online, away or busy, and who is writing.",
    methods: ["setStatus", "ping", "startTyping", "stopTyping"],
  },
  {
    title: "Live updates",
    href: "/docs/client/event-listeners",
    description: "Every listener returns a function that unsubscribes it.",
    methods: [
      "onMessage",
      "onMessageEdited",
      "onReaction",
      "onReadReceipt",
      "onTypingStart",
      "onUserStatus",
      "onKickedFromRoom",
    ],
  },
];

export function ClientApi() {
  return (
    <Section id="client-api">
      <SectionHeading title="A small client API, typed on both ends">
        Send a message and await the result. Subscribe to what others do. The payloads are typed, so
        your editor completes them.
      </SectionHeading>
      <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-fd-border md:grid-cols-5">
        {CLIENT_API.map(({ title, href, description, methods }, i) => (
          <li
            key={title}
            // Wide and narrow cells swap sides from one row to the next.
            className={
              i === 0 || i === 3
                ? "bg-fd-background p-6 md:col-span-3 md:p-8"
                : "bg-fd-card p-6 md:col-span-2 md:p-8"
            }
          >
            <h3 className="text-xl font-medium">
              <TextLink to={href}>{title}</TextLink>
            </h3>
            <p className="mt-2 max-w-[48ch] text-fd-muted-foreground">{description}</p>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
              {methods.map((method) => (
                <li key={method}>{method}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const AUTH_EXAMPLE = `const engine = new ChatEngine(httpServer, {
  authenticate: async (handshake) => {
    // Your own session lookup or JWT check
    const session = await verifySession(handshake.auth.token)
    if (!session) return null // the connection is rejected

    return { id: session.userId, username: session.username }
  },
})`;

export function Auth() {
  return (
    <Section
      id="authentication"
      className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-2"
    >
      <div>
        <SectionHeading title="Your login decides who connects">
          Ravex has no accounts of its own. You write one function that checks the session, token or
          cookie your app already issues.
        </SectionHeading>
        <ul className="mt-8 max-w-[60ch] list-disc space-y-3 pl-5 marker:text-raven">
          <li>Without that function, every connection is rejected.</li>
          <li>A user object sent by the browser is never trusted by default.</li>
          <li>Each reconnect is checked again.</li>
        </ul>
        <p className="mt-8">
          <TextLink to="/docs/guides/authentication">Read the authentication guide</TextLink>
        </p>
      </div>
      <DynamicCodeBlock
        lang="ts"
        code={AUTH_EXAMPLE}
        codeblock={{ title: "server.ts", className: "my-0 min-w-0" }}
      />
    </Section>
  );
}

function Connection({ label, twoWay }: { label: string; twoWay?: boolean }) {
  const Vertical = twoWay ? ArrowUpDown : ArrowDown;
  const Horizontal = twoWay ? ArrowLeftRight : ArrowRight;
  return (
    <div className="flex items-center justify-center gap-3 px-4 py-4 text-sm text-fd-muted-foreground md:flex-col md:gap-2 md:text-center">
      <Vertical aria-hidden className="size-5 text-raven md:hidden" />
      <Horizontal aria-hidden className="size-5 text-raven max-md:hidden" />
      {label}
    </div>
  );
}

function Place({
  title,
  code,
  main,
  children,
}: {
  title: string;
  code: string;
  /** Marks the place where Ravex does its work. */
  main?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("rounded-xl border p-6", main ? "border-raven/50 bg-raven/10" : "bg-fd-card")}
    >
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="mt-1 font-mono text-sm text-raven">{code}</p>
      <p className={cn("mt-4", main ? "text-fd-foreground/80" : "text-fd-muted-foreground")}>
        {children}
      </p>
    </div>
  );
}

export function HowItFits() {
  return (
    <Section id="how-it-fits">
      <SectionHeading title="It runs inside your server">
        Ravex is a library, not a hosted service. There is no account to open and no extra server to
        run next to a regular Node.js app.
      </SectionHeading>
      <div className="mt-12 grid grid-cols-1 items-stretch md:grid-cols-[1fr_auto_1.3fr_auto_1fr]">
        <Place title="Your frontend" code="ChatClient">
          Sends messages and receives updates over one Socket.IO connection.
        </Place>
        <Connection label="WebSocket" twoWay />
        <Place title="Your Node.js server" code="ChatEngine + authenticate" main>
          Checks each login, keeps the rooms, applies the limits and delivers messages. It shares
          the HTTP server with your routes.
        </Place>
        <Connection label="Optional" />
        <Place title="Your database" code="PersistenceAdapter">
          Keeps the messages when you connect one. Otherwise they are delivered and not stored.
        </Place>
      </div>
    </Section>
  );
}

const PERSISTENCE_EXAMPLE = `import { ChatEngine, type PersistenceAdapter } from '@ravex/server'

// db stands for your own database code
const persistence: PersistenceAdapter = {
  saveMessage: (message) => db.insertMessage(message),
  getMessage: (id) => db.findMessage(id),
  getMessages: (roomId, limit = 50, before) =>
    db.findMessages({ roomId, before, limit: Math.min(limit, 100) }),
  updateMessage: (id, updates) => db.updateMessage(id, updates),
  deleteMessage: (id) => db.deleteMessage(id),
}

const engine = new ChatEngine(httpServer, { authenticate, persistence })`;

const ADAPTER_FUNCTIONS = [
  { name: "saveMessage", when: "Runs after each message is delivered." },
  { name: "getMessage", when: "Finds a message to edit, delete or react to." },
  { name: "getMessages", when: "Loads a page of history for getHistory." },
  { name: "updateMessage", when: "Saves edits, reactions and read receipts." },
  { name: "deleteMessage", when: "Removes a message, or marks it as deleted." },
];

export function Persistence() {
  return (
    <Section id="persistence">
      <SectionHeading title="Keep messages in the database you use">
        Five functions connect Ravex to PostgreSQL, MongoDB, Redis or anything else you can query.
      </SectionHeading>
      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <DynamicCodeBlock
          lang="ts"
          code={PERSISTENCE_EXAMPLE}
          codeblock={{ title: "persistence.ts", className: "my-0 self-start" }}
        />
        <div>
          <dl className="space-y-4">
            {ADAPTER_FUNCTIONS.map(({ name, when }) => (
              <div key={name}>
                <dt className="font-mono text-sm text-raven">{name}</dt>
                <dd className="mt-0.5 text-fd-muted-foreground">{when}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8">
            <TextLink to="/docs/guides/persistence">Read the persistence guide</TextLink>
          </p>
        </div>
      </div>
    </Section>
  );
}

// From content/docs/server/configuration.mdx.
const DEFAULTS = [
  { value: "60", unit: "messages", label: "per user each minute", option: "rateLimit" },
  {
    value: "10,000",
    unit: "characters",
    label: "in one message",
    option: "message.maxMessageLength",
  },
  {
    value: "3",
    unit: "seconds",
    label: "until a typing indicator clears by itself",
    option: "typing.typingTimeout",
  },
  {
    value: "5",
    unit: "minutes",
    label: "after the last ping() until a user shows as away",
    option: "presence.awayTimeout",
  },
];

const MIDDLEWARE_EXAMPLE = `const noLinks: MessageMiddleware = (message, user, next) => {
  if (message.content.includes('http')) {
    return next(new ChatError('Links are not allowed', ErrorCodes.FORBIDDEN))
  }
  next()
}`;

export function Limits() {
  return (
    <Section id="limits">
      <SectionHeading title="Limits are on from the start">
        These are the defaults. Change any of them when you create the engine.
      </SectionHeading>
      <dl className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {DEFAULTS.map(({ value, unit, label, option }) => (
          <div key={option} className="flex flex-col">
            <dt className="order-2 mt-2 text-fd-muted-foreground">
              {unit} {label}
            </dt>
            <dd className="order-1 text-5xl font-medium tracking-tight tabular-nums">{value}</dd>
            <dd className="order-3 mt-3 font-mono text-sm text-raven">{option}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-16 grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0">
          <h3 className="text-xl font-medium">Add your own rules</h3>
          <p className="mt-2 max-w-[60ch] text-fd-muted-foreground">
            Middleware sees each new message before it is delivered, and can reject it.
          </p>
          <DynamicCodeBlock
            lang="ts"
            code={MIDDLEWARE_EXAMPLE}
            codeblock={{ className: "mt-6 mb-0" }}
          />
        </div>
        <div>
          <h3 className="text-xl font-medium">Screen messages for abuse</h3>
          <p className="mt-2 max-w-[60ch] text-fd-muted-foreground">
            Moderation is optional and off by default. Turn it on to check sent and edited text with
            Jev by TypeSafe AI before anyone sees it. It uses your own API key, and the text is sent
            to TypeSafe AI.
          </p>
          <p className="mt-6">
            <TextLink to="/docs/server/configuration#moderation">
              See the moderation options
            </TextLink>
          </p>
        </div>
      </div>
    </Section>
  );
}

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Does it include a chat interface?",
    answer:
      "No. Ravex handles the messaging, and you build the interface with your own components. The client works with React, Vue, Svelte or plain JavaScript.",
  },
  {
    question: "Are messages stored?",
    answer: (
      <>
        Only if you connect a <TextLink to="/docs/guides/persistence">persistence adapter</TextLink>
        . Without one, messages are delivered but not kept.
      </>
    ),
  },
  {
    question: "What happens to rooms when the server restarts?",
    answer:
      "They are lost. Rooms and their members live in the memory of the server process, even when messages are saved in your database.",
  },
  {
    question: "Can I run several server processes?",
    answer:
      "Not for one chat. Processes don't share rooms, so run a single Ravex server process and connect every client to it.",
  },
  {
    question: "Does it work with Next.js or serverless platforms?",
    answer: (
      <>
        Yes, as its own Node.js process next to the app, because those platforms have no long-lived
        server to attach to. See{" "}
        <TextLink to="/docs/add-to-existing-app#serverless-platforms-and-socketio-apps">
          the setup for serverless platforms
        </TextLink>
        .
      </>
    ),
  },
  {
    question: "What does someone miss while offline?",
    answer: (
      <>
        Messages sent while a client is disconnected are not replayed by default. With a persistence
        adapter, load them with <TextLink to="/docs/client/messaging#history">getHistory</TextLink>.
      </>
    ),
  },
  {
    question: "What does it cost?",
    answer: "Nothing. Ravex is open source under the MIT license.",
  },
];

export function Questions() {
  return (
    <Section
      id="questions"
      className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <SectionHeading title="Good to know before you start" />
      </div>
      <div className="divide-y border-y">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium transition-colors hover:text-raven focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
              {question}
              <ArrowDown
                aria-hidden
                className="size-5 shrink-0 text-fd-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-[65ch] pb-6 text-fd-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
