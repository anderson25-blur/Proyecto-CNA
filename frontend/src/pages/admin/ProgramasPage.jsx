import { GraduationCap, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Switch from '../../components/common/Switch';
import Tooltip from '../../components/common/Tooltip';
import { useCrudResource } from '../../hooks/useCrudResource';
import * as api from '../../services/programaService';

const VACIO = { nombre: '', descripcion: '', estado: true };
const ENTIDAD = { singular: 'Programa', plural: 'programas' };
const toPayload = (f) => ({ nombre: f.nombre, descripcion: f.descripcion, estado: f.estado });

export default function ProgramasPage() {
  const crud = useCrudResource(api, { entidad: ENTIDAD, toPayload });
  const { form, setForm } = crud;
  const activos = crud.items.filter((p) => p.estado).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catálogo académico"
        title="Programas de Estudio"
        description={`${activos} de ${crud.items.length} programas disponibles en la ficha pública.`}
        actions={<button type="button" className="btn-gold" onClick={() => setForm({ ...VACIO })}><Plus size={16} /> Nuevo programa</button>}
      />
      <DataTable
        columns={[{ label: 'Programa' }, { label: 'Descripción' }, { label: 'Disponible' }, { label: '', align: 'right' }]}
        loading={crud.loading}
        rows={crud.items}
        empty={{ title: 'Sin programas', message: 'Registra el primer programa de estudio.' }}
        renderRow={(item) => (
          <tr key={item.id} className="transition hover:bg-mist/70">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy/5 text-navy"><GraduationCap size={18} /></span>
                <span className="font-semibold text-navy">{item.nombre}</span>
              </div>
            </td>
            <td className="max-w-md px-4 py-3 text-slate-500"><p className="line-clamp-2">{item.descripcion || '—'}</p></td>
            <td className="px-4 py-3">
              <button
                type="button"
                onClick={() => crud.toggleEstado(item, { estado: !item.estado })}
                aria-label={item.estado ? 'Desactivar programa' : 'Activar programa'}
                className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${item.estado ? 'justify-end bg-emerald-500' : 'justify-start bg-slate-300'}`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </button>
            </td>
            <td className="px-4 py-3">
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
        title={form?.id ? 'Editar programa' : 'Nuevo programa'}
        subtitle="Los programas activos aparecen en la ficha pública de inscripción."
        icon={GraduationCap}
      >
        {form ? (
          <form onSubmit={crud.guardar} className="space-y-4">
            <label className="block"><span className="label">Nombre</span><input className="select" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required maxLength={120} /></label>
            <label className="block">
              <span className="label">Descripción</span>
              <textarea className="select min-h-24 resize-y" value={form.descripcion || ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} maxLength={400} />
              <span className="mt-1 block text-right font-mono text-[11px] text-slate-400 num">{(form.descripcion || '').length}/400</span>
            </label>
            <Switch checked={form.estado} onChange={(v) => setForm({ ...form, estado: v })} label="Disponible para inscripciones" description={<StatusBadge value={form.estado} />} />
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
        title="Eliminar programa"
        message={`Se intentará eliminar «${crud.borrar?.nombre}». Si ya tiene inscripciones, desactívalo en lugar de borrarlo.`}
        confirmLabel="Eliminar"
        onClose={() => crud.setBorrar(null)}
        onConfirm={crud.eliminar}
      />
    </div>
  );
}
