import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarRange,
  Check,
  Clock3,
  FileCheck2,
  GraduationCap,
  IdCard,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserRound,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import InstitutionalLogo from '../../components/common/InstitutionalLogo';
import ConstanciaModal from '../../components/common/ConstanciaModal';
import InstitutionAutocomplete from '../../components/common/InstitutionAutocomplete';
import { VerifiedSeal, WhatsAppIcon } from '../../components/common/Icons';
import { errorMessage } from '../../services/apiClient';
import * as publicApi from '../../services/publicInscripcionService';
import { mensajeCelular } from '../../utils/celular';
import { cn } from '../../utils/cn';
import { fechaCorta } from '../../utils/format';

const BENEFICIOS = [
  { icon: Zap, titulo: 'Registro en minutos', texto: 'Sin papeleo ni colas: todo desde tu celular.' },
  { icon: ShieldCheck, titulo: 'Identidad validada', texto: 'Tus nombres se recuperan desde RENIEC.' },
  { icon: FileCheck2, titulo: 'Constancia inmediata', texto: 'Recibe tu código y imprímelo al instante.' },
];

const PASOS = [
  { titulo: 'Ingresa tu DNI', texto: 'Los 8 dígitos de tu documento.' },
  { titulo: 'Validamos tu identidad', texto: 'Consulta automática a RENIEC.' },
  { titulo: 'Elige tu programa', texto: 'Completa la ficha y regístrate.' },
];

const inicial = { dni: '', nombres: '', apellidos: '', institucionEducativaId: '', celular: '', programaId: '' };

function lanzarConfetti() {
  const colors = ['#D97706', '#F59E0B', '#1D4ED8', '#0B1F3A', '#FEF3C7'];
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors }), 350);
}

export default function InscripcionPublicaPage() {
  const [form, setForm] = useState(inicial);
  const [programas, setProgramas] = useState([]);
  const [convocatoria, setConvocatoria] = useState(null);
  const [convocatoriaLista, setConvocatoriaLista] = useState(false);
  const [consulta, setConsulta] = useState('idle');
  const [mensajeIdentidad, setMensajeIdentidad] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [constancia, setConstancia] = useState(null);
  const [institucionSeleccionada, setInstitucionSeleccionada] = useState(null);
  const [reinicioInstitucion, setReinicioInstitucion] = useState(0);
  const dniRef = useRef(null);

  useEffect(() => {
    publicApi.listarProgramas()
      .then(setProgramas)
      .catch((error) => toast.error(errorMessage(error, 'No se pudieron cargar los programas.')));
    publicApi.obtenerConvocatoria()
      .then(setConvocatoria)
      .catch(() => setConvocatoria(null))
      .finally(() => setConvocatoriaLista(true));
  }, []);

  useEffect(() => {
    if (!/^\d{8}$/.test(form.dni)) {
      setConsulta('idle');
      setMensajeIdentidad('');
      return undefined;
    }
    let activo = true;
    setConsulta('loading');
    publicApi.consultarDni(form.dni)
      .then((data) => {
        if (!activo) return;
        setForm((prev) => ({ ...prev, nombres: data.nombres, apellidos: data.apellidos }));
        setConsulta('ok');
        setMensajeIdentidad(data.mensaje);
      })
      .catch((error) => {
        if (!activo) return;
        setForm((prev) => ({ ...prev, nombres: '', apellidos: '' }));
        setConsulta('error');
        setMensajeIdentidad(errorMessage(error, 'No se pudo consultar RENIEC.'));
      });
    return () => {
      activo = false;
    };
  }, [form.dni]);

  const pasoActual = useMemo(() => {
    if (consulta !== 'ok') return form.dni.length === 8 ? 1 : 0;
    return form.programaId ? 3 : 2;
  }, [consulta, form.dni, form.programaId]);

  function setCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function nuevaInscripcion() {
    setConstancia(null);
    setForm(inicial);
    setInstitucionSeleccionada(null);
    setReinicioInstitucion((current) => current + 1);
    setConsulta('idle');
    setTimeout(() => dniRef.current?.focus(), 150);
  }

  async function onSubmit(event) {
    event.preventDefault();
    const errorCelular = mensajeCelular(form.celular);
    if (!institucionSeleccionada || !form.institucionEducativaId) {
      toast.error('Selecciona una institución educativa de los resultados del catálogo.');
      return;
    }
    if (consulta !== 'ok') {
      toast.error('Primero debes validar tu identidad mediante la consulta de DNI.');
      return;
    }
    if (errorCelular) {
      toast.error(errorCelular);
      return;
    }
    setEnviando(true);
    try {
      const creada = await publicApi.registrar({
        ...form,
        institucionEducativaId: Number(form.institucionEducativaId),
        programaId: Number(form.programaId),
      });
      setConstancia(creada);
      lanzarConfetti();
      toast.success(`Inscripción ${creada.codigo} registrada.`);
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo registrar la inscripción.'));
    } finally {
      setEnviando(false);
    }
  }

  const bloqueado = consulta === 'ok';
  const sinConvocatoria = convocatoriaLista && !convocatoria;

  return (
    <div className="min-h-screen bg-[#F4F7FA] bg-[url('/images/pattern-grid.svg')]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_22px_rgba(15,35,55,0.045)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <InstitutionalLogo className="h-12 w-12 rounded-2xl bg-white p-0.5 shadow-sm ring-1 ring-teal-100" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">IESTP</p>
            <p className="truncate font-display text-sm font-bold text-navy sm:text-base">Andrés Avelino Cáceres Dorregaray</p>
          </div>
          <span className="ml-auto hidden items-center gap-2 rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white sm:inline-flex">
            <span className="h-2 w-2 animate-pulse-ring rounded-full bg-gold-soft" />
            {convocatoria?.nombre || 'CNA 2026-I'}
          </span>
          <Link to="/login" className="btn-primary ml-auto !py-2 sm:ml-0">
            <Lock size={15} /> <span className="hidden sm:inline">Acceso Administrativo</span><span className="sm:hidden">Acceso</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1360px] gap-7 px-4 py-6 sm:px-6 sm:py-9 xl:grid-cols-[0.94fr_1.06fr] xl:gap-10 xl:py-11">
        <section className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-navy-deep via-navy to-[#174B67] text-white shadow-[0_24px_60px_rgba(11,31,51,0.18)] ring-1 ring-white/10"
          >
            <img src="/images/hero-campus.svg" alt="Ilustración del campus del instituto" className="h-48 w-full object-cover opacity-90 sm:h-60" />
            <div className="absolute inset-0 bg-gradient-to-b from-navy/5 via-navy/15 to-navy" />
            <div className="relative -mt-20 px-6 pb-8 sm:-mt-24 sm:px-9 sm:pb-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40">
                <Sparkles size={13} /> Inscripciones abiertas
              </span>
              <h1 className="mt-4 max-w-xl font-display text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-[2.65rem]">
                Centro de Nivelación <span className="text-gold-soft">Académica</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-100/80 sm:text-[15px]">
                Regístrate como postulante a los programas de estudio del instituto. Valida tu DNI, elige tu carrera y obtén tu constancia digital.
              </p>
              {convocatoria ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85 num">
                  <CalendarRange size={14} className="text-gold-soft" />
                  {convocatoria.nombre}: del {fechaCorta(convocatoria.fechaInicio)} al {fechaCorta(convocatoria.fechaFin)}
                </p>
              ) : null}
            </div>
          </motion.div>

          <div className="grid gap-3 sm:grid-cols-3">
            {BENEFICIOS.map((b, i) => (
              <motion.div
                key={b.titulo}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_8px_24px_rgba(15,35,55,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(15,35,55,0.07)]"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-pale text-gold"><b.icon size={18} /></span>
                <p className="mt-3 text-sm font-bold text-navy">{b.titulo}</p>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">{b.texto}</p>
              </motion.div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(15,35,55,0.04)] sm:p-6">
            <p className="eyebrow">¿Cómo inscribirte?</p>
            <ol className="mt-4 space-y-0">
              {PASOS.map((paso, i) => {
                const hecho = pasoActual > i;
                const activo = pasoActual === i;
                return (
                  <li key={paso.titulo} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < PASOS.length - 1 ? (
                      <span className={cn('absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5 transition-colors', hecho ? 'bg-emerald-400' : 'bg-line')} />
                    ) : null}
                    <span
                      className={cn(
                        'relative grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-sm font-bold transition-all',
                        hecho && 'bg-emerald-500 text-white',
                        activo && 'bg-gold text-white ring-4 ring-gold-pale',
                        !hecho && !activo && 'bg-slate-100 text-slate-400',
                      )}
                    >
                      {hecho ? <Check size={17} strokeWidth={3} /> : i + 1}
                    </span>
                    <div className="pt-1">
                      <p className={cn('text-sm font-bold', hecho || activo ? 'text-navy' : 'text-slate-400')}>{paso.titulo}</p>
                      <p className="text-xs text-slate-500">{paso.texto}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(15,35,55,0.04)] sm:flex-row sm:items-center sm:p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold-soft"><Building2 size={20} /></span>
            <div className="flex-1">
              <p className="text-sm font-bold text-navy">Canales de atención</p>
              <p className="text-xs leading-5 text-slate-500">
                Secretaría académica del instituto, en horario de oficina. Los canales oficiales y el cronograma se publican en la convocatoria vigente.
              </p>
            </div>
            <div className="flex gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-700"><WhatsAppIcon size={14} /> WhatsApp</span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-sky-700"><Clock3 size={14} /> Presencial</span>
            </div>
          </div>
        </section>

        <section>
          <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-[0_24px_64px_rgba(15,35,55,0.09)] sm:p-8 xl:sticky xl:top-24"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-blue-500 to-teal-400" />
            <div className="mb-6">
              <p className="eyebrow">Ficha de inscripción</p>
              <h2 className="mt-1 font-display text-[1.65rem] font-extrabold tracking-tight text-navy">Datos del postulante</h2>
              <p className="mt-1 text-sm text-slate-500">Todos los campos son obligatorios.</p>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="label !mb-0">DNI del postulante</span>
                <span className={cn('font-mono text-xs font-semibold num', form.dni.length === 8 ? 'text-emerald-600' : 'text-slate-400')}>
                  {form.dni.length}/8
                </span>
              </div>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
                <input
                  ref={dniRef}
                  className={cn(
                    'w-full rounded-2xl border-2 bg-slate-50/70 py-4 pl-14 pr-40 font-mono text-2xl font-bold tracking-[0.3em] text-navy outline-none transition placeholder:tracking-normal placeholder:text-slate-300 focus:bg-white num',
                    consulta === 'ok' && 'border-emerald-400 bg-emerald-50/40',
                    consulta === 'error' && 'border-red-300',
                    consulta !== 'ok' && consulta !== 'error' && 'border-line focus:border-navy-royal focus:ring-4 focus:ring-navy-royal/10',
                  )}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={8}
                  placeholder="00000000"
                  aria-label="DNI"
                  value={form.dni}
                  onChange={(event) => setCampo('dni', event.target.value.replace(/\D/g, '').slice(0, 8))}
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  <AnimatePresence mode="wait">
                    {consulta === 'loading' ? (
                      <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1.5 text-xs font-semibold text-navy">
                        <Loader2 size={14} className="animate-spin" /> Consultando
                      </motion.span>
                    ) : null}
                    {consulta === 'ok' ? (
                      <motion.span key="o" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                        <VerifiedSeal size={15} /> Verificado RENIEC
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
              </div>
            </div>

            <AnimatePresence>
              {consulta === 'error' ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div role="alert" className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">No pudimos validar este DNI</p>
                      <p className="text-red-700/90">{mensajeIdentidad} Revisa el DNI e inténtalo nuevamente. Para registrar la ficha es necesario validar la identidad.</p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="grid gap-4 sm:grid-cols-2">
              <NameField label="Nombres" value={form.nombres} loading={consulta === 'loading'} locked={bloqueado} onChange={(v) => setCampo('nombres', v)} />
              <NameField label="Apellidos" value={form.apellidos} loading={consulta === 'loading'} locked={bloqueado} onChange={(v) => setCampo('apellidos', v)} />
            </div>

            <div className="mt-4">
              <InstitutionAutocomplete
                key={reinicioInstitucion}
                selectedInstitution={institucionSeleccionada}
                onSelect={(item) => {
                  setInstitucionSeleccionada(item);
                  setCampo('institucionEducativaId', item ? String(item.id) : '');
                }}
                required
                id="institucion-educativa-postulante"
              />
            </div>

            <label className="mt-4 block">
              <span className="label">Celular (WhatsApp)</span>
              <div className="flex rounded-2xl border border-slate-200 bg-slate-50/60 transition focus-within:border-teal-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-teal-500/10 hover:border-slate-300">
                <span className="flex items-center gap-1.5 border-r border-line px-3 font-mono text-sm font-semibold text-slate-600 num">
                  <WhatsAppIcon size={17} className="text-emerald-500" /> +51
                </span>
                <input
                  className="w-full rounded-r-2xl bg-transparent px-3.5 py-3.5 font-mono text-sm tracking-wider text-slate-800 outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 num"
                  inputMode="numeric"
                  maxLength={9}
                  placeholder="9 dígitos, inicia con 9"
                  value={form.celular}
                  onChange={(e) => setCampo('celular', e.target.value.replace(/\D/g, '').slice(0, 9))}
                  aria-invalid={Boolean(form.celular.length === 9 && mensajeCelular(form.celular))}
                  required
                />
              </div>
              {form.celular.length === 9 && mensajeCelular(form.celular) ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{mensajeCelular(form.celular)}</p>
              ) : null}
            </label>

            <label className="mt-4 block">
              <span className="mb-1.5 flex items-center justify-between">
                <span className="label !mb-0">Programa de estudio</span>
                <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[11px] font-semibold text-navy num">{programas.length} disponibles</span>
              </span>
              <div className="relative">
                <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select className="field appearance-none" value={form.programaId} onChange={(e) => setCampo('programaId', e.target.value)} required>
                  <option value="">Selecciona tu carrera</option>
                  {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
            </label>

            {sinConvocatoria ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <AlertCircle size={16} /> No hay una convocatoria activa en este momento.
              </div>
            ) : null}

            <motion.button
              whileTap={{ scale: 0.98 }}
              className="btn-gold mt-7 w-full !rounded-2xl !py-4 text-[15px] shadow-[0_10px_22px_rgba(15,139,141,0.18)]"
              type="submit"
              disabled={enviando || sinConvocatoria || !institucionSeleccionada || consulta !== 'ok'}
            >
              {enviando ? <Loader2 className="animate-spin" size={19} /> : <BadgeCheck size={19} />}
              {enviando ? 'Registrando…' : 'Registrar inscripción'}
              {!enviando ? <ArrowRight size={18} /> : null}
            </motion.button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
              <ShieldCheck size={13} /> Tus datos se usan solo para el proceso de admisión del CNA.
            </p>
          </motion.form>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} IESTP &quot;Andrés Avelino Cáceres Dorregaray&quot; · Centro de Nivelación Académica
      </footer>

      <ConstanciaModal open={Boolean(constancia)} inscripcion={constancia} onClose={nuevaInscripcion} onNueva={nuevaInscripcion} />
    </div>
  );
}

function NameField({ label, value, loading, locked, onChange }) {
  return (
    <label className="block">
      <span className="label flex items-center gap-1.5">
        {label}
        {locked ? <Lock size={12} className="text-emerald-600" /> : null}
      </span>
      <div className="relative">
        <UserRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400" size={18} />
        {loading ? (
          <div className="skeleton h-[46px] w-full rounded-xl" />
        ) : (
          <input
            className={cn('field', locked && '!border-emerald-200 !bg-emerald-50/50 font-semibold text-navy')}
            value={value}
            readOnly={locked}
            onChange={(e) => onChange(e.target.value)}
            required
            maxLength={120}
          />
        )}
      </div>
    </label>
  );
}
