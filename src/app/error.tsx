"use client";

import { useEffect } from "react";
import { LoadError } from "@/components/status/load-error";

/** Shown instead of a page that could not be built, e.g. the server was too busy to check the sign-in. */
export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      className="bg-enamel flex flex-1 items-center justify-center px-5 py-16"
    >
      <div className="w-full max-w-lg">
        <h1 className="font-display text-ink-950 mb-4 text-3xl font-semibold">
          This page didn&apos;t load
        </h1>
        <LoadError what="this page" onRetry={retry} />
      </div>
    </main>
  );
}
