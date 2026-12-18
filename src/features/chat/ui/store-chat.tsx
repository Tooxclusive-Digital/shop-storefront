"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { HiOutlineXMark, HiOutlinePaperAirplane } from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";
import type { ChatAgent } from "@/app/api/chat/agent/route";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { WhatsAppPopup } from "@/shared/marketing/whats-app-popup";
import type { ChatMessage, ChatMessages } from "@/app/api/chat/messages/route";
import {
  getChatPageProduct,
  helpChooseText,
  loadChatAgent,
  OPEN_CHAT_EVENT,
  subscribeChatPageProduct,
  type OpenChatDetail,
} from "./chat-events";

// How often an open chat checks for replies: quicker while one is coming.
const POLL_MS = 2000;
const POLL_TYPING_MS = 900;

// Visitors missed the round button (Tyler, 2026-11-18: "if I was a website
// visitor I would totally miss it"). So it's labelled, in the store's own
// button colour, and hops now and then until it's opened; and a greeting
// waits for pop-ups to close, then stays until it's closed or the chat is
// opened, with a "1" on the button while it's unread.
const HOP_EVERY_MS = 12_000;
const GREET_AFTER_MS = 5_000;
/** Closing the greeting keeps it away for a day. */
const GREET_QUIET_MS = 24 * 60 * 60 * 1000;
/** On a phone, scrolling this far tucks the greeting into the button. */
const TUCK_AFTER_PX = 160;
const OPENED_KEY = "sf-chat-opened";
const TUCKED_KEY = "sf-chat-tucked";
const GREET_CLOSED_KEY = "sf-chat-greet-closed";
/** A window over the page (the newsletter, the cart, a menu): the greeting
 * waits for it to go. Radix sheets and dialogs unmount when closed. */
const OVERLAY =
  '[role="dialog"]:not([data-store-chat]):not([data-state="closed"]),' +
  '[role="alertdialog"]:not([data-state="closed"])';

/** sessionStorage, which can throw (private windows, blocked storage). */
function visitFlag(key: string, set = false): boolean {
  try {
    if (set) window.sessionStorage.setItem(key, "1");
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/** Whether the greeting was closed in the last day (localStorage). */
function greetClosedRecently(): boolean {
  try {
    const at = Number(window.localStorage.getItem(GREET_CLOSED_KEY));
    return at > 0 && Date.now() - at < GREET_QUIET_MS;
  } catch {
    return false;
  }
}

function rememberGreetClosed() {
  try {
    window.localStorage.setItem(GREET_CLOSED_KEY, String(Date.now()));
  } catch {
    // Blocked storage: the greeting comes back next visit.
  }
}

function overlayOpen() {
  return !!document.querySelector(OVERLAY);
}

function onPhone() {
  return !!window.matchMedia?.("(max-width: 639px)").matches;
}

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

type Live = Extract<ChatAgent, { live: true }>;
type Shown = ChatMessage & { pending?: boolean };
/** The greeting: waiting to show, on screen, tucked into the button (a
 * phone scrolled on past it), or gone (closed, or the chat was opened). */
type Greet = "waiting" | "shown" | "tucked" | "gone";

type StoreChatProps = {
  /** The store's icon, for its team's replies (teamIconOf). */
  teamIcon?: string | null;
  /** The store's WhatsApp chat (Footer → WhatsApp): its way out of the
   * assistant, when it's switched on. */
  whatsapp?: FooterConfigV1["whatsapp"];
  storeName?: string;
  storeLogoUrl?: string;
};

/** Checkout and payment links: the same pages the themes give a minimal
 * header and footer (site-chrome.tsx). */
function isCheckoutPath(pathname: string | null) {
  return (
    !!pathname &&
    (pathname.startsWith("/checkout") || pathname.startsWith("/pay"))
  );
}

/**
 * The store's assistant, kept off checkout and payment pages, where the
 * shopper is paying and the button sat over the pay bar (Tyler,
 * 2026-12-18). Unmounted there, so it stops checking for replies; the
 * chat lives on the backend, so it's all still there on the next page.
 */
export function StoreChat(props: StoreChatProps) {
  const pathname = usePathname();
  if (isCheckoutPath(pathname)) return null;
  return <StoreChatPanel {...props} />;
}

/**
 * The store's assistant on its website: a labelled button in the corner, a
 * greeting above it and a chat panel. Shown only when the assistant is live
 * here and can pay for its replies; then it takes the place of the WhatsApp
 * button, with WhatsApp one tap away inside the chat (Tyler, 2026-11-18).
 * The chat itself lives on the backend; this keeps no token (the server
 * routes hold it in a cookie).
 */
function StoreChatPanel({
  teamIcon = null,
  whatsapp,
  storeName,
  storeLogoUrl,
}: StoreChatProps) {
  const [agent, setAgent] = useState<Live | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Shown[]>([]);
  const [typing, setTyping] = useState(false);
  const [handledBy, setHandledBy] = useState<"agent" | "team">("agent");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [contactSaved, setContactSaved] = useState(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  // The button's life until it's opened: hops (a key, so each replays) and
  // the greeting.
  const [hops, setHops] = useState(0);
  // Read once on the client: the bubble renders nothing until the agent
  // is known, so there's no server markup to differ from.
  const [greet, setGreet] = useState<Greet>(() => {
    if (typeof window === "undefined") return "gone";
    if (visitFlag(OPENED_KEY) || greetClosedRecently()) return "gone";
    return visitFlag(TUCKED_KEY) ? "tucked" : "waiting";
  });
  const [overlay, setOverlay] = useState(false);
  // A phone scrolling down the page: the button shrinks to its face.
  const [shrunk, setShrunk] = useState(false);
  const pageProduct = useSyncExternalStore(
    subscribeChatPageProduct,
    getChatPageProduct,
    () => null,
  );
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

  const openChat = useCallback(() => {
    setOpen(true);
    setGreet("gone");
    visitFlag(OPENED_KEY, true);
  }, []);

  const closeGreeting = useCallback(() => {
    rememberGreetClosed();
    setGreet("gone");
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

  // A hop every so often while it waits to be opened, until the greeting
  // is closed. None for visitors who ask for less motion.
  useEffect(() => {
    if (!agent || open || greet === "gone" || reducedMotion()) return;
    const timer = setInterval(() => setHops((n) => n + 1), HOP_EVERY_MS);
    return () => clearInterval(timer);
  }, [agent, open, greet]);

  // The greeting comes a few seconds in, once nothing is over the page: a
  // newsletter pop-up tends to open at the same moment.
  useEffect(() => {
    if (!agent || greet !== "waiting") return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      if (overlayOpen()) timer = setTimeout(check, 1_000);
      else setGreet("shown");
    };
    timer = setTimeout(check, GREET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [agent, greet]);

  // On screen, it steps aside while a cart, menu or pop-up is open.
  useEffect(() => {
    if (greet !== "shown") return;
    const check = () => setOverlay(overlayOpen());
    check();
    const timer = setInterval(check, 800);
    return () => clearInterval(timer);
  }, [greet]);

  // On a phone the button shrinks to its face as the page scrolls down, so
  // its label doesn't sit on what they're reading (or an Add to cart
  // button), and grows back when they scroll up or reach the top.
  useEffect(() => {
    if (!agent) return;
    let from = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!onPhone() || y < 80) {
        setShrunk(false);
        from = y;
      } else if (y - from > 24) {
        setShrunk(true);
        from = y;
      } else if (from - y > 24) {
        setShrunk(false);
        from = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [agent]);

  // And scrolling on past the greeting tucks it into the button, where its
  // "1" stays.
  useEffect(() => {
    if (greet !== "shown") return;
    const from = window.scrollY;
    const onScroll = () => {
      if (onPhone() && Math.abs(window.scrollY - from) > TUCK_AFTER_PX) {
        visitFlag(TUCKED_KEY, true);
        setGreet("tucked");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [greet]);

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
      openChat();
      if (detail.message) {
        send(detail.message, detail.productSlug);
      } else if (detail.productName) {
        send(helpChooseText(detail.productName), detail.productSlug);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, [send, openChat]);

  // A question from the greeting: open the chat and ask it.
  const ask = useCallback(
    (text: string, productSlug?: string) => {
      openChat();
      send(text, productSlug);
    },
    [openChat, send],
  );

  if (!agent) return null;

  // WhatsApp stays one tap away: the store's own WhatsApp panel, opened
  // from inside the chat.
  const canWhatsApp =
    !!whatsapp?.enabled && !!whatsapp.agents?.some((a) => a.phone?.trim());
  const toWhatsApp = () => {
    setOpen(false);
    setWhatsAppOpen(true);
  };

  const greeting =
    agent.greeting?.trim() ||
    `Hi! I'm ${agent.name}. Ask me about products, prices, delivery or your order.`;
  const askForContact =
    agent.askContact && handledBy === "team" && !contactSaved;

  // The greeting asks about the product on screen; elsewhere it's the
  // store's own greeting. Each offers two questions to send in one tap.
  const greetText = pageProduct
    ? `Questions about the ${pageProduct.name}? I can check options, stock and delivery for you.`
    : greeting;
  const greetAsks = pageProduct
    ? [
        {
          label: "Ask about this",
          text: `Tell me more about the ${pageProduct.name}.`,
        },
        agent.helpMeChoose
          ? { label: "Help me choose", text: helpChooseText(pageProduct.name) }
          : { label: "Delivery fees", text: "Delivery fees" },
      ]
    : [
        { label: "What's new?", text: "What's new?" },
        { label: "Delivery fees", text: "Delivery fees" },
      ];
  const showGreeting = greet === "shown" && !overlay && !open && !whatsAppOpen;
  const unread = (greet === "shown" || greet === "tucked") && !open;
  // Just the face: open (it's the close button), or a phone scrolling down.
  const compact = open || shrunk;

  return (
    <>
      {open && (
        <div
          role="dialog"
          data-store-chat
          aria-label={`Chat with ${agent.name}`}
          className="fixed inset-0 z-[60] flex flex-col bg-background text-foreground sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[75vh] sm:w-[420px] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border sm:shadow-2xl"
        >
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Face agent={agent} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{agent.name}</p>
              {/* No "AI" here (Tyler, 2026-11-19: shoppers don't trust AI
                  yet). "Shopping assistant" is what the agent calls itself,
                  and it still says it's the shop's AI assistant if asked. */}
              <p className="text-xs text-muted-foreground">
                {handledBy === "team"
                  ? "The team will reply here"
                  : "Shopping assistant · replies in seconds"}
              </p>
            </div>
            {canWhatsApp && (
              <button
                type="button"
                onClick={toWhatsApp}
                aria-label="Chat on WhatsApp"
                title="Chat on WhatsApp"
                className="flex size-9 items-center justify-center rounded-full text-[#25D366] hover:bg-muted"
              >
                <FaWhatsapp className="size-5" />
              </button>
            )}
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
                {canWhatsApp && (
                  <button
                    type="button"
                    onClick={toWhatsApp}
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
                  >
                    <FaWhatsapp className="size-3.5 text-[#25D366]" />
                    Chat on WhatsApp
                  </button>
                )}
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
                <p
                  key={m.id}
                  className="text-center text-xs text-muted-foreground"
                >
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
                <span
                  className="flex gap-1 rounded-2xl bg-muted px-3 py-2.5"
                  aria-label={`${agent.name} is typing`}
                >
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

          {error && <p className="px-4 pb-1 text-xs text-red-600">{error}</p>}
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
              // 16px exactly: iPhones and iPads zoom the page into any field
              // with smaller text when it's tapped.
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-[16px] outline-none focus:border-primary"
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

      {whatsAppOpen && whatsapp && (
        <WhatsAppPopup
          config={whatsapp}
          onClose={() => setWhatsAppOpen(false)}
          storeName={storeName}
          storeLogoUrl={storeLogoUrl}
          // Just above the assistant's button.
          placementClassName="right-6 bottom-[calc(var(--sf-chat-fab-bottom,1rem)+4.5rem)]"
        />
      )}

      {/* The greeting: it stays until it's closed or the chat is opened. */}
      {showGreeting && (
        <div className="fixed right-6 bottom-[calc(var(--sf-chat-fab-bottom,1rem)+4.5rem)] z-50 w-[min(22.5rem,calc(100vw-3rem))] rounded-2xl bg-background p-3.5 text-foreground shadow-xl ring-1 ring-black/5 motion-safe:animate-chat-peek">
          <div className="flex items-center gap-2.5">
            <Face agent={agent} size={32} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold">{agent.name}</p>
              {storeName && (
                <p className="truncate text-xs text-muted-foreground">
                  {storeName}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={closeGreeting}
              aria-label="Close message"
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <HiOutlineXMark className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={openChat}
            className="mt-2.5 block w-full text-left"
          >
            <span className="line-clamp-4 text-sm leading-relaxed">
              {greetText}
            </span>
          </button>
          <div className="mt-3 flex flex-wrap gap-2">
            {greetAsks.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => ask(a.text, pageProduct?.slug)}
                className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setWhatsAppOpen(false);
          if (open) setOpen(false);
          else openChat();
        }}
        aria-label={
          open
            ? "Close chat"
            : `Ask ${agent.name}${unread ? ", 1 new message" : ""}`
        }
        // The bottom gives way to a theme's bar fixed along the bottom of
        // a phone (--sf-chat-fab-bottom, set by Clair).
        className={`fixed bottom-[var(--sf-chat-fab-bottom,1rem)] right-6 z-50 flex h-14 items-center rounded-full bg-primary pl-2 text-primary-foreground shadow-lg ring-1 ring-black/5 transition-[padding,filter] duration-300 hover:brightness-110 motion-safe:animate-chat-pop ${compact ? "pr-2" : "pr-5"} ${open ? "max-sm:hidden" : ""}`}
      >
        <span
          key={hops}
          className={`relative flex size-10 shrink-0 items-center justify-center rounded-full ${open ? "" : "bg-white"} ${hops > 0 && !open ? "motion-safe:animate-chat-hop" : ""}`}
        >
          {open ? (
            <HiOutlineXMark className="size-6" />
          ) : (
            <Face agent={agent} size={34} />
          )}
          {unread && (
            <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-primary">
              1
            </span>
          )}
        </span>
        <span
          aria-hidden
          className={`flex flex-col items-start overflow-hidden whitespace-nowrap leading-tight transition-[max-width,margin,opacity] duration-300 ${compact ? "ml-0 max-w-0 opacity-0" : "ml-2.5 max-w-48 opacity-100"}`}
        >
          <span className="max-w-full truncate text-[15px] font-semibold">
            Ask {agent.name}
          </span>
          {/* Online, with a soft pulse. */}
          <span className="flex items-center gap-1.5 text-xs opacity-80">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
              <span className="relative size-1.5 rounded-full bg-emerald-400" />
            </span>
            Online now
          </span>
        </span>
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
      {team ? <TeamFace icon={teamIcon} /> : <Face agent={agent} size={28} />}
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
    parts[at - 1] = parts[at - 1].replace(
      /\s*(here|below)?\s*:\s*$/i,
      " below.",
    );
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
          // 16px, like the message box: smaller text zooms iOS on tap.
          className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-[16px] outline-none focus:border-primary"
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
