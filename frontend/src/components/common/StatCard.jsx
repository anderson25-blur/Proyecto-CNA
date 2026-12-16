import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const TONES = {
  navy: { icon: 'bg-navy text-white', bar: 'from-navy to-navy-royal' },
  royal: { icon: 'bg-navy-royal/10 text-navy-royal', bar: 'from-navy-royal to-sky-400' },
  gold: { icon: 'bg-gold-pale text-gold', bar: 'from-gold to-gold-soft' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', bar: 'from-emerald-500 to-emerald-300' },
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'navy', delay = 0, loading = false, mono = true }) {
  const style = TONES[tone] || TONES.navy;
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3 }}
      className="card relative overflow-hidden p-5"
    >
      <span className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', style.bar)} />
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', style.icon)}>
          <Icon size={19} />
        </span>
      </div>
      {loading ? (
        <div className="skeleton mt-3 h-9 w-24" />
      ) : (
        <p className={cn('mt-2 truncate font-bold text-navy', mono ? 'font-mono text-3xl num' : 'font-display text-xl leading-9')}>{value}</p>
      )}
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </motion.article>
  );
}
