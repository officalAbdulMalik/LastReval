"use client";

import { useEffect } from "react";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    // Keep the technical details in the console only; the user sees a friendly message.
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pt-24 pb-24 text-center md:pt-36">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Something went wrong</h1>
      <p className="max-w-md text-lg text-bright">We couldn’t load this page. Please try again.</p>
      <button
        type="button"
        onClick={retry}
        className="h-14 rounded-full bg-accent px-7 text-lg font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Try again
      </button>
    </main>
  );
}
