"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
        <h1 className="text-[22px] font-bold text-[#0d0d10]">Something went wrong</h1>
        <p className="max-w-[36ch] text-sm text-[#78787f]">
          An unexpected error occurred. You can try again, or reload the page.
        </p>
        <Button onClick={reset}>Try again</Button>
      </body>
    </html>
  );
}
