import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const TONES = {
  navy: { icon: 'bg-navy text-white', bar: 'from-navy to-navy-royal', halo: 'bg-navy/5' },
  royal: { icon: 'bg-blue-50 text-blue-700', bar: 'from-blue-600 to-sky-400', halo: 'bg-blue-50' },
  gold: { icon: 'bg-teal-50 text-teal-700', bar: 'from-teal-600 to-emerald-400', halo: 'bg-teal-50' },
  emerald: { icon: 'bg-emerald-50 text-emerald-700', bar: 'from-emerald-600 to-teal-400', halo: 'bg-emerald-50' },
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'navy', delay = 0, loading = false, mono = true }) {
  const style = TONES[tone] || TONES.navy;
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay }}
      whileHover={{ y: -2 }}
      className="card group relative isolate overflow-hidden p-5 transition-shadow duration-200 hover:shadow-lift sm:p-6"
    >
      <span className={cn('absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r', style.bar)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute -right-8 -top-8 -z-10 h-28 w-28 rounded-full blur-2xl transition-opacity group-hover:opacity-90', style.halo)} />
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold tracking-wide text-slate-500">{label}</p>
        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-black/[0.03]', style.icon)}>
          <Icon size={20} strokeWidth={2.1} />
        </span>
      </div>
      {loading ? (
        <div className="skeleton mt-4 h-9 w-28" />
      ) : (
        <p className={cn('mt-3 truncate font-extrabold tracking-[-0.04em] text-navy', mono ? 'font-mono text-[2rem] leading-10 num' : 'font-display text-xl leading-10')}>{value}</p>
      )}
      {hint ? <p className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p> : null}
    </motion.article>
  );
}
