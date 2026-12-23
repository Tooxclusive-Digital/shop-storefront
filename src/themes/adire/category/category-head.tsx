/** How large a name can be and still sit well: a long one is set smaller. */
const nameSize = (name: string) => {
  const word = Math.max(...name.split(/\s+/).map((w) => w.length));
  if (name.length <= 9) return "text-[60px] lg:text-[104px]";
  if (word <= 11 && name.length <= 18) return "text-[46px] lg:text-[88px]";
  return word <= 13
    ? "text-[38px] lg:text-[64px]"
    : "text-[30px] lg:text-[56px]";
};

/** The category's name, how many products it has, and the merchant's line. */
export function CategoryHead({
  name,
  count,
  description,
}: {
  name: string;
  count: number;
  description?: string | null;
}) {
  return (
    <header className="mx-auto w-full max-w-[100rem] px-4 pt-6 pb-4 md:px-8 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:px-12 lg:pt-13 lg:pb-7.5">
      <h1
        className={`min-w-0 font-heading leading-none font-normal tracking-[-0.03em] text-balance break-words ${nameSize(name)}`}
      >
        {name}
        {count > 0 ? (
          <span className="ml-2 inline-block pt-[0.2em] align-top font-sans text-[16px] leading-none tracking-normal text-muted-foreground lg:ml-3 lg:text-[24px]">
            <span className="sr-only">, </span>
            {count}
            <span className="sr-only">
              {count === 1 ? " product" : " products"}
            </span>
          </span>
        ) : null}
      </h1>
      {description ? (
        <p className="mt-3 max-w-[60ch] leading-[1.45] lg:mt-0 lg:max-w-[380px] lg:shrink-0 lg:pb-2">
          {description}
        </p>
      ) : null}
    </header>
  );
}
