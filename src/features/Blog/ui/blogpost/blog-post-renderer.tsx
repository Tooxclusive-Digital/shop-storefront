/* eslint-disable @typescript-eslint/no-explicit-any */
import FloatingShare from "@/features/Blog/ui/FloatingShare";
import { BlogPostHero } from "@/features/Blog/ui/bloghero.tsx/blog-post-hero";
import { BlogPostHeroTwo } from "@/features/Blog/ui/bloghero.tsx/blog-post-hero-two";
import { BlogPostBody } from "@/features/Blog/ui/blogpost/blog-post-body";
import { BlogPostHeroThree } from "../bloghero.tsx/blog-post-hero-three";
import { getTheme } from "@/themes/registry";
import { themeContainerClass } from "@/themes/theme-container";

export function BlogPostRenderer({
  post,
  canonicalUrl,
  config,
}: {
  post: any;
  canonicalUrl: string;
  config: any;
}) {
  const postCfg = config?.pages?.blog?.post;
  const variant: "V1" | "V2" | "V3" = postCfg?.variant ?? "V1";

  const showShare = postCfg?.ui?.showShare !== false;

  const share = (placement: "fixed" | "inline") =>
    showShare ? (
      <FloatingShare
        title={post.title}
        url={canonicalUrl}
        summary={post.seoDescription ?? post.excerpt ?? undefined}
        tags={[]}
        offsetTop={160}
        placement={placement}
      />
    ) : null;

  // V1 lines up with the theme's header and footer: the hero spans their
  // width (its title starts at their edge) and the text is centred in it,
  // so the share bar sits beside the text instead of being fixed to the
  // window's edge over the title.
  if (variant !== "V2" && variant !== "V3") {
    const container = themeContainerClass(getTheme(config).key);
    return (
      <article>
        <BlogPostHero post={post} container={container} />
        <BlogPostBody
          html={post.content ?? ""}
          container={container}
          aside={share("inline")}
        />
      </article>
    );
  }

  const Hero = variant === "V2" ? BlogPostHeroTwo : BlogPostHeroThree;

  return (
    <article>
      {share("fixed")}
      <Hero post={post} />
      <BlogPostBody html={post.content ?? ""} />
    </article>
  );
}
