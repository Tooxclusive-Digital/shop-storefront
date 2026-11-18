"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HiOutlineXMark, HiOutlinePaperAirplane } from "react-icons/hi2";
import type { ChatAgent } from "@/app/api/chat/agent/route";
import type { ChatMessage, ChatMessages } from "@/app/api/chat/messages/route";
import { loadChatAgent, OPEN_CHAT_EVENT, type OpenChatDetail } from "./chat-events";

// How often an open chat checks for replies: quicker while one is coming.
const POLL_MS = 2000;
const POLL_TYPING_MS = 900;

type Live = Extract<ChatAgent, { live: true }>;
type Shown = ChatMessage & { pending?: boolean };

/**
 * The store's assistant on its website: a bubble in the corner and a chat
 * panel. Shown only when the assistant is live here (switched on for the
 * website by the merchant). The chat itself lives on the backend; this
 * keeps no token (the server routes hold it in a cookie).
 */
export function StoreChat({
  teamIcon = null,
}: {
  /** The store's icon, for its team's replies (teamIconOf). */
  teamIcon?: string | null;
}) {
  const [agent, setAgent] = useState<Live | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Shown[]>([]);
  const [typing, setTyping] = useState(false);
  const [handledBy, setHandledBy] = useState<"agent" | "team">("agent");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [contactSaved, setContactSaved] = useState(false);
  const started = useRef(false);
  const lastId = useRef<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    loadChatAgent().then((a) => {
      if (alive && a.live) setAgent(a);
    });
    return () => {
      alive = false;
    };
  }, []);

  const merge = useCallback((incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    setMessages((current) => {
      const known = new Set(current.map((m) => m.id));
      // A customer message the server now returns replaces its pending copy.
      const withoutPending = current.filter(
        (m) =>
          !(
            m.pending &&
            incoming.some((i) => i.author === "customer" && i.body === m.body)
          ),
      );
      return [...withoutPending, ...incoming.filter((m) => !known.has(m.id))];
    });
    lastId.current = incoming[incoming.length - 1].id;
  }, []);

  const poll = useCallback(async () => {
    const q = lastId.current ? `?after=${lastId.current}` : "";
    const res = await fetch(`/api/chat/messages${q}`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = (await res.json()) as ChatMessages & { none?: boolean };
    if (data.none) return false;
    started.current = true;
    merge(data.messages);
    setTyping(data.typing);
    setHandledBy(data.handledBy);
    return data.typing;
  }, [merge]);

  // Open: load the chat so far, then keep checking for replies.
  useEffect(() => {
    if (!open || !agent) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      const coming = await poll().catch(() => false);
      if (!stop) timer = setTimeout(tick, coming ? POLL_TYPING_MS : POLL_MS);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [open, agent, poll]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, open]);

  const start = useCallback(async (productSlug?: string) => {
    if (started.current) return true;
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pageUrl: window.location.href, productSlug }),
    });
    started.current = res.ok;
    return res.ok;
  }, []);

  const send = useCallback(
    async (text: string, productSlug?: string) => {
      const body = text.trim();
      if (!body) return;
      setError(null);
      setDraft("");
      const temp: Shown = {
        id: `pending-${Date.now()}`,
        author: "customer",
        body,
        createdAt: new Date().toISOString(),
        pending: true,
      };
      setMessages((m) => [...m, temp]);
      if (!(await start(productSlug))) {
        setError("Couldn't start the chat. Try again in a moment.");
        return;
      }
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: body }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error?.message ?? "Couldn't send your message.");
        setMessages((m) => m.filter((x) => x.id !== temp.id));
        return;
      }
      const { message } = (await res.json()) as { message: ChatMessage };
      merge([message]);
      setTyping(true);
    },
    [merge, start],
  );

  // "Help me choose" on a product page opens the chat about that product.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<OpenChatDetail>).detail ?? {};
      setOpen(true);
      if (detail.productName) {
        send(
          `Can you help me choose? I'm looking at the ${detail.productName}.`,
          detail.productSlug,
        );
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, [send]);

  if (!agent) return null;

  const greeting =
    agent.greeting?.trim() ||
    `Hi! I'm ${agent.name}. Ask me about products, prices, delivery or your order.`;
  const askForContact =
    agent.askContact && handledBy === "team" && !contactSaved;

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={`Chat with ${agent.name}`}
          className="fixed inset-0 z-[60] flex flex-col bg-background text-foreground sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[75vh] sm:w-[380px] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border sm:shadow-2xl"
        >
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Face agent={agent} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{agent.name}</p>
              <p className="text-xs text-muted-foreground">
                {handledBy === "team"
                  ? "The team will reply here"
                  : "AI assistant · replies in seconds"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <HiOutlineXMark className="size-5" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <AgentBubble agent={agent} text={greeting} />
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pl-10">
                {["What's new?", "Delivery fees", "Track my order"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) =>
              m.author === "customer" ? (
                <div key={m.id} className="flex justify-end">
                  <p
                    className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground ${m.pending ? "opacity-70" : ""}`}
                  >
                    {m.body}
                  </p>
                </div>
              ) : m.author === "system" ? (
                <p key={m.id} className="text-center text-xs text-muted-foreground">
                  {m.body}
                </p>
              ) : (
                <AgentBubble
                  key={m.id}
                  agent={agent}
                  text={m.body}
                  team={m.author === "staff"}
                  teamIcon={teamIcon}
                />
              ),
            )}
            {typing && handledBy === "agent" && (
              <div className="flex items-center gap-2">
                <Face agent={agent} size={28} />
                <span className="flex gap-1 rounded-2xl bg-muted px-3 py-2.5" aria-label={`${agent.name} is typing`}>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </span>
              </div>
            )}
            {askForContact && (
              <ContactCard onSaved={() => setContactSaved(true)} />
            )}
            <div ref={bottom} />
          </div>

          {error && (
            <p className="px-4 pb-1 text-xs text-red-600">{error}</p>
          )}
          <form
            className="flex items-end gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Write a message"
              aria-label="Message"
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
            >
              <HiOutlinePaperAirplane className="size-5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : `Chat with ${agent.name}`}
        className={`fixed bottom-4 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-background shadow-lg ring-1 ring-black/5 transition-transform hover:scale-105 ${open ? "max-sm:hidden" : ""}`}
      >
        {open ? (
          <HiOutlineXMark className="size-6 text-foreground" />
        ) : (
          <>
            <Face agent={agent} size={44} />
            <span className="absolute bottom-1 right-1 size-3 rounded-full bg-emerald-500 ring-2 ring-white" />
          </>
        )}
      </button>
    </>
  );
}

function Face({ agent, size }: { agent: Live; size: number }) {
  const src = agent.avatarUrl || `/chat/${agent.persona}.svg`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function AgentBubble({
  agent,
  text,
  team = false,
  teamIcon = null,
}: {
  agent: Live;
  text: string;
  team?: boolean;
  teamIcon?: string | null;
}) {
  return (
    <div className="flex items-start gap-2">
      {team ? (
        <TeamFace icon={teamIcon} />
      ) : (
        <Face agent={agent} size={28} />
      )}
      <div className="max-w-[82%] space-y-2 rounded-2xl rounded-tl-md bg-muted px-3.5 py-2 text-sm">
        <Rich text={text} />
      </div>
    </div>
  );
}

/**
 * The team's avatar: the store's own icon on a white disc, or, without
 * one (or if it fails to load), a support person with a headset.
 */
function TeamFace({ icon }: { icon: string | null }) {
  const [broken, setBroken] = useState(false);
  if (icon && !broken) {
    return (
      <span
        title="Team"
        className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={icon}
          alt="Team"
          width={20}
          height={20}
          onError={() => setBroken(true)}
          className="size-5 object-contain"
        />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/chat/team.svg"
      alt="Team"
      title="Team"
      width={28}
      height={28}
      className="shrink-0 rounded-full"
      style={{ width: 28, height: 28 }}
    />
  );
}

const URL_RE = /(https?:\/\/[^\s)]+)/g;
// Not global: a global regex's test() remembers where it stopped.
const IS_URL = /^https?:\/\//;

/** Text with its links made clickable; a checkout link becomes a button. */
function Rich({ text }: { text: string }) {
  const parts = text.split(URL_RE);
  const at = parts.findIndex((p) => /\/cart\/recover\?token=/.test(p));
  const checkout = at >= 0 ? parts[at] : undefined;
  // The link becomes a button below, so "…here:" before it reads "…below."
  if (at > 0) {
    parts[at - 1] = parts[at - 1].replace(/\s*(here|below)?\s*:\s*$/i, " below.");
  }
  return (
    <>
      <p className="whitespace-pre-wrap break-words">
        {parts.map((part, i) =>
          IS_URL.test(part) ? (
            part === checkout ? null : (
              <a
                key={i}
                href={part}
                className="underline underline-offset-2"
                target="_top"
              >
                {linkLabel(part)}
              </a>
            )
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </p>
      {checkout && (
        <a
          href={checkout}
          target="_top"
          className="flex items-center justify-center rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          Go to checkout
        </a>
      )}
    </>
  );
}

/** A product link reads as the product, not as a long address. */
function linkLabel(url: string) {
  try {
    const u = new URL(url);
    const slug = u.pathname.split("/").filter(Boolean).pop();
    return slug ? slug.replace(/-/g, " ") : u.host;
  } catch {
    return url;
  }
}

function ContactCard({ onSaved }: { onSaved: () => void }) {
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    const v = value.trim();
    if (!v) return;
    setSaving(true);
    const isEmail = v.includes("@");
    const res = await fetch("/api/chat/contact", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(isEmail ? { email: v } : { phone: v }),
    });
    setSaving(false);
    if (res.ok) onSaved();
  };
  return (
    <div className="space-y-2 rounded-xl border border-border p-3">
      <p className="text-sm">
        Leave your phone number or email, so the team can reach you if you
        leave.
      </p>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Phone or email"
          aria-label="Phone or email"
          className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={save}
          disabled={saving || !value.trim()}
          className="h-9 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-40"
        >
          Save
        </button>
      </div>
    </div>
  );
}
