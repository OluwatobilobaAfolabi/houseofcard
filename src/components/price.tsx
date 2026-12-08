import { naira } from "@/lib/money";

/** The naira sign is set in its own font, because the display font does not include it. */
export function Price({ amount }: { amount: number }) {
  const text = naira(amount);
  return <span className="whitespace-nowrap"><span className="font-naira">{text[0]}</span>{text.slice(1)}</span>;
}
