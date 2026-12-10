"use client";

/**
 * A script that runs while the page is first read, before React.
 * React does not run scripts it renders, so the browser gets a plain type to skip.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
