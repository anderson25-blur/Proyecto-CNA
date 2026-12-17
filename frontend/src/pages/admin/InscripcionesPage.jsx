import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  FilterX,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import ConfirmModal from '../../components/common/ConfirmModal';
import ConstanciaModal from '../../components/common/ConstanciaModal';
import InstitutionAutocomplete from '../../components/common/InstitutionAutocomplete';
import EmptyState from '../../components/common/EmptyState';
import { ExcelIcon, PdfIcon } from '../../components/common/Icons';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Tooltip from '../../components/common/Tooltip';
import { permissionsFor } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { errorMessage } from '../../services/apiClient';
import * as api from '../../services/adminInscripcionService';
import { mensajeCelular } from '../../utils/celular';
import { cn } from '../../utils/cn';
import { avatarTone, iniciales } from '../../utils/format';

const PAGE_SIZE = 10;
const VACIO = { nombres: '', apellidos: '', institucionEducativaId: '', celular: '', programaId: '', estado: 'REGISTRADA' };
const COLUMNAS = [
  { key: 'apellidos', label: 'Postulante', sortable: true },
  { key: 'dni', label: 'DNI', sortable: true },
  { key: 'programa', label: 'Programa' },
  { key: 'estado', label: 'Estado', sortable: true },
  { key: 'fecha', label: 'Fecha', sortable: true },
];

export default function InscripcionesPage() {
  const { user } = useAuth();
  const permisos = permissionsFor(user?.rol);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [programaId, setProgramaId] = useState('');
  const [convocatoriaId, setConvocatoriaId] = useState('');
  const [sortBy, setSortBy] = useState('fecha');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [programas, setProgramas] = useState([]);
  const [convocatorias, setConvocatorias] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [constancia, setConstancia] = useState(null);
  const [editar, setEditar] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [institucionSeleccionada, setInstitucionSeleccionada] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [exportando, setExportando] = useState(null);
  const busqueda = useDebouncedValue(q.trim(), 300);

  const filtros = useMemo(() => ({
    q: busqueda || undefined,
    estado: estado || undefined,
    programaId: programaId || undefined,
    convocatoriaId: convocatoriaId || undefined,
  }), [busqueda, estado, programaId, convocatoriaId]);

  const hayFiltros = Boolean(q || estado || programaId || convocatoriaId);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.listar({ ...filtros, sortBy, sortDir, page, size: PAGE_SIZE }));
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudieron cargar las inscripciones.'));
    } finally {
      setLoading(false);
    }
  }, [filtros, sortBy, sortDir, page]);

  useEffect(() => {
    api.catalogoProgramas().then(setProgramas).catch(() => {});
    api.catalogoConvocatorias().then(setConvocatorias).catch(() => {});
  }, []);

  useEffect(() => { setPage(0); }, [filtros]);
  useEffect(() => { cargar(); }, [cargar]);

  function limpiar() {
    setQ('');
    setEstado('');
    setProgramaId('');
    setConvocatoriaId('');
  }

  function ordenar(key) {
    if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(key);
      setSortDir(key === 'fecha' ? 'desc' : 'asc');
    }
  }

  function abrirEdicion(item) {
    setDetalle(null);
    setEditar(item);
    setInstitucionSeleccionada(item.institucionEducativaId
      ? { id: item.institucionEducativaId, nombre: item.colegio }
      : null);
    setForm({
      nombres: item.nombres,
      apellidos: item.apellidos,
      institucionEducativaId: item.institucionEducativaId ? String(item.institucionEducativaId) : '',
      celular: item.celular,
      programaId: String(item.programaId),
      estado: item.estado === 'ANULADA' ? 'REGISTRADA' : item.estado,
    });
  }

  async function guardar(event) {
    event.preventDefault();
    const errorCelular = mensajeCelular(form.celular);
    if (!institucionSeleccionada || !form.institucionEducativaId) {
      toast.error('Selecciona una institución educativa del catálogo.');
      return;
    }
    if (errorCelular) {
      toast.error(errorCelular);
      return;
    }
    setOcupado(true);
    try {
      await api.actualizar(editar.id, { ...form, institucionEducativaId: Number(form.institucionEducativaId), programaId: Number(form.programaId) });
      toast.success(`Inscripción ${editar.codigo} actualizada.`);
      setEditar(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo actualizar la inscripción.'));
    } finally {
      setOcupado(false);
    }
  }

  async function ejecutarConfirmacion() {
    if (!confirmar) return;
    setOcupado(true);
    try {
      if (confirmar.tipo === 'anular') {
        await api.anular(confirmar.item.id);
        toast.success(`Inscripción ${confirmar.item.codigo} anulada.`);
      } else {
        await api.eliminar(confirmar.item.id);
        toast.success(`Inscripción ${confirmar.item.codigo} eliminada.`);
      }
      setConfirmar(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo completar la acción.'));
    } finally {
      setOcupado(false);
    }
  }

  async function descargar(formato) {
    setExportando(formato);
    try {
      await api.exportar({ formato, ...filtros });
      toast.success(formato === 'pdf' ? 'Reporte PDF descargado.' : 'Reporte Excel descargado.');
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo exportar el reporte.'));
    } finally {
      setExportando(null);
    }
  }

  const total = data?.totalElements ?? 0;
  const desde = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const hasta = Math.min(total, (page + 1) * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Registro de postulantes"
        title="Inscripciones"
        description="Busca, filtra y gestiona las fichas. Los reportes respetan los filtros aplicados."
        actions={permisos.canExport ? (
          <>
            <button type="button" className="btn bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-200" onClick={() => descargar('xlsx')} disabled={Boolean(exportando)}>
              {exportando === 'xlsx' ? <Loader2 size={17} className="animate-spin" /> : <ExcelIcon size={18} />} Excel
            </button>
            <button type="button" className="btn bg-wine text-white hover:bg-wine-dark focus-visible:ring-rose-200" onClick={() => descargar('pdf')} disabled={Boolean(exportando)}>
              {exportando === 'pdf' ? <Loader2 size={17} className="animate-spin" /> : <PdfIcon size={18} />} PDF
            </button>
          </>
        ) : null}
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_8px_28px_rgba(15,35,55,0.04)] sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="field !py-2.5"
              placeholder="Buscar por DNI, nombres o apellidos…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Buscar inscripciones"
            />
            {q !== busqueda && q ? <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400" /> : null}
          </div>
          <select className="select" value={programaId} onChange={(e) => setProgramaId(e.target.value)} aria-label="Programa">
            <option value="">Todos los programas</option>
            {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
          <select className="select" value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado">
            <option value="">Todos los estados</option>
            <option value="REGISTRADA">Registrada</option>
            <option value="VERIFICADA">Verificada</option>
            <option value="ANULADA">Anulada</option>
          </select>
          <select className="select" value={convocatoriaId} onChange={(e) => setConvocatoriaId(e.target.value)} aria-label="Convocatoria">
            <option value="">Todas las convocatorias</option>
            {convocatorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <button type="button" className="btn-ghost" onClick={limpiar} disabled={!hayFiltros}>
            <FilterX size={16} /> Limpiar
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_28px_rgba(15,35,55,0.045)]">
        <div className="overflow-x-auto">
          <table className="min-w-[920px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50/90 text-[10px] uppercase tracking-[0.13em] text-slate-500">
              <tr>
                <th className="whitespace-nowrap px-5 py-4 font-bold">Código</th>
                {COLUMNAS.map((col) => (
                  <th key={col.key} className="whitespace-nowrap px-5 py-4 font-bold">
                    {col.sortable ? (
                      <button type="button" onClick={() => ordenar(col.key)} className={cn('inline-flex items-center gap-1 uppercase hover:text-navy', sortBy === col.key && 'text-navy')}>
                        {col.label}
                        {sortBy === col.key ? (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : null}
                      </button>
                    ) : col.label}
                  </th>
                ))}
                <th className="whitespace-nowrap px-5 py-4 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4"><div className="skeleton h-4 w-20" /></td>
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="skeleton h-9 w-9 rounded-xl" /><div className="skeleton h-4 w-40" /></div></td>
                    <td className="px-5 py-4"><div className="skeleton h-4 w-20" /></td>
                    <td className="px-5 py-4"><div className="skeleton h-4 w-36" /></td>
                    <td className="px-5 py-4"><div className="skeleton h-6 w-20 rounded-full" /></td>
                    <td className="px-5 py-4"><div className="skeleton h-4 w-28" /></td>
                    <td className="px-5 py-4"><div className="skeleton ml-auto h-8 w-24" /></td>
                  </tr>
                ))
              ) : data?.content?.length ? data.content.map((item) => (
                <tr key={item.id} className="transition-colors duration-150 hover:bg-slate-50/90">
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-teal-700 num">{item.codigo}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-xs font-bold', avatarTone(item.dni))}>
                        {iniciales(item.nombres, item.apellidos)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy">{item.apellidos}</p>
                        <p className="truncate text-xs text-slate-500">{item.nombres}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono font-medium text-slate-700 num">{item.dni}</td>
                  <td className="max-w-[170px] truncate px-5 py-4 text-slate-600 xl:max-w-[240px]" title={item.programa}>{item.programa}</td>
                  <td className="px-5 py-4"><StatusBadge value={item.estado} /></td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-500 num">{item.fecha}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-0.5">
                      <Tooltip label="Ver detalle">
                        <button type="button" className="icon-btn" aria-label="Ver detalle" onClick={() => setDetalle(item)}><Eye size={17} /></button>
                      </Tooltip>
                      {permisos.canEdit && item.estado !== 'ANULADA' ? (
                        <Tooltip label="Editar">
                          <button type="button" className="icon-btn hover:!text-navy-royal" aria-label="Editar" onClick={() => abrirEdicion(item)}><Pencil size={16} /></button>
                        </Tooltip>
                      ) : null}
                      {permisos.canAnular && item.estado !== 'ANULADA' ? (
                        <Tooltip label="Anular">
                          <button type="button" className="icon-btn hover:!bg-amber-50 hover:!text-amber-600" aria-label="Anular" onClick={() => setConfirmar({ tipo: 'anular', item })}><Ban size={16} /></button>
                        </Tooltip>
                      ) : null}
                      {permisos.canDelete ? (
                        <Tooltip label="Eliminar (solo ADMIN)">
                          <button type="button" className="icon-btn hover:!bg-red-50 hover:!text-red-600" aria-label="Eliminar" onClick={() => setConfirmar({ tipo: 'eliminar', item })}><Trash2 size={16} /></button>
                        </Tooltip>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      title={hayFiltros ? 'Sin coincidencias' : 'Aún no hay inscripciones'}
                      message={hayFiltros ? 'Ninguna ficha coincide con los filtros aplicados. Prueba con otros criterios.' : 'Cuando los postulantes se registren, sus fichas aparecerán aquí.'}
                      action={hayFiltros ? <button type="button" className="btn-ghost" onClick={limpiar}><FilterX size={16} /> Limpiar filtros</button> : null}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2 border-t border-line bg-slate-50/50 px-5 py-3.5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span className="num">
            Mostrando <strong className="font-mono text-navy">{desde}–{hasta}</strong> de <strong className="font-mono text-navy">{total}</strong> registro(s)
          </span>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-ghost !px-2.5 !py-2" disabled={page <= 0 || loading} onClick={() => setPage((p) => p - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
            <span className="font-mono text-xs num">{data?.totalPages ? page + 1 : 0} / {data?.totalPages ?? 0}</span>
            <button type="button" className="btn-ghost !px-2.5 !py-2" disabled={!data || page + 1 >= data.totalPages || loading} onClick={() => setPage((p) => p + 1)} aria-label="Página siguiente"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(detalle)}
        onClose={() => setDetalle(null)}
        title={detalle ? `Inscripción ${detalle.codigo}` : ''}
        subtitle={detalle ? `Registrada el ${detalle.fecha}` : ''}
        icon={UserRound}
        size="lg"
        footer={detalle ? (
          <>
            <button type="button" className="btn-ghost" onClick={() => { setConstancia(detalle); setDetalle(null); }}><FileText size={16} /> Ver constancia</button>
            {permisos.canEdit && detalle.estado !== 'ANULADA' ? (
              <button type="button" className="btn-primary" onClick={() => abrirEdicion(detalle)}><Pencil size={16} /> Editar</button>
            ) : null}
          </>
        ) : null}
      >
        {detalle ? (
          <div>
            <div className="flex items-center gap-4">
              <span className={cn('grid h-14 w-14 place-items-center rounded-2xl font-display text-lg font-bold', avatarTone(detalle.dni))}>
                {iniciales(detalle.nombres, detalle.apellidos)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold text-navy">{detalle.apellidos}, {detalle.nombres}</p>
                <p className="font-mono text-sm text-slate-500 num">DNI {detalle.dni}</p>
              </div>
              <StatusBadge value={detalle.estado} />
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <Dato label="Celular" value={`+51 ${detalle.celular}`} mono />
              <Dato label="Convocatoria" value={detalle.convocatoria} />
              <Dato label="Colegio de procedencia" value={detalle.colegio} wide />
              <Dato label="Programa de estudio" value={detalle.programa} wide />
            </dl>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(editar)}
        onClose={() => !ocupado && setEditar(null)}
        title={editar ? `Editar inscripción ${editar.codigo}` : ''}
        subtitle={editar ? `DNI ${editar.dni} · el documento no se modifica` : ''}
        icon={Pencil}
        size="lg"
      >
        <form onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Nombres</span><input className="select" value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} required maxLength={120} /></label>
          <label><span className="label">Apellidos</span><input className="select" value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} required maxLength={120} /></label>
          <div className="sm:col-span-2">
            <InstitutionAutocomplete
              key={editar?.id ?? 'nueva-edicion'}
              selectedInstitution={institucionSeleccionada}
              onSelect={(item) => {
                setInstitucionSeleccionada(item);
                setForm((current) => ({
                  ...current,
                  institucionEducativaId: item ? String(item.id) : '',
                }));
              }}
              required
              id="institucion-educativa-edicion"
            />
          </div>
          <label>
            <span className="label">Celular</span>
            <input className="select font-mono num" inputMode="numeric" maxLength={9} value={form.celular} onChange={(e) => setForm({ ...form, celular: e.target.value.replace(/\D/g, '').slice(0, 9) })} required aria-invalid={Boolean(mensajeCelular(form.celular) && form.celular.length === 9)} />
            {form.celular.length === 9 && mensajeCelular(form.celular) ? (
              <span className="mt-1 block text-xs font-medium text-red-600">{mensajeCelular(form.celular)}</span>
            ) : null}
          </label>
          <label>
            <span className="label">Estado</span>
            <select className="select" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>
              <option value="REGISTRADA">Registrada</option>
              <option value="VERIFICADA">Verificada</option>
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="label">Programa de estudio</span>
            <select className="select" value={form.programaId} onChange={(e) => setForm({ ...form, programaId: e.target.value })} required>
              {programas.filter((p) => p.estado || String(p.id) === form.programaId).map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-4 sm:col-span-2">
            <button type="button" className="btn-ghost" onClick={() => setEditar(null)} disabled={ocupado}>Cancelar</button>
            <button className="btn-primary" disabled={ocupado}>
              {ocupado ? <Loader2 size={16} className="animate-spin" /> : null}
              {ocupado ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      <ConstanciaModal open={Boolean(constancia)} inscripcion={constancia} onClose={() => setConstancia(null)} onNueva={() => setConstancia(null)} />

      <ConfirmModal
        open={Boolean(confirmar)}
        danger={confirmar?.tipo === 'eliminar'}
        loading={ocupado}
        title={confirmar?.tipo === 'eliminar' ? 'Eliminar inscripción' : 'Anular inscripción'}
        message={confirmar?.tipo === 'eliminar'
          ? `Se eliminará de forma permanente la ficha ${confirmar?.item.codigo} de ${confirmar?.item.apellidos}, ${confirmar?.item.nombres}. Esta acción no se puede deshacer.`
          : `La ficha ${confirmar?.item.codigo} pasará a estado Anulada y ya no podrá editarse.`}
        confirmLabel={confirmar?.tipo === 'eliminar' ? 'Eliminar' : 'Anular'}
        onClose={() => setConfirmar(null)}
        onConfirm={ejecutarConfirmacion}
      />
    </div>
  );
}

function Dato({ label, value, mono = false, wide = false }) {
  return (
    <div className={cn('rounded-xl border border-line bg-mist px-4 py-3', wide && 'sm:col-span-2')}>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className={cn('mt-0.5 font-semibold text-navy', mono && 'font-mono num')}>{value}</dd>
    </div>
  );
}
