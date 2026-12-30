"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Talks to the customiser around the shop. Picking a part tells it which;
 * it answers with the part to outline, words as they are typed, the colour
 * as it is chosen, and when to load what was saved.
 */

const FROM_SHOP = "salescenta-shop";
const FROM_ADMIN = "salescenta-admin";

/** The admin, and an admin running on the same computer. */
const isAdmin = (origin: string) =>
  origin === "https://app.salescenta.com" ||
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

type FromAdmin =
  | { type: "hello" }
  | { type: "names"; names: Record<string, string> }
  | { type: "show"; part: string | null; scroll?: boolean }
  | { type: "refresh" }
  | { type: "words"; field: string; from: string; to: string }
  | { type: "colours"; colours: Record<string, string> };

type Box = { top: number; left: number; width: number; height: number };

/** The rest of the page: whatever is drawn outside the marked parts. */
const PAGE = "page";

/** The colours the customiser may try out before they are saved. */
const COLOURS = [
  "--primary",
  "--primary-foreground",
  "--accent",
  "--accent-foreground",
];

function partAt(target: EventTarget | null): string {
  const el = target instanceof Element ? target : null;
  return el?.closest("[data-part]")?.getAttribute("data-part") ?? PAGE;
}

function elementsOf(part: string): Element[] {
  return [...document.querySelectorAll("[data-part]")].filter(
    (el) => el.getAttribute("data-part") === part,
  );
}

/** Where a part is on screen. A mark without a box has its children's. */
function boxOf(part: string): Box | null {
  let top = Infinity;
  let left = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  const add = (el: Element) => {
    if (getComputedStyle(el).display === "contents") {
      [...el.children].forEach(add);
      return;
    }
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    top = Math.min(top, r.top);
    left = Math.min(left, r.left);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  };
  elementsOf(part).forEach(add);
  if (top === Infinity) return null;
  left = Math.max(0, left);
  right = Math.min(document.documentElement.clientWidth, right);
  return { top, left, width: right - left, height: bottom - top };
}

function textsIn(root: Element, value: string): Text[] {
  const found: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.data.trim() === value) found.push(node);
  }
  return found;
}

export function EditBridge() {
  const router = useRouter();
  const [names, setNames] = useState<Record<string, string>>({});
  const [shown, setShown] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<{ shown: Box | null; over: Box | null }>({
    shown: null,
    over: null,
  });
  const shownRef = useRef<string | null>(null);

  useEffect(() => {
    if (window.parent === window) return;
    let admin: string | null = null;
    const typed = new Map<string, Text[]>();

    // The admin speaks first ("hello"), which says where to answer.
    const tell = (message: Record<string, unknown>) => {
      if (admin)
        window.parent.postMessage({ source: FROM_SHOP, ...message }, admin);
    };

    const show = (part: string | null, scroll?: boolean) => {
      shownRef.current = part;
      setShown(part);
      if (!part || !scroll) return;
      const box = boxOf(part);
      if (!box) return;
      const inView =
        box.top >= 0 && box.top < window.innerHeight * 0.6 && box.height > 0;
      if (inView) return;
      window.scrollTo({
        top: Math.max(0, window.scrollY + box.top - 80),
        behavior: "smooth",
      });
    };

    const changeWords = (field: string, from: string, to: string) => {
      let nodes = (typed.get(field) ?? []).filter((n) => n.isConnected);
      if (!nodes.length) {
        const old = from.trim();
        if (old.length < 2) return;
        const roots = shownRef.current ? elementsOf(shownRef.current) : [];
        nodes = (roots.length ? roots : [document.body]).flatMap((root) =>
          textsIn(root, old),
        );
        typed.set(field, nodes);
      }
      nodes.forEach((n) => {
        n.data = to;
      });
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || !isAdmin(event.origin)) return;
      const data = event.data as ({ source?: string } & FromAdmin) | null;
      if (data?.source !== FROM_ADMIN) return;
      admin = event.origin;
      switch (data.type) {
        case "hello":
          return tell({ type: "ready" });
        case "names":
          return setNames(data.names);
        case "show":
          return show(data.part, data.scroll);
        case "refresh":
          return router.refresh();
        case "words":
          return changeWords(data.field, data.from, data.to);
        case "colours":
          for (const name of COLOURS) {
            const value = data.colours[name];
            if (value) document.documentElement.style.setProperty(name, value);
          }
      }
    };

    // On the window and before the page's own handlers, so no link opens
    // and no menu drops down.
    const stop = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const onClick = (event: MouseEvent) => {
      stop(event);
      const part = partAt(event.target);
      show(part);
      tell({ type: "picked", part });
    };
    const onPress = (event: Event) => event.stopImmediatePropagation();
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "touch") setOver(partAt(event.target));
    };
    const onLeave = () => setOver(null);

    const capture = { capture: true };
    window.addEventListener("message", onMessage);
    window.addEventListener("click", onClick, capture);
    window.addEventListener("auxclick", stop, capture);
    window.addEventListener("submit", stop, capture);
    window.addEventListener("pointerdown", onPress, capture);
    window.addEventListener("mousedown", onPress, capture);
    window.addEventListener("pointerover", onOver, capture);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("click", onClick, capture);
      window.removeEventListener("auxclick", stop, capture);
      window.removeEventListener("submit", stop, capture);
      window.removeEventListener("pointerdown", onPress, capture);
      window.removeEventListener("mousedown", onPress, capture);
      window.removeEventListener("pointerover", onOver, capture);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [router]);

  // Photos load and sections stream in, so the outline is measured again
  // for as long as there is one.
  useEffect(() => {
    if (!shown && !over) return;
    let frame = 0;
    const same = (a: Box | null, b: Box | null) =>
      a === b ||
      (!!a &&
        !!b &&
        a.top === b.top &&
        a.left === b.left &&
        a.width === b.width &&
        a.height === b.height);
    const measure = () => {
      const next = {
        shown: shown ? boxOf(shown) : null,
        over: over && over !== shown ? boxOf(over) : null,
      };
      setBoxes((now) =>
        same(now.shown, next.shown) && same(now.over, next.over) ? now : next,
      );
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [shown, over]);

  const outline = (part: string | null, box: Box | null, solid: boolean) => {
    if (!part || !box) return null;
    const above = box.top > 30;
    return (
      <div
        style={{
          position: "absolute",
          top: box.top,
          left: box.left,
          width: box.width,
          height: box.height,
          boxShadow: `inset 0 0 0 ${solid ? 3 : 2}px #0050a3`,
          background: solid ? "transparent" : "rgba(0,80,163,.06)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: 0,
            top: above ? -26 : Math.max(0, -box.top),
            height: 26,
            padding: "0 10px",
            background: "#0050a3",
            color: "#fff",
            font: "500 13px/26px system-ui, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          {names[part] ?? "Change this"}
        </span>
      </div>
    );
  };

  return (
    <>
      <style>{"html,body *{cursor:pointer!important}"}</style>
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 2147483000,
        }}
      >
        {outline(shown, shown ? boxes.shown : null, true)}
        {outline(over, over && over !== shown ? boxes.over : null, false)}
      </div>
    </>
  );
}
