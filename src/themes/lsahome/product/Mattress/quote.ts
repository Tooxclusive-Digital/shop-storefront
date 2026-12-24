import { curly } from "../facts/lines";

/** Its first line, large, when it's short enough to be; then the rest. */
export function split(text: string) {
  const [first = "", ...rest] = curly(text)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (first.length <= 130) return { lead: first, rest };
  const m = /^(.{20,130}?[.!?])\s+(?=\S)/.exec(first);
  return m
    ? { lead: m[1], rest: [first.slice(m[0].length), ...rest] }
    : { lead: "", rest: [first, ...rest] };
}
