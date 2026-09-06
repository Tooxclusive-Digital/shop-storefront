"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { GoogleSignInButton } from "@/features/Account/login/ui/google-sign-in-button";

import { Input } from "@/shared/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/ui/form";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { CheckoutStepHeading } from "./checkout-step-heading";

interface CheckoutContactSectionProps {
  form: CheckoutFormInstance;
}

export function CheckoutContactSection({ form }: CheckoutContactSectionProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const userEmail = session?.user?.email ?? "";

  // If the user is logged in, keep the form's email in sync with session
  useEffect(() => {
    if (isAuthenticated && userEmail) {
      form.setValue("email", userEmail, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: true,
      });
    }
  }, [isAuthenticated, userEmail, form]);

  return (
    <section className="space-y-4 bg-white p-4 md:p-6 mb-6">
      <CheckoutStepHeading
        step={1}
        title="Contact"
        action={
          !isAuthenticated && (
            <Link
              href="/account/login"
              className="text-sm underline underline-offset-4"
            >
              Sign in
            </Link>
          )
        }
      />

      {/* Signed-out guests get a sign-in link, nothing more. The full
          contact block — email field, Google button, divider, marketing
          checkbox — took a screen of space to collect one address that
          now lives with the rest of the delivery details. */}
      {isAuthenticated ? (
        <div className="space-y-2 text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              Signed in as
            </span>
            <span className="font-medium">
              {session.user?.name ?? userEmail}
            </span>
            {userEmail && (
              <span className="text-xs text-muted-foreground">{userEmail}</span>
            )}
          </div>

          <Link
            href="/account"
            className="text-xs underline underline-offset-4"
          >
            Manage account details
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={`/account/login?next=${encodeURIComponent(pathname ?? "/")}`}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Log in
            </Link>{" "}
            to check out faster.
          </p>

          {/* Kept: it fills the email and address in one tap, which is the
              whole reason a guest would sign in here. */}
          <GoogleSignInButton next={pathname ?? "/"} />
        </div>
      )}
    </section>
  );
}
