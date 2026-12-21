interface LoaderProps {
  label?: string;
}

// Accessible loading indicator announced to screen readers
export function Loader({ label = "Loading..." }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}