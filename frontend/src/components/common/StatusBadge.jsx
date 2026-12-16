import { cn } from '../../utils/cn';
import { ESTADO_LABEL } from '../../utils/labels';

const STYLES = {
  REGISTRADA: { box: 'bg-sky-50 text-sky-800 ring-sky-200', dot: 'bg-sky-500' },
  VERIFICADA: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  ANULADA: { box: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
  ACTIVA: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  CERRADA: { box: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
  true: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  false: { box: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
};

export default function StatusBadge({ value, className }) {
  const key = String(value);
  const label = typeof value === 'boolean'
    ? (value ? 'Activo' : 'Inactivo')
    : (ESTADO_LABEL[key] || key);
  const style = STYLES[key] || STYLES.CERRADA;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', style.box, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {label}
    </span>
  );
}
