import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function Switch({ checked, onChange, label, description, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-line px-4 py-3 text-left transition hover:bg-mist disabled:opacity-60"
    >
      <span>
        <span className="block text-sm font-semibold text-slate-700">{label}</span>
        {description ? <span className="block text-xs text-slate-500">{description}</span> : null}
      </span>
      <span className={cn('flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors', checked ? 'justify-end bg-emerald-500' : 'justify-start bg-slate-300')}>
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 34 }} className="h-5 w-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}
