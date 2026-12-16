import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Printer, RotateCcw, X } from 'lucide-react';
import InstitutionalLogo from './InstitutionalLogo';
import StatusBadge from './StatusBadge';
import { VerifiedSeal } from './Icons';

export default function ConstanciaModal({ open, inscripcion, onClose, onNueva }) {
  return (
    <AnimatePresence>
      {open && inscripcion ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-deep/65 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.article
            id="constancia-print"
            role="dialog"
            aria-modal="true"
            aria-label="Constancia de inscripción"
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-lift"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className="h-2 bg-gradient-to-r from-gold via-gold-soft to-gold" />
            <header className="flex items-center gap-4 bg-navy px-8 py-6 text-white">
              <InstitutionalLogo className="h-16 w-16 rounded-full bg-white p-1" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-soft">IESTP · Centro de Nivelación Académica</p>
                <h3 className="font-display text-lg font-semibold leading-tight sm:text-xl">
                  &quot;Andrés Avelino Cáceres Dorregaray&quot;
                </h3>
              </div>
              <button type="button" className="no-print rounded-lg p-1.5 text-white/80 hover:bg-white/10" onClick={onClose} aria-label="Cerrar">
                <X size={18} />
              </button>
            </header>

            <div className="relative px-8 py-7">
              <img src="/images/logo-cna.svg" alt="" className="pointer-events-none absolute right-6 top-6 h-44 w-44 opacity-[0.05]" />
              <div className="flex flex-col items-center text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
                  <CheckCircle2 size={30} />
                </span>
                <p className="eyebrow mt-4">Constancia de inscripción</p>
                <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-navy num">{inscripcion.codigo}</p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge value={inscripcion.estado} />
                  <span className="text-xs text-slate-500 num">Emitida el {inscripcion.fecha}</span>
                </div>
              </div>

              <dl className="mt-7 grid gap-x-8 gap-y-4 border-y border-dashed border-line py-6 text-sm sm:grid-cols-2">
                <Item label="Apellidos y nombres" value={`${inscripcion.apellidos}, ${inscripcion.nombres}`} wide />
                <Item label="DNI" value={inscripcion.dni} mono />
                <Item label="Celular" value={inscripcion.celular} mono />
                <Item label="Colegio de procedencia" value={inscripcion.colegio} wide />
                <Item label="Programa de estudio" value={inscripcion.programa} />
                <Item label="Convocatoria" value={inscripcion.convocatoria} />
              </dl>

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-gold-pale/60 px-4 py-3 text-xs leading-5 text-amber-900">
                <VerifiedSeal size={18} className="mt-0.5 shrink-0 text-gold" />
                <p>
                  Identidad validada con RENIEC al momento del registro. Conserve este código: el personal del CNA lo utilizará
                  para verificar su inscripción y comunicarse con usted.
                </p>
              </div>

              <div className="mt-10 hidden grid-cols-2 gap-10 text-center text-xs text-slate-500 print:grid">
                <div className="border-t border-slate-400 pt-2">Firma del postulante</div>
                <div className="border-t border-slate-400 pt-2">Sello CNA</div>
              </div>
            </div>

            <footer className="no-print flex flex-col-reverse gap-2 border-t border-line bg-mist px-8 py-4 sm:flex-row sm:justify-end">
              <button type="button" className="btn-ghost" onClick={onNueva || onClose}>
                <RotateCcw size={16} /> Nueva inscripción
              </button>
              <button type="button" className="btn-gold" onClick={() => window.print()}>
                <Printer size={16} /> Imprimir constancia
              </button>
            </footer>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Item({ label, value, mono = false, wide = false }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className={mono ? 'mt-0.5 font-mono font-semibold text-navy num' : 'mt-0.5 font-semibold text-navy'}>{value}</dd>
    </div>
  );
}
