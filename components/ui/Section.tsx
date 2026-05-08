import type { ReactNode } from "react";

type Props = {
  title: string;
  eyebrow: string;
  hint?: string;
  children: ReactNode;
};

export function Section({ title, eyebrow, hint, children }: Props) {
  return (
    <section className="mb-8">
      <div className="flex items-baseline gap-3 mb-1">
        <span className="font-mono text-[10px] text-amber-700 num-tabular">
          {eyebrow}
        </span>
        <h3 className="font-display text-xl text-stone-900">{title}</h3>
      </div>
      {hint && <p className="text-sm text-stone-500 mb-4 ml-7">{hint}</p>}
      <div className="ml-7">{children}</div>
    </section>
  );
}
