type Props = {
  label: string;
  value: number | string;
};

export function SummaryStat({ label, value }: Props) {
  return (
    <div className="bg-white border border-stone-200 rounded-sm p-4">
      <div className="font-display text-3xl text-stone-900 num-tabular leading-none mb-1">
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-stone-500">
        {label}
      </div>
    </div>
  );
}
