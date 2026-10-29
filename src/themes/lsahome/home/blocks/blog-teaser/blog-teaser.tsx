import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogTeaserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { listBlogPostsPublic } from "@/features/Blog/actions/blog";

function fmtDate(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

/**
 * The store's newest posts, one per column. The section's words (eyebrow,
 * title, link) come from the theme config; its `items` are demo posts and
 * aren't shown. With no posts yet, the section stays hidden.
 */
export async function BlogTeaserSection({
  config,
}: {
  config: BlogTeaserSectionV1;
}) {
  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 3;
  const { items: posts } = await listBlogPostsPublic({
    page: 1,
    limit: columns,
  });
  if (!posts.length) return null;

  const gridColsClass =
    columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3";

  return (
    <section
      className="w-full py-14 md:py-20"
      style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
    >
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            {config.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
                {config.eyebrow}
              </p>
            ) : null}
            {config.title ? (
              <h2 className="font-heading text-2xl md:text-5xl font-semibold text-foreground">
                {config.title}
              </h2>
            ) : null}
          </div>

          {config.ctaHref ? (
            <Link
              href={config.ctaHref}
              className="group/cta inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              {config.ctaLabel ?? "View All"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
            </Link>
          ) : null}
        </div>

        <div className={`grid gap-6 ${gridColsClass}`}>
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                    alt={post.title}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : null}
              </div>

              <div className="mt-4">
                {post.publishedAt ? (
                  <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {fmtDate(post.publishedAt)}
                  </p>
                ) : null}

                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {post.title}
                </h3>
                {post.excerpt ? (
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {post.excerpt}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
