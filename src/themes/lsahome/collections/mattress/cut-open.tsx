"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  BALL,
  WIDTH,
  atRest,
  depthsOf,
  type Bench,
  type Drawing,
  type Make,
} from "./press";

/** One of the shop's own layers, and what it is drawn as. */
export type Layer = { name: string; fill: string };

/** The drawing starts here and is this tall, in the browser's pixels. */
const FROM = 30;
const TALL = 266;

/**
 * A mattress cut open from side to side, running off the edge of the
 * screen. The two face each other, so the second is the first mirrored.
 */
export function CutOpen({
  id,
  name,
  layers,
  core,
  edge,
  make,
  bench,
  mirrored,
  faded,
  children,
}: {
  id: string;
  name: string;
  /** From the top, without the cover and the core. */
  layers: Layer[];
  core: string | null;
  /** Its edge is held up by a block of its own. */
  edge: boolean;
  make: Make;
  bench: Bench;
  mirrored: boolean;
  /** The other one is being pointed at. */
  faded: boolean;
  children?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const names = useRef<HTMLUListElement>(null);
  const start = useMemo(() => atRest(make), [make]);

  // Drawn straight onto the page: sixty times a second is too often to go
  // through React.
  useEffect(() => {
    const part = (key: string) =>
      svg.current?.querySelector(`[data-part="${key}"]`);
    const parts = {
      shell: part("shell"),
      stitch: part("stitch"),
      pockets: part("pockets"),
      coils: part("coils"),
      grain: part("grain"),
      ball: part("ball"),
      layers: [...(svg.current?.querySelectorAll('[data-part="layer"]') ?? [])],
    };
    return bench.add(make, (drawing: Drawing) => {
      parts.shell?.setAttribute("d", drawing.shell);
      parts.stitch?.setAttribute("d", drawing.stitch);
      parts.pockets?.setAttribute("d", drawing.pockets);
      parts.coils?.setAttribute("d", drawing.coils);
      parts.layers.forEach((el, i) => el.setAttribute("d", drawing.layers[i]));
      parts.grain?.setAttribute("d", drawing.layers.at(-1) ?? "");
      parts.ball?.setAttribute("cx", String(drawing.ball.x));
      parts.ball?.setAttribute("cy", String(drawing.ball.y));
    });
  }, [bench, make]);

  /** Where a finger is, kept off the names and off the rounded end. */
  const place = (e: React.PointerEvent) => {
    const at = box.current!.getBoundingClientRect();
    const words = names.current?.getBoundingClientRect();
    const scale = Math.max(at.width / WIDTH, at.height / TALL) || 1;
    const x = mirrored ? e.clientX - at.left : at.right - e.clientX;
    const room = words
      ? mirrored
        ? words.left - at.left
        : at.right - words.right
      : at.width;
    return (
      WIDTH -
      Math.min(Math.max(x / scale, 84), Math.max(84, room / scale - BALL / 2))
    );
  };

  const depths = depthsOf(layers.length);
  const label =
    "absolute -translate-y-1/2 text-[13px] leading-none font-semibold whitespace-nowrap md:text-sm md:leading-none";
  const top = (y: number) => ({ top: `${((y - FROM) / TALL) * 100}%` });

  return (
    <div
      ref={box}
      onPointerMove={(e) =>
        bench.move(place(e), e.pointerType === "mouse" && !e.buttons)
      }
      onPointerDown={(e) => bench.press(place(e))}
      onPointerUp={() => bench.release()}
      onPointerLeave={() => bench.leave()}
      onPointerCancel={() => bench.leave()}
      className="relative h-66.5 cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <div
        className={cn(
          "size-full transition-opacity duration-400",
          faded && "opacity-40",
        )}
      >
        <svg
          ref={svg}
          role="img"
          aria-label={`The ${name} cut open under a ball: ${[...layers.map((l) => l.name), core].filter(Boolean).join(", ")}. It ${make.springs ? "sinks in and springs back" : "dips less and comes back slowly"}.`}
          viewBox={`0 ${FROM} ${WIDTH} ${TALL}`}
          preserveAspectRatio={mirrored ? "xMinYMid slice" : "xMaxYMid slice"}
          className="block size-full overflow-visible"
        >
          <defs>
            <radialGradient id={`ball-${id}`} cx=".36" cy=".3" r=".8">
              <stop offset="0" stopColor="#F2DCCF" />
              <stop offset=".55" stopColor="#D0AE9C" />
              <stop offset="1" stopColor="#A67D67" />
            </radialGradient>
            <linearGradient id={`cover-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#E6E9ED" />
            </linearGradient>
            <pattern
              id={`grain-${id}`}
              width="22"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="4" cy="5" r="1.3" fill="#A4ABB4" />
              <circle cx="15" cy="13" r="1" fill="#A4ABB4" />
              <circle cx="11" cy="3" r=".8" fill="#D9DDE2" />
              <circle cx="19" cy="7" r=".9" fill="#A4ABB4" />
            </pattern>
          </defs>
          <g transform={mirrored ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}>
            <ellipse
              cx={WIDTH / 2 - 20}
              cy="289"
              rx={WIDTH / 2 + 10}
              ry="6"
              className="fill-foreground/16"
            />
            <path
              data-part="shell"
              d={start.shell}
              fill={`url(#cover-${id})`}
              stroke="#C6CCD3"
              strokeWidth="1.5"
            />
            {start.layers.map((d, i) => (
              <path
                key={i}
                data-part="layer"
                d={d}
                fill={layers[i]?.fill ?? (make.springs ? "#CFD5DB" : "#BCC3CB")}
              />
            ))}
            {make.springs ? (
              <>
                <path
                  data-part="pockets"
                  d={start.pockets}
                  fill="#F7F8FA"
                  stroke="#B9C0C9"
                  strokeWidth="1.2"
                />
                <path
                  data-part="coils"
                  d={start.coils}
                  fill="none"
                  stroke="#6F7C88"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <path
                data-part="grain"
                d={start.layers.at(-1)}
                fill={`url(#grain-${id})`}
              />
            )}
            {edge ? (
              <rect
                x={WIDTH - 52}
                y="172"
                width="32"
                height="96"
                rx="4"
                fill="#EEF1F4"
                stroke="#C6CCD3"
              />
            ) : null}
            <path
              data-part="stitch"
              d={start.stitch}
              fill="none"
              stroke="#B7BEC7"
              strokeWidth="1.3"
              strokeDasharray="7 5"
            />
            <circle
              data-part="ball"
              cx={start.ball.x}
              cy={start.ball.y}
              r={BALL}
              fill={`url(#ball-${id})`}
            />
          </g>
        </svg>
        <ul
          ref={names}
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 flex flex-col",
            mirrored ? "right-(--pad) items-end" : "left-(--pad) items-start",
          )}
        >
          {/* Never seen: they give the list the width of its longest name. */}
          {[...layers.map((l) => l.name), core].map((text) => (
            <li
              key={text}
              className="invisible h-0 text-[13px] font-semibold whitespace-nowrap md:text-sm"
            >
              {text}
            </li>
          ))}
          {layers.map((l, i) => (
            <li
              key={l.name}
              className={label}
              style={top((depths[i] + depths[i + 1]) / 2)}
            >
              {l.name}
            </li>
          ))}
          {core ? (
            <li
              className={cn(
                label,
                "-mx-2.25 rounded-[3px] bg-white px-2.25 py-1.75",
              )}
              style={top(221)}
            >
              {core}
            </li>
          ) : null}
        </ul>
      </div>
      {children}
    </div>
  );
}
