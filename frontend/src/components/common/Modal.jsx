import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  size = 'md',
  children,
  footer,
  className,
  closable = true,
}) {
  useEffect(() => {
    if (!open || !closable) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closable, onClose]);

  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl' };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="no-print fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-deep/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={closable ? onClose : undefined}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            className={cn('w-full overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_24px_80px_rgba(8,30,50,0.22)]', widths[size], className)}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            {title ? (
              <div className="flex items-start gap-3 border-b border-line bg-gradient-to-r from-slate-50 to-white px-6 py-5">
                {Icon ? (
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                    <Icon size={18} />
                  </span>
                ) : null}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-navy">{title}</h3>
                  {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
                </div>
                {closable ? (
                  <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label="Cerrar">
                    <X size={18} />
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className="px-6 py-6">{children}</div>
            {footer ? <div className="flex justify-end gap-2 border-t border-line bg-slate-50/80 px-6 py-4">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
