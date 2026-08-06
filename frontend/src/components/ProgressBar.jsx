export default function ProgressBar({ percent = 0, label, size = 'md' }) {
  const clamped = Math.min(100, Math.max(0, percent));
  const height = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
          <span>{label}</span>
          <span className="font-medium text-slate-300">{clamped}%</span>
        </div>
      )}
      <div className={`w-full ${height} overflow-hidden rounded-full bg-slate-800`}>
        <div
          className={`${height} rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all duration-500`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
