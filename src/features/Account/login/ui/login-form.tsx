"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Button } from "@/shared/ui/button";
import { GoogleSignInButton } from "./google-sign-in-button";
import { safeRedirectPath } from "@/shared/utils/safe-redirect-path";
import { Input } from "@/shared/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/ui/form";

type LoginFormValues = {
  email: string;
  password: string;
};

type Props = {
  onSubmit: (values: LoginFormValues) => Promise<void> | void;
  error?: string | null;
  isSubmitting?: boolean;
};

export function LoginForm({ onSubmit, error, isSubmitting }: Props) {
  // Google sign-in returns to the same place as the password login, so a
  // shopper who came from the checkout goes back to it either way.
  const searchParams = useSearchParams();
  const next = safeRedirectPath(searchParams.get("callbackUrl"), "/account");

  const form = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          rules={{ required: "Email is required" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          rules={{ required: "Password is required" }}
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Password</FormLabel>
                <Link
                  href="/account/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="current-password"
                  {...field}
                  isPassword
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button
          type="submit"
          className="w-full"
          isLoading={!!isSubmitting}
          loadingText="Signing in..."
        >
          Sign in
        </Button>

        <div className="flex items-center gap-3 py-1">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <GoogleSignInButton next={next} />

        <p className="pt-2 text-center text-xs text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            Create one in seconds.
          </Link>
        </p>
      </form>
    </Form>
  );
}
