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

      {/* If user is authenticated, show their details instead of the full form */}
      {isAuthenticated ? (
        <div className="space-y-2 text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs uppercase tracking-wide">
              Signed in as
            </span>
            <span className="font-medium">
              {session.user?.name ?? userEmail}
            </span>
            {userEmail && (
              <span className="text-xs text-muted-foreground">{userEmail}</span>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            We&apos;ll use this email to send order updates.
          </p>

          <Link
            href="/account"
            className="text-xs underline underline-offset-4"
          >
            Manage account details
          </Link>
        </div>
      ) : (
        // Guest: show full contact form
        <div className="space-y-3">
          <FormField
            control={form.control}
            name="email"
            // No `rules` here: the schema already requires this, and
            // exempts WhatsApp checkout, where the customer is reached on
            // their phone instead. A field-level rule ignored that
            // exemption and demanded an email the order did not need.

            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  {/* type="email", not "text" — it brings up the right
                      keyboard on a phone and lets the browser autofill
                      and validate. The label used to read "Email or
                      mobile phone number" while the schema required a
                      valid email, so anyone who took it at its word and
                      typed a phone number was told their phone was not a
                      valid email address. */}
                  <Input type="email" autoComplete="email" {...field} />
                </FormControl>
                <FormMessage />
                <p className="mt-1 text-xs text-muted-foreground">
                  We&apos;ll send your order confirmation and receipt here.
                </p>
              </FormItem>
            )}
          />

          <div className="flex items-center gap-3 py-1">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* returns to this checkout with the session (and email) in place */}
          <GoogleSignInButton next={pathname ?? "/"} />

          <FormField
            control={form.control}
            name="marketingOptIn"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center gap-2 space-y-0">
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                </FormControl>
                <FormLabel className="text-sm font-normal">
                  Email me with news and offers
                </FormLabel>
              </FormItem>
            )}
          />
        </div>
      )}
    </section>
  );
}
