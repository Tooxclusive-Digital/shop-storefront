import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { listBlogPostsPublic } from "@/features/Blog/actions/blog";
import { BlogListRenderer } from "@/features/Blog/ui/bloglist/blog-list-renderer";
import Pagination from "@/shared/ui/pagination";
import { BlogEmptyState } from "@/features/Blog/ui/blog-empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.blog?.seo ?? {
      title: "Blog",
      description: "Read the latest articles, insights, and guides.",
    },
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const config = await getStorefrontConfig();
  const resolvedSearchParams = await searchParams;

  const currentPage = Math.max(
    1,
    Number(resolvedSearchParams?.page ?? "1") || 1
  );
  const limit = 6;

  // ✅ paginated response (after backend change)
  const { items, totalPages } = await listBlogPostsPublic({
    page: currentPage,
    limit,
  });

  // Your config uses pages.blog.version ("V1" | "V2")
  const variant = (config.pages?.blog?.listVariant ?? "V1") as "V1" | "V2";

  // The heading is NOT seo.title: that is written for a browser tab and
  // search results, so it carries the store name ("Blog | LSA Home") and
  // rendered on the page as "Blog | LSA Home" above a paragraph that
  // named the store again. Page copy comes from `heading`/`subheading`
  // when configured, falling back to a plain label.
  const heading = config.pages?.blog?.heading ?? "Journal";
  const subheading = config.pages?.blog?.subheading;

  return (
    <main className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <header className="mb-10">
          <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
            {heading}
          </h1>
          {subheading ? (
            <p className="mt-3 max-w-2xl text-base text-muted-foreground">
              {subheading}
            </p>
          ) : null}
        </header>

        {items.length ? (
          <>
            <BlogListRenderer variant={variant} posts={items} />

            {totalPages > 1 ? (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/blog"
              />
            ) : null}
          </>
        ) : (
          <BlogEmptyState />
        )}
      </div>
    </main>
  );
}
