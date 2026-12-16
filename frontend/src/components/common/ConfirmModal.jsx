import { AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import Modal from './Modal';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} size="sm" closable={!loading}>
      <div className="flex items-start gap-4">
        <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', danger ? 'bg-red-50 text-red-600' : 'bg-gold-pale text-gold')}>
          <AlertTriangle size={22} />
        </span>
        <div>
          <h3 className="font-display text-lg font-semibold text-navy">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{message}</p>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose} disabled={loading}>Cancelar</button>
        <button type="button" className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          {loading ? 'Procesando…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
