interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = '處理中...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-[var(--card-border)] border-t-[var(--fg)] rounded-full animate-spin" />
      <p className="mt-4 text-[12px] text-[var(--muted)]">{message}</p>
    </div>
  );
}
