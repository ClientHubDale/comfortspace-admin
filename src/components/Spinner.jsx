import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm font-medium text-ink-soft" role="status">
      <Loader2 className="size-5 animate-spin text-brand-600" />
      {label}
    </div>
  );
}
