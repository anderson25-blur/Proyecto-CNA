import { CalendarRange, Loader2, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Switch from '../../components/common/Switch';
import Tooltip from '../../components/common/Tooltip';
import { useCrudResource } from '../../hooks/useCrudResource';
import * as api from '../../services/convocatoriaService';
import { fechaCorta } from '../../utils/format';

const VACIO = { nombre: '', fechaInicio: '', fechaFin: '', estado: 'ACTIVA' };
const ENTIDAD = { singular: 'Convocatoria', plural: 'convocatorias' };
const toPayload = (f) => ({ nombre: f.nombre, fechaInicio: f.fechaInicio, fechaFin: f.fechaFin, estado: f.estado });

function duracion(inicio, fin) {
  if (!inicio || !fin) return null;
  const dias = Math.round((new Date(fin) - new Date(inicio)) / 86400000) + 1;
  return dias > 0 ? `${dias} días` : null;
}

export default function ConvocatoriasPage() {
  const crud = useCrudResource(api, { entidad: ENTIDAD, toPayload });
  const { form, setForm } = crud;

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Calendario de admisión"
        title="Convocatorias"
        description="Solo una convocatoria puede estar activa; al activar una, las demás se cierran."
        actions={<button type="button" className="btn-gold" onClick={() => setForm({ ...VACIO })}><Plus size={16} /> Nueva convocatoria</button>}
      />
      <DataTable
        columns={[{ label: 'Convocatoria' }, { label: 'Periodo' }, { label: 'Estado' }, { label: '', align: 'right' }]}
        loading={crud.loading}
        rows={crud.items}
        empty={{ title: 'Sin convocatorias', message: 'Crea la primera convocatoria para abrir inscripciones.' }}
        renderRow={(item) => (
          <tr key={item.id} className="transition-colors duration-150 hover:bg-slate-50/90">
            <td className="px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${item.estado === 'ACTIVA' ? 'bg-gold-pale text-gold' : 'bg-slate-100 text-slate-400'}`}><Megaphone size={18} /></span>
                <span className="font-semibold text-navy">{item.nombre}</span>
              </div>
            </td>
            <td className="px-5 py-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 num"><CalendarRange size={14} className="text-slate-400" /> {fechaCorta(item.fechaInicio)} → {fechaCorta(item.fechaFin)}</p>
              <p className="text-[11px] text-slate-400">{duracion(item.fechaInicio, item.fechaFin)}</p>
            </td>
            <td className="px-5 py-4"><StatusBadge value={item.estado} /></td>
            <td className="px-5 py-4">
              <div className="flex justify-end gap-0.5">
                <Tooltip label="Editar"><button type="button" className="icon-btn" aria-label="Editar" onClick={() => setForm({ ...item })}><Pencil size={16} /></button></Tooltip>
                <Tooltip label="Eliminar"><button type="button" className="icon-btn hover:!bg-red-50 hover:!text-red-600" aria-label="Eliminar" onClick={() => crud.setBorrar(item)}><Trash2 size={16} /></button></Tooltip>
              </div>
            </td>
          </tr>
        )}
      />

      <Modal
        open={Boolean(form)}
        onClose={() => !crud.ocupado && setForm(null)}
        title={form?.id ? 'Editar convocatoria' : 'Nueva convocatoria'}
        subtitle="Define el periodo en que la ficha pública acepta inscripciones."
        icon={Megaphone}
      >
        {form ? (
          <form onSubmit={crud.guardar} className="space-y-4">
            <label className="block"><span className="label">Nombre</span><input className="field" placeholder="CNA 2026-II" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required maxLength={120} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label><span className="label">Fecha de inicio</span><input type="date" className="field font-mono num" value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} required /></label>
              <label><span className="label">Fecha de fin</span><input type="date" className="field font-mono num" min={form.fechaInicio || undefined} value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} required /></label>
            </div>
            {duracion(form.fechaInicio, form.fechaFin) ? <p className="text-xs text-slate-500">Duración: <span className="font-mono num">{duracion(form.fechaInicio, form.fechaFin)}</span></p> : null}
            <Switch
              checked={form.estado === 'ACTIVA'}
              onChange={(v) => setForm({ ...form, estado: v ? 'ACTIVA' : 'CERRADA' })}
              label="Convocatoria activa"
              description="Al activarla se cerrarán las demás convocatorias."
            />
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" className="btn-ghost" onClick={() => setForm(null)} disabled={crud.ocupado}>Cancelar</button>
              <button className="btn-primary" disabled={crud.ocupado}>{crud.ocupado ? <Loader2 size={16} className="animate-spin" /> : null} Guardar</button>
            </div>
          </form>
        ) : null}
      </Modal>
      <ConfirmModal
        open={Boolean(crud.borrar)}
        danger
        loading={crud.ocupado}
        title="Eliminar convocatoria"
        message={`Se intentará eliminar «${crud.borrar?.nombre}». Si ya tiene inscripciones, ciérrala en lugar de borrarla.`}
        confirmLabel="Eliminar"
        onClose={() => crud.setBorrar(null)}
        onConfirm={crud.eliminar}
      />
    </div>
  );
}
