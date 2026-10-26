"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import { Input } from "@/shared/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";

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
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
        {/* Signing in is a shortcut, not a step: a link beside the
            heading (the login page has Google too, and both bring the
            shopper back here), so a guest goes straight to the email
            field. */}
        {!isAuthenticated ? (
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(pathname ?? "/")}`}
            className="text-sm font-medium underline underline-offset-4"
          >
            Log in
          </Link>
        ) : null}
      </div>

      {isAuthenticated && userEmail ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
          <span className="min-w-0">
            <span className="font-medium">
              {session.user?.name ?? userEmail}
            </span>
            {session.user?.name ? (
              <span className="text-muted-foreground"> · {userEmail}</span>
            ) : null}
          </span>
          <Link href="/account" className="underline underline-offset-4">
            Manage account
          </Link>
        </div>
      ) : (
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium">Email</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        control={form.control}
        name="marketingOptIn"
        render={({ field }) => (
          <FormItem className="flex min-h-11 flex-row items-center gap-2.5">
            <FormControl>
              <input
                type="checkbox"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                className="size-4 accent-foreground"
              />
            </FormControl>
            <FormLabel className="text-sm font-normal">
              Email me with news and offers
            </FormLabel>
          </FormItem>
        )}
      />
    </section>
  );
}
