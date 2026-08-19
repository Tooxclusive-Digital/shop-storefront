import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { ImSpinner2 } from "react-icons/im";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center cursor-pointer justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:bg-primary/90 font-semibold",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-secondary text-primary-foreground hover:bg-primary-foreground hover:text-white dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-primary hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        // text-foreground, not text-secondary-foreground: on themes whose
        // secondary swatch is dark (lsahome's dark green), the paired
        // foreground token is white — which rendered white text on this
        // variant's white background, making the label invisible.
        // `foreground` is the only token that is dark on every theme
        // (15-20:1 against white); `primary` is not — andrea's is a light
        // pink that only reaches ~2.9:1 here.
        clean:
          "bg-white text-foreground border border-primary/20 hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary/40 transition-colors",
        // Top-left and bottom-right rounded, top-right and bottom-left
        // sharp — the andrea hero CTA shape. On hover the diagonal flips:
        // top-right/bottom-left become rounded, top-left/bottom-right go
        // sharp. The ! suffix beats any size variant's own radius (e.g.
        // lg's rounded-md) since tailwind-merge resolves conflicts by
        // last-class-wins.
        pill: "bg-primary text-white hover:bg-black font-semibold text-lg !rounded-tl-[15px] !rounded-tr-none !rounded-br-[15px] !rounded-bl-none hover:!rounded-tl-none hover:!rounded-tr-[15px] hover:!rounded-br-none hover:!rounded-bl-[15px]",
        // Same shape as `pill`, but black instead of the primary color —
        // for secondary CTAs sitting next to a pill button.
        pillClean:
          "bg-black text-white hover:bg-black/90 font-semibold text-lg !rounded-tl-[15px] !rounded-tr-none !rounded-br-[15px] !rounded-bl-none hover:!rounded-tl-none hover:!rounded-tr-[15px] hover:!rounded-br-none hover:!rounded-bl-[15px]",
        // lsahome's CTA shape — near-square corners (not the app-wide
        // rounded-xl default) with a solid primary fill and reliable
        // contrast text, since `clean`'s white-bg/secondary-foreground
        // text goes invisible on lsahome's config (secondaryForeground is
        // white there too, for the dark-green secondary swatch).
        lsahome:
          "!rounded-xs bg-primary text-primary-foreground hover:bg-primary/90 font-semibold",
        // Inverted lsahome CTA — for use on a primary-colored surface
        // (e.g. the fabric guide teaser's dark-green section background),
        // where the solid `lsahome` variant would blend into its own bg.
        lsahomeInverted:
          "!rounded-xs bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-semibold",
      },
      size: {
        default: "2xl:h-15 sm:h-13 h-12 px-10 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    loadingText?: string;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  isLoading = false,
  loadingText,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  const spinnerSize =
    size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <ImSpinner2 className={cn(spinnerSize, "animate-spin")} />
          <span className="opacity-70">{loadingText ?? children}</span>
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
