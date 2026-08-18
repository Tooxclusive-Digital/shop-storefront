"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";
import type { ConciergePageConfigV1 } from "@/config/types/pages/Concierge/concierge-page.types";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().optional(),
  clientType: z.string().trim().optional(),
  message: z
    .string()
    .trim()
    .min(10, "A little more detail helps us prepare a proposal")
    .max(1000),
});

type Values = z.infer<typeof schema>;

const DEFAULT_CLIENT_TYPES = [
  { value: "individual", label: "Individual / Homeowner" },
  { value: "hospitality", label: "Hotel / Short-Let Operator" },
  { value: "event", label: "Event Planner / Stylist" },
  { value: "other", label: "Other" },
];

/**
 * Concierge enquiry form.
 *
 * Posts to LSA's own /api/mail/contact with the store host header — the same
 * transport the Contact page uses — rather than a third-party form service,
 * so enquiries land in the merchant's existing inbox and the store's own
 * spam/honeypot handling applies.
 */
export function ConciergeEnquiryForm({
  config,
}: {
  config?: ConciergePageConfigV1["enquiry"];
}) {
  const clientTypes = config?.clientTypes?.length
    ? config.clientTypes
    : DEFAULT_CLIENT_TYPES;

  const websiteRef = React.useRef<HTMLInputElement | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      clientType: "",
      message: "",
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const showErrors = form.formState.submitCount > 0;

  async function onSubmit(values: Values) {
    if (submitted) return;

    // Bots fill hidden fields; treat as success so they don't retry.
    if (websiteRef.current?.value?.trim()) {
      setSubmitted(true);
      return;
    }

    try {
      const res = await storefrontAxios.post(
        "/api/mail/contact",
        {
          name: values.name,
          email: values.email,
          phone: values.phone ?? "",
          company:
            clientTypes.find((c) => c.value === values.clientType)?.label ?? "",
          subject: "Concierge Service enquiry",
          message: values.message,
          website: websiteRef.current?.value ?? "",
        },
        { headers: { ...(await getStoreHostHeader()) } },
      );

      if (res.data?.ok === false) {
        throw new Error(res.data?.message ?? "Something went wrong.");
      }

      setSubmitted(true);
      form.reset();
    } catch (e: unknown) {
      const err = e as {
        response?: { data?: { message?: string; error?: string } };
        message?: string;
      };
      toast.error(
        err?.response?.data?.message ??
          err?.response?.data?.error ??
          err?.message ??
          "Something went wrong. Please try again.",
      );
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl bg-background p-8 text-center md:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Check className="h-6 w-6 text-primary" aria-hidden />
        </div>
        <h3 className="font-heading text-xl font-medium text-foreground">
          {config?.successTitle ?? "Thank you for reaching out"}
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {config?.successMessage ??
            "We've received your enquiry. A member of our team will be in touch within one business day to begin your consultation."}
        </p>
        <Button asChild variant="lsahome" className="mt-6">
          <Link href="/shop">Browse the Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="rounded-xl bg-background p-6 md:p-8"
      >
        {/* Honeypot — off-screen rather than display:none so bots still fill it. */}
        <div
          className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
          aria-hidden
        >
          <input
            ref={websiteRef}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Your name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="h-12"
                    placeholder="Full name"
                    autoComplete="name"
                  />
                </FormControl>
                {showErrors && <FormMessage />}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    className="h-12"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </FormControl>
                {showErrors && <FormMessage />}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">
                  Phone{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="tel"
                    className="h-12"
                    placeholder="+234"
                    autoComplete="tel"
                  />
                </FormControl>
                {showErrors && <FormMessage />}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="clientType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">I am a&hellip;</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="h-12 w-full rounded-md border-input bg-muted px-3 text-base text-foreground outline-none focus:border-foreground"
                  >
                    <option value="">Select</option>
                    {clientTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </FormControl>
                {showErrors && <FormMessage />}
              </FormItem>
            )}
          />
        </div>

        <div className="mt-5">
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">
                  Tell us about your project
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    rows={9}
                    maxLength={1000}
                    className="min-h-56 resize-y"
                    placeholder="e.g. Full bedding and bath for a 3-bedroom short-let in Lekki — queen beds in two rooms, king in the master, coordinated in warm neutrals."
                  />
                </FormControl>
                {showErrors && <FormMessage />}
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          variant="lsahome"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="mt-6 h-12! w-full"
        >
          {form.formState.isSubmitting
            ? "Sending\u2026"
            : (config?.submitLabel ?? "Send Enquiry")}
        </Button>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          {config?.footnote ??
            "We'll never share your details. Response within one business day."}
        </p>
      </form>
    </Form>
  );
}
