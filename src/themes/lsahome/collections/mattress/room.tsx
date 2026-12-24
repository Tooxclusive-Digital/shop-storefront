"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { BedButton } from "../../product/Mattress/hero";
import type { MattressSize } from "../../product/Mattress/mattress-sizes";
import { band, heading, smallHeading } from "../../product/Mattress/parts";

type Measured = MattressSize & { width: number; length: number };
type Room = { width: number; length: number };

const CM_IN_FOOT = 30.48;
/** What it takes to walk past a bed. */
const WALK = 2;
const LEAST = 8;
const MOST = 20;
const DOOR = 2.7;

/** 2.99 → "3 ft", 5.77 → "5 ft 9 in" */
function feet(n: number) {
  const inches = Math.round(n * 12);
  const [ft, rest] = [Math.floor(inches / 12), inches % 12];
  if (!ft) return `${rest} in`;
  return rest ? `${ft} ft ${rest} in` : `${ft} ft`;
}

/** What is left beside a bed, and at its foot, with its head to a wall. */
const around = (size: Measured, room: Room) => ({
  side: (room.width - size.width / CM_IN_FOOT) / 2,
  foot: room.length - size.length / CM_IN_FOOT,
});

function verdict(size: Measured, room: Room) {
  const { side, foot } = around(size, room);
  if (side < 0 || foot < 0) return `The ${size.name} won’t fit in this room.`;
  if (side < WALK)
    return `The ${size.name} leaves only ${feet(side)} on each side.`;
  if (foot < WALK)
    return `The ${size.name} leaves only ${feet(foot)} at the foot.`;
  return `The ${size.name} leaves ${feet(side)} on each side and ${feet(foot)} at the foot.`;
}

function biggest(sizes: Measured[], size: Measured, room: Room) {
  const [best] = sizes
    .filter((s) => {
      const { side, foot } = around(s, room);
      return side >= WALK && foot >= WALK;
    })
    .sort((a, b) => b.width * b.length - a.width * a.length);
  if (!best) return "No size leaves 2 ft to walk all the way around it here.";
  return best.value === size.value
    ? "It’s the biggest size that still leaves 2 ft to walk around it."
    : `The biggest that still leaves 2 ft to walk around it is the ${best.name}.`;
}

/** The room from above, to scale: a square of the grid is a foot. */
function Plan({ size, room }: { size: Measured; room: Room }) {
  const n = (v: number) => Math.round(v * 10) / 10;
  const k = Math.min(620 / room.width, 516 / room.length);
  const [w, h] = [room.width * k, room.length * k];
  const [x, y] = [(640 - w) / 2, (540 - h) / 2];
  const [bw, bh] = [(size.width / CM_IN_FOOT) * k, (size.length / CM_IN_FOOT) * k];
  const [bx, by] = [x + (w - bw) / 2, y + 5];
  const { side, foot } = around(size, room);
  const fits = side >= 0 && foot >= 0;
  const single = size.width < 115;
  const pillow = single ? bw - 24 : (bw - 32) / 2;
  const door = DOOR * k;
  const right = x + w - 12;
  const middle = by + bh * 0.62;
  const text = "fill-current text-[25px] font-semibold md:text-[15px]";

  let grid = "";
  for (let i = 1; i < room.width; i++)
    grid += `M${n(x + i * k)} ${n(y)}V${n(y + h)}`;
  for (let i = 1; i < room.length; i++)
    grid += `M${n(x)} ${n(y + i * k)}H${n(x + w)}`;

  return (
    <svg
      role="img"
      aria-label={`A room ${room.width} by ${room.length} feet, seen from above. ${verdict(size, room)}`}
      viewBox="0 0 640 540"
      className="block w-full text-(--sand)"
    >
      <rect
        x={n(x)}
        y={n(y)}
        width={n(w)}
        height={n(h)}
        fill="#fff"
        fillOpacity=".045"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path d={grid} stroke="currentColor" opacity=".16" />
      <path
        d={`M${n(right - door)} ${n(y + h)}H${n(right)}`}
        className="stroke-primary"
        strokeWidth="7"
      />
      <path
        d={`M${n(right)} ${n(y + h)}v${n(-door)}a${n(door)} ${n(door)} 0 0 0 ${n(-door)} ${n(door)}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".75"
      />
      <rect
        x={n(bx)}
        y={n(by)}
        width={n(bw)}
        height={n(bh)}
        rx="8"
        fill="currentColor"
        stroke="var(--tape)"
        strokeWidth="2"
      />
      {/* The cover, folded back below the pillows. */}
      <path
        d={`M${n(bx)} ${n(by + bh * 0.36)}h${n(bw)}v${n(bh * 0.64 - 8)}q0 8 -8 8h${n(16 - bw)}q-8 0 -8 -8Z`}
        fill="var(--tape)"
        opacity=".55"
      />
      {(single ? [0] : [0, 1]).map((i) => (
        <rect
          key={i}
          x={n(bx + 12 + i * (pillow + 8))}
          y={n(by + 14)}
          width={n(pillow)}
          height={n(1.25 * k)}
          rx="7"
          fill="#fff"
          stroke="var(--shelf)"
          strokeWidth="1.5"
        />
      ))}
      <text
        x="320"
        y={n(by + bh * 0.72)}
        textAnchor="middle"
        className={cn(text, "fill-foreground")}
      >
        {size.name}
      </text>
      {fits ? (
        <>
          <path
            d={`M${n(x + 6)} ${n(middle)}H${n(bx - 5)}M${n(bx + bw + 5)} ${n(middle)}H${n(x + w - 6)}M320 ${n(by + bh + 5)}V${n(y + h - 6)}`}
            stroke="var(--tape)"
            strokeWidth="2"
          />
          {[(x + bx) / 2, (x + w + bx + bw) / 2].map((at) => (
            <text
              key={at}
              x={n(at)}
              y={n(middle - 10)}
              textAnchor="middle"
              className={text}
            >
              {feet(side)}
            </text>
          ))}
          <text x="332" y={n((by + bh + y + h) / 2 + 5)} className={text}>
            {feet(foot)}
          </text>
        </>
      ) : null}
    </svg>
  );
}

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const step =
    "grid size-12 cursor-pointer place-items-center transition-colors hover:bg-white/10 disabled:cursor-default disabled:opacity-40";
  return (
    <div>
      <p className="mb-2 font-semibold">{label}</p>
      <div className="flex w-max items-center rounded-xs border-[1.5px] border-(--sand)/60">
        <button
          type="button"
          aria-label={`${label}, one foot less`}
          disabled={value <= LEAST}
          onClick={() => onChange(value - 1)}
          className={step}
        >
          <Minus aria-hidden className="size-4.5" />
        </button>
        <b
          aria-live="polite"
          className="min-w-15.5 text-center text-[17px] font-semibold tabular-nums"
        >
          {value} ft
        </b>
        <button
          type="button"
          aria-label={`${label}, one foot more`}
          disabled={value >= MOST}
          onClick={() => onChange(value + 1)}
          className={step}
        >
          <Plus aria-hidden className="size-4.5" />
        </button>
      </div>
    </div>
  );
}

/** Whether the bed fits, and what is left to walk around it. */
export function RoomPlan({
  title,
  text,
  sizes,
  size,
  onSize,
}: {
  title: string;
  text: string;
  sizes: MattressSize[];
  size: MattressSize;
  onSize: (size: MattressSize) => void;
}) {
  const [room, setRoom] = useState<Room>({ width: 12, length: 12 });
  const measured = sizes.filter((s): s is Measured => !!s.width && !!s.length);
  const shown = measured.find((s) => s.value === size.value) ?? measured[0];
  if (!shown) return null;

  const half = Math.ceil(measured.length / 2);
  const rows =
    measured.length > 6
      ? [measured.slice(0, half), measured.slice(half)]
      : [measured];

  return (
    <section
      id="room"
      style={
        {
          "--ink": "#fff",
          "--full": "var(--tape)",
          "--on-full": "var(--foreground)",
        } as React.CSSProperties
      }
      className={cn(
        band,
        "grid items-center gap-[clamp(26px,5vw,84px)] bg-primary text-primary-foreground [--cm:0.185px] md:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] md:[--cm:0.22px]",
      )}
    >
      <Plan size={shown} room={room} />
      <div>
        <h2 className={heading}>{title}</h2>
        <p className="mt-3 max-w-120 opacity-85">{text}</p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-4 md:gap-x-8.5">
          <Stepper
            label="Room width"
            value={room.width}
            onChange={(width) => setRoom({ ...room, width })}
          />
          <Stepper
            label="Room length"
            value={room.length}
            onChange={(length) => setRoom({ ...room, length })}
          />
        </div>
        <div
          role="group"
          aria-label="Choose a size"
          className="mt-6 space-y-2.5"
        >
          {rows.map((row, i) => (
            <div
              key={i}
              className="flex items-end justify-between gap-[3px] sm:justify-start sm:gap-[clamp(8px,1.25vw,20px)]"
            >
              {row.map((s) => (
                <BedButton
                  key={s.value}
                  size={s}
                  picked={s.value === shown.value}
                  dashed={around(s, room).side < WALK}
                  onPick={() => onSize(s)}
                />
              ))}
            </div>
          ))}
        </div>
        <p aria-live="polite" className={cn(smallHeading, "mt-6 max-w-130")}>
          {verdict(shown, room)}
        </p>
        <p className="mt-2 max-w-130 opacity-85">
          {biggest(measured, shown, room)} Bed frames add a little.
        </p>
      </div>
    </section>
  );
}
