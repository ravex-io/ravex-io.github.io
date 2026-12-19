import { SendHorizontal, ThumbsUp } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useReducer, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

import { Section, SectionHeading } from "./section";

/*
 * A chat between two people that runs in the page, without a server. It follows the rules of the
 * real ChatEngine: who each event goes to, and when typing stops. Repeated typing
 * events are shown once. Keep the two in step.
 */

type Person = "alice" | "bob";
type Status = "online" | "away";

interface ChatMessage {
  id: number;
  sender: Person;
  content: string;
  read: boolean;
  likedBy: Person[];
}

/** A listener that ran in one person's app. */
interface ListenerCall {
  id: number;
  person: Person;
  listener: string;
  detail: string;
}

interface Chat {
  nextId: number;
  messages: ChatMessage[];
  typing: Record<Person, boolean>;
  status: Record<Person, Status>;
  calls: ListenerCall[];
}

type Action =
  | { type: "message"; sender: Person; content: string }
  | { type: "read" }
  /** Without a `messageId`, reacts to the newest message from the other person. */
  | { type: "react"; person: Person; messageId?: number }
  | { type: "typing"; person: Person; typing: boolean }
  | { type: "status"; person: Person; status: Status };

const NAMES: Record<Person, string> = { alice: "Alice", bob: "Bob" };
const PEOPLE: Person[] = ["alice", "bob"];
const MAX_MESSAGES = 30;
const MAX_CALLS = 8;
/** The server's default `typing.typingTimeout`. */
const TYPING_TIMEOUT_MS = 3000;
const READ_DELAY_MS = 700;

const other = (person: Person): Person => (person === "alice" ? "bob" : "alice");

const initialChat: Chat = {
  nextId: 1,
  messages: [],
  typing: { alice: false, bob: false },
  status: { alice: "online", bob: "online" },
  calls: [],
};

function withCalls(chat: Chat, people: Person[], listener: string, detail: string): Chat {
  const calls = people.map((person, i) => ({ id: chat.nextId + i, person, listener, detail }));
  return {
    ...chat,
    nextId: chat.nextId + calls.length,
    calls: [...chat.calls, ...calls].slice(-MAX_CALLS),
  };
}

function reducer(chat: Chat, action: Action): Chat {
  switch (action.type) {
    case "typing": {
      const { person, typing } = action;
      if (chat.typing[person] === typing) return chat;
      return withCalls(
        { ...chat, typing: { ...chat.typing, [person]: typing } },
        [other(person)],
        typing ? "onTypingStart" : "onTypingStop",
        `username: "${NAMES[person]}"`,
      );
    }
    case "message": {
      const { sender, content } = action;
      // Sending ends typing first, as it does on the server.
      const base = reducer(chat, { type: "typing", person: sender, typing: false });
      const message = { id: base.nextId, sender, content, read: false, likedBy: [] };
      return withCalls(
        {
          ...base,
          nextId: base.nextId + 1,
          messages: [...base.messages, message].slice(-MAX_MESSAGES),
        },
        PEOPLE,
        "onMessage",
        `content: "${content}"`,
      );
    }
    case "read": {
      // Whoever is away hasn't seen anything, so only the messages sent to someone online are read.
      const isRead = (m: ChatMessage) => !m.read && chat.status[other(m.sender)] === "online";
      return chat.messages
        .filter(isRead)
        .reduce<Chat>(
          (next, m) => withCalls(next, [m.sender], "onReadReceipt", `readBy: "${other(m.sender)}"`),
          {
            ...chat,
            messages: chat.messages.map((m) => (isRead(m) ? { ...m, read: true } : m)),
          },
        );
    }
    case "react": {
      const { person } = action;
      const messageId =
        action.messageId ?? chat.messages.filter((m) => m.sender === other(person)).at(-1)?.id;
      const messages = chat.messages.map((m) => {
        if (m.id !== messageId) return m;
        const likedBy = m.likedBy.includes(person)
          ? m.likedBy.filter((p) => p !== person)
          : [...m.likedBy, person];
        return { ...m, likedBy };
      });
      return withCalls(
        { ...chat, messages },
        PEOPLE,
        "onReaction",
        `username: "${NAMES[person]}", emoji: "👍"`,
      );
    }
    case "status": {
      const { person, status } = action;
      return withCalls(
        { ...chat, status: { ...chat.status, [person]: status } },
        PEOPLE,
        "onUserStatus",
        `username: "${NAMES[person]}", status: "${status}"`,
      );
    }
  }
}

/** Plays once when the demo scrolls into view, until the visitor takes over. Times are in ms. */
const SCRIPT: [number, Action][] = [
  [400, { type: "typing", person: "alice", typing: true }],
  [1500, { type: "message", sender: "alice", content: "Did the deploy go out?" }],
  [2300, { type: "read" }],
  [2800, { type: "typing", person: "bob", typing: true }],
  [4100, { type: "message", sender: "bob", content: "Yes, live five minutes ago" }],
  [4800, { type: "read" }],
  [5500, { type: "react", person: "alice" }],
];

function Pane({
  person,
  chat,
  onType,
  onSend,
  onReact,
  onStatus,
}: {
  person: Person;
  chat: Chat;
  onType: (text: string) => void;
  onSend: (content: string) => void;
  onReact: (messageId: number) => void;
  onStatus: (status: Status) => void;
}) {
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const peer = other(person);
  const away = chat.status[person] === "away";
  const newestId = chat.messages.at(-1)?.id;

  // Follow the newest message inside the pane, without scrolling the page.
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [newestId, chat.typing]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    onSend(content);
    setDraft("");
  };

  return (
    <div className="flex h-96 min-w-0 flex-col">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <h3 className="font-medium">{NAMES[person]}'s screen</h3>
          <p className="text-sm text-fd-muted-foreground">
            {NAMES[peer]} is {chat.status[peer]}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="active:scale-[0.98]"
          onClick={() => onStatus(away ? "online" : "away")}
        >
          {away ? "Come back" : "Go away"}
          <span className="sr-only"> as {NAMES[person]}</span>
        </Button>
      </div>

      <div
        ref={list}
        role="group"
        aria-label={`Messages on ${NAMES[person]}'s screen`}
        // Scrollable, so it must be reachable by keyboard.
        tabIndex={0}
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        {chat.messages.map((m) => {
          const own = m.sender === person;
          const liked = m.likedBy.includes(person);
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={cn(
                "flex max-w-[85%] flex-col gap-1",
                own ? "items-end self-end" : "items-start",
              )}
            >
              <p
                className={cn(
                  "rounded-xl px-3 py-2 wrap-anywhere",
                  own
                    ? "bg-raven text-fd-background"
                    : "bg-fd-secondary text-fd-secondary-foreground",
                )}
              >
                <span className="sr-only">{own ? "You" : NAMES[m.sender]}: </span>
                {m.content}
              </p>
              <div className="flex h-6 items-center gap-2 text-xs text-fd-muted-foreground">
                {own ? (
                  <>
                    {m.likedBy.length > 0 && (
                      <span>
                        👍 <span className="sr-only">from {NAMES[peer]}</span>
                      </span>
                    )}
                    <span>{m.read ? "Read" : "Sent"}</span>
                  </>
                ) : (
                  <button
                    type="button"
                    aria-pressed={liked}
                    aria-label={`Like "${m.content}" as ${NAMES[person]}`}
                    onClick={() => onReact(m.id)}
                    className={cn(
                      "inline-flex h-6 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none",
                      liked && "text-raven",
                    )}
                  >
                    {liked ? (
                      <span aria-hidden>👍</span>
                    ) : (
                      <ThumbsUp aria-hidden className="size-3.5" />
                    )}
                    {liked ? "Liked" : "Like"}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
        {chat.messages.length === 0 && !chat.typing[peer] && (
          <p className="m-auto text-sm text-fd-muted-foreground">No messages yet. Say hello.</p>
        )}
        {chat.typing[peer] && (
          <p className="text-sm text-fd-muted-foreground">{NAMES[peer]} is typing...</p>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t p-3">
        <label htmlFor={inputId} className="sr-only">
          Message as {NAMES[person]}
        </label>
        <input
          id={inputId}
          value={draft}
          maxLength={200}
          autoComplete="off"
          placeholder={`Write as ${NAMES[person]}`}
          onChange={(e) => {
            setDraft(e.target.value);
            onType(e.target.value);
          }}
          // 16px on phones, or iOS zooms the page when the field is focused.
          className="h-9 min-w-0 flex-1 rounded-md border bg-fd-background px-3 text-base placeholder:text-fd-muted-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none sm:text-sm"
        />
        <Button type="submit" size="lg" className="px-3 active:scale-[0.98]">
          <SendHorizontal aria-hidden className="size-4" />
          <span className="sr-only">Send as {NAMES[person]}</span>
        </Button>
      </form>
    </div>
  );
}

type Timer = ReturnType<typeof setTimeout>;

export function LiveDemo() {
  const [chat, dispatch] = useReducer(reducer, initialChat);
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame, { once: true, margin: "0px 0px -40% 0px" });
  const reduceMotion = useReducedMotion();
  const takenOver = useRef(false);
  const scriptTimers = useRef<Timer[]>([]);
  const readTimers = useRef(new Set<Timer>());
  const typingTimers = useRef<Partial<Record<Person, Timer>>>({});

  useEffect(() => {
    if (!inView || takenOver.current) return;
    if (reduceMotion) {
      for (const [, action] of SCRIPT) dispatch(action);
      takenOver.current = true;
      return;
    }
    const timers = SCRIPT.map(([ms, action]) => setTimeout(() => dispatch(action), ms));
    scriptTimers.current = timers;
    return () => timers.forEach(clearTimeout);
  }, [inView, reduceMotion]);

  useEffect(() => {
    const reads = readTimers.current;
    const typing = typingTimers.current;
    return () => {
      reads.forEach(clearTimeout);
      Object.values(typing).forEach(clearTimeout);
    };
  }, []);

  /** Stops the scripted chat as soon as the visitor does something. */
  const takeOver = () => {
    if (takenOver.current) return;
    takenOver.current = true;
    scriptTimers.current.forEach(clearTimeout);
    for (const person of PEOPLE) dispatch({ type: "typing", person, typing: false });
    readSoon();
  };

  const readSoon = () => {
    const timer = setTimeout(() => {
      readTimers.current.delete(timer);
      dispatch({ type: "read" });
    }, READ_DELAY_MS);
    readTimers.current.add(timer);
  };

  const stopTyping = (person: Person) => {
    clearTimeout(typingTimers.current[person]);
    dispatch({ type: "typing", person, typing: false });
  };

  const handlers = (person: Person) => ({
    onType: (text: string) => {
      takeOver();
      if (!text.trim()) return stopTyping(person);
      dispatch({ type: "typing", person, typing: true });
      clearTimeout(typingTimers.current[person]);
      typingTimers.current[person] = setTimeout(() => stopTyping(person), TYPING_TIMEOUT_MS);
    },
    onSend: (content: string) => {
      takeOver();
      clearTimeout(typingTimers.current[person]);
      dispatch({ type: "message", sender: person, content });
      const text = `${NAMES[other(person)]} received: ${content}`;
      setAnnouncement(({ id }) => ({ id: id + 1, text }));
      readSoon();
    },
    onReact: (messageId: number) => {
      takeOver();
      dispatch({ type: "react", person, messageId });
    },
    onStatus: (status: Status) => {
      takeOver();
      dispatch({ type: "status", person, status });
      if (status === "online") readSoon();
    },
  });

  return (
    <Section id="demo">
      <SectionHeading title="Try both sides of a chat">
        Write as Alice or Bob and watch what reaches the other screen. The list shows which client
        listeners fire. This demo is a simulation in your browser.
      </SectionHeading>
      <div
        ref={frame}
        className="mt-10 grid grid-cols-1 overflow-hidden rounded-xl border bg-fd-card max-lg:divide-y md:grid-cols-2 lg:grid-cols-[1fr_1fr_minmax(0,1.1fr)] lg:divide-x"
      >
        <Pane person="alice" chat={chat} {...handlers("alice")} />
        <div className="min-w-0 md:max-lg:border-l">
          <Pane person="bob" chat={chat} {...handlers("bob")} />
        </div>
        {/* Tall enough for MAX_CALLS lines, so the page below doesn't move as they appear. */}
        <div className="flex min-h-[20.5rem] min-w-0 flex-col md:max-lg:col-span-2">
          <div className="border-b px-4 py-3">
            <h3 className="font-medium">Listeners</h3>
            <p className="text-sm text-fd-muted-foreground">Newest at the bottom</p>
          </div>
          <ol className="flex flex-1 flex-col justify-end gap-2.5 p-4 font-mono text-[0.8125rem]">
            {chat.calls.map((call) => (
              <motion.li
                key={call.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="flex min-w-0 gap-3"
              >
                <span className="w-10 shrink-0 text-fd-muted-foreground">{NAMES[call.person]}</span>
                <span className="min-w-0 truncate">
                  <span className="text-raven">{call.listener}</span>{" "}
                  <span className="text-fd-muted-foreground">{call.detail}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <p role="status" className="sr-only">
        {/* A new element each time, so the same text is announced again. */}
        <span key={announcement.id}>{announcement.text}</span>
      </p>
    </Section>
  );
}
