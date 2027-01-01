interface ProgressBarProps {
  label: string;
  done: number;
  total: number;
}

export default function ProgressBar({ label, done, total }: ProgressBarProps) {
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-brand-soft"
    >
      <div
        className="h-full rounded-full bg-brand"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
