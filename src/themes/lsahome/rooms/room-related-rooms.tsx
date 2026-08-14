import Link from "next/link";
import Image from "next/image";
import { LSAHOME_ROOM_PAGES } from "./data/room-pages";

export function RoomRelatedRooms({ currentSlug }: { currentSlug: string }) {
  const otherRooms = Object.values(LSAHOME_ROOM_PAGES).filter(
    (r) => r.slug !== currentSlug,
  );

  if (!otherRooms.length) return null;

  return (
    <section className="w-full bg-background py-8 md:py-12">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <h2 className="mt-20 mb-6 font-heading text-2xl md:text-3xl font-semibold text-foreground text-center">
          Shop More Rooms
        </h2>

        <div
          style={{ scrollbarWidth: "none" }}
          className="mx-auto flex max-w-6xl gap-3 overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible md:gap-6"
        >
          {otherRooms.map((room) => (
            <Link
              key={room.slug}
              href={`/rooms/${room.slug}`}
              className="group relative block aspect-3/4 w-[calc(45%-0.5rem)] shrink-0 overflow-hidden sm:w-auto sm:shrink"
            >
              <Image
                src={room.hero.image.src}
                alt={room.hero.image.alt}
                fill
                sizes="(min-width: 768px) 30vw, 45vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/35" />
              <div className="absolute inset-0 flex items-end justify-center pb-4">
                <p className="text-sm font-semibold text-white sm:text-base">
                  {room.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
