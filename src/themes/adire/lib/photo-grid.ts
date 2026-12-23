/**
 * Where the large photos go in a category. On a laptop a large one takes
 * two columns and two rows beside four others, on the left and then on
 * the right, with two plain rows before it starts again:
 *
 *   ██ ▪ ▪     ▪ ▪ ██     ▪ ▪ ▪ ▪
 *   ██ ▪ ▪     ▪ ▪ ██     ▪ ▪ ▪ ▪
 *
 * On a phone it is one photo across the screen between rows of two.
 */
const CYCLE = 18;

export type Large = "left" | "right";

/** The large ones among `count` products, by their place in the list. */
export function largePhotos(count: number): Map<number, Large> {
  const large = new Map<number, Large>();
  // Two products look best as a pair; one, three or four take the large
  // photo and leave the rest of the row to the shop's other categories.
  if (count !== 2 && count > 0) large.set(0, "left");
  for (let start = 0; start < count; start += CYCLE) {
    if (count - start >= 5) large.set(start, "left");
    if (count - start >= 10) large.set(start + 7, "right");
  }
  return large;
}

/** How many of the last row's four columns are empty on a laptop. */
export const emptyColumns = (count: number, large: number) =>
  (4 - ((count + large * 3) % 4)) % 4;

/** Whether the last photo would sit alone in a phone's row of two. */
export const lastIsAlone = (count: number, large: Map<number, Large>) =>
  (count - large.size) % 2 === 1 && !large.has(count - 1);
