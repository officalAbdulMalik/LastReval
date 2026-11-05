"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ZodError } from "zod";

import { TextField } from "@/components/ui/text-field";
import { GoogleButton } from "@/features/auth/components/google-button";
import { resetSchema, signInSchema, signUpSchema } from "@/features/auth/schemas/auth.schema";
import {
  authErrorMessage,
  resetPassword,
  signIn,
  signInWithGoogle,
  signUp,
} from "@/features/auth/services/auth.client";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "sign-up" | "reset";
type FieldErrors = Partial<Record<"displayName" | "email" | "password", string>>;

const COPY: Record<Mode, { title: string; submit: string }> = {
  "sign-in": { title: "Welcome back", submit: "Sign in" },
  "sign-up": { title: "Create your account", submit: "Create account" },
  reset: { title: "Reset your password", submit: "Send reset link" },
};

function toFieldErrors(error: ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof FieldErrors;
    result[key] ??= issue.message;
  }
  return result;
}

/** Only allow same-site relative redirects after sign-in. */
function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : ROUTES.home;
}

export function AuthForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [mode, setMode] = useState<Mode>("sign-in");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [isPending, setIsPending] = useState(false);

  const run = async (task: () => Promise<void>, onDone: () => void) => {
    setIsPending(true);
    setMessage(null);
    try {
      await task();
      onDone();
    } catch (error) {
      setMessage({ tone: "error", text: authErrorMessage(error) });
    } finally {
      setIsPending(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const schema =
      mode === "sign-up" ? signUpSchema : mode === "reset" ? resetSchema : signInSchema;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    if (mode === "reset") {
      void run(
        () => resetPassword(parsed.data.email),
        () => setMessage({ tone: "info", text: "Check your inbox for a reset link." }),
      );
      return;
    }
    const task =
      mode === "sign-up"
        ? () => signUp(signUpSchema.parse(values))
        : () => signIn(signInSchema.parse(values));
    void run(task, () => router.replace(next));
  };

  const switchTo = (target: Mode) => {
    setMode(target);
    setErrors({});
    setMessage(null);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">{COPY[mode].title}</h1>

      {mode !== "reset" ? (
        <>
          <GoogleButton
            disabled={isPending}
            onClick={() => void run(signInWithGoogle, () => router.replace(next))}
          />
          <p className="flex items-center gap-3 text-xs font-bold tracking-widest text-muted uppercase before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            or with email
          </p>
        </>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {mode === "sign-up" ? (
          <TextField
            label="Name"
            name="displayName"
            autoComplete="name"
            error={errors.displayName}
          />
        ) : null}
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
        />
        {mode !== "reset" ? (
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            error={errors.password}
          />
        ) : null}

        {message ? (
          <p
            role={message.tone === "error" ? "alert" : "status"}
            className={cn(
              "rounded-xl px-4 py-3 text-sm",
              message.tone === "error" ? "bg-danger/15 text-danger" : "bg-accent/15 text-bright",
            )}
          >
            {message.text}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="h-12 rounded-full bg-accent font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {isPending ? "Please wait…" : COPY[mode].submit}
        </button>
      </form>

      <div className="flex flex-wrap justify-between gap-3 text-sm">
        {mode === "sign-in" ? (
          <>
            <button
              type="button"
              onClick={() => switchTo("reset")}
              className="text-soft hover:text-accent"
            >
              Forgot password?
            </button>
            <button
              type="button"
              onClick={() => switchTo("sign-up")}
              className="font-semibold text-accent"
            >
              Create an account
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => switchTo("sign-in")}
            className="font-semibold text-accent"
          >
            I already have an account
          </button>
        )}
      </div>
    </div>
  );
}
