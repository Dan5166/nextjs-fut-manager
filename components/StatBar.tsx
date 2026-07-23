export default function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid grid-cols-[110px_1fr_28px] items-center gap-2 text-xs py-1">
      <span className="text-emerald-200/60">{label}</span>
      <span className="h-2 rounded bg-emerald-950 border border-emerald-900 overflow-hidden">
        <span className="block h-full bg-gradient-to-r from-amber-600 to-amber-400" style={{ width: `${value}%` }} />
      </span>
      <span className="font-mono text-right text-emerald-50">{value}</span>
    </div>
  );
}
