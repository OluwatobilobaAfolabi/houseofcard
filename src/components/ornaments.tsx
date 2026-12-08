import { Suit } from "./icons";

export function SuitDivider() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3.5 text-gold-line">
      <span className="h-px w-16 bg-linear-to-r from-transparent to-gold-line" />
      <Suit name="spade" />
      <span className="h-px w-16 bg-linear-to-l from-transparent to-gold-line" />
    </div>
  );
}

export function LineLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="label flex flex-wrap items-center gap-3.5">
      <span aria-hidden="true" className="h-px w-12 bg-gold-line" />
      {children}
    </p>
  );
}
