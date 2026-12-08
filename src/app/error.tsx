"use client";

import { site } from "@/content/site";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="section-x flex min-h-dvh flex-col items-center justify-center gap-6 text-center">
      <h1 className="h2 gold-text">Something went wrong.</h1>
      <p className="max-w-md text-[17px] leading-[1.7] text-cream-2">Please try again. If it keeps happening, email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      <button type="button" onClick={reset} className="btn btn-gold">Try again</button>
    </main>
  );
}
