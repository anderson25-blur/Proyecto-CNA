import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, Pencil, Plus, ShieldCheck, Trash2, UserCog } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Switch from '../../components/common/Switch';
import Tooltip from '../../components/common/Tooltip';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { useCrudResource } from '../../hooks/useCrudResource';
import * as api from '../../services/usuarioService';
import { cn } from '../../utils/cn';
import { ROL_BADGE } from '../../utils/labels';

const VACIO = { usuario: '', password: '', rol: 'ROLE_OPERADOR', estado: true };
const ENTIDAD = { singular: 'Usuario', plural: 'usuarios' };
const toPayload = (f) => ({ usuario: f.usuario, password: f.password || null, rol: f.rol, estado: f.estado });
const ROLES = [
  { value: 'ROLE_ADMIN', texto: 'Acceso total: catálogos, usuarios y eliminación.' },
  { value: 'ROLE_OPERADOR', texto: 'Edita, verifica y anula inscripciones.' },
  { value: 'ROLE_CONSULTA', texto: 'Solo lectura y exportación de reportes.' },
];

export default function UsuariosPage() {
  const { user } = useAuth();
  const crud = useCrudResource(api, { entidad: ENTIDAD, toPayload });
  const { form, setForm } = crud;
  const [verPassword, setVerPassword] = useState(false);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Seguridad y accesos"
        title="Usuarios"
        description="Cuentas del personal del CNA. Siempre debe quedar al menos un administrador activo."
        actions={<button type="button" className="btn-gold" onClick={() => { setVerPassword(false); setForm({ ...VACIO }); }}><Plus size={16} /> Nuevo usuario</button>}
      />
      <DataTable
        columns={[{ label: 'Usuario' }, { label: 'Rol' }, { label: 'Estado' }, { label: '', align: 'right' }]}
        loading={crud.loading}
        rows={crud.items}
        empty={{ title: 'Sin usuarios', message: 'Crea la primera cuenta del personal.' }}
        renderRow={(item) => (
          <tr key={item.id} className="transition-colors duration-150 hover:bg-slate-50/90">
            <td className="px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-navy to-[#24516E] font-display text-xs font-bold text-white">
                  {item.usuario.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="font-mono font-semibold text-navy">{item.usuario}</p>
                  {item.usuario === user?.usuario ? <p className="text-[11px] font-semibold text-teal-700">Tu cuenta</p> : null}
                </div>
              </div>
            </td>
            <td className="px-5 py-4">
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', ROL_BADGE[item.rol])}>
                {item.rol === 'ROLE_ADMIN' ? <ShieldCheck size={12} /> : null}
                {ROLE_LABELS[item.rol] || item.rol}
              </span>
            </td>
            <td className="px-5 py-4"><StatusBadge value={item.estado} /></td>
            <td className="px-5 py-4">
              <div className="flex justify-end gap-0.5">
                <Tooltip label="Editar"><button type="button" className="icon-btn" aria-label="Editar" onClick={() => { setVerPassword(false); setForm({ ...item, password: '' }); }}><Pencil size={16} /></button></Tooltip>
                <Tooltip label="Eliminar"><button type="button" className="icon-btn hover:!bg-red-50 hover:!text-red-600" aria-label="Eliminar" onClick={() => crud.setBorrar(item)}><Trash2 size={16} /></button></Tooltip>
              </div>
            </td>
          </tr>
        )}
      />

      <Modal
        open={Boolean(form)}
        onClose={() => !crud.ocupado && setForm(null)}
        title={form?.id ? 'Editar usuario' : 'Nuevo usuario'}
        subtitle="Las contraseñas se almacenan cifradas con BCrypt."
        icon={UserCog}
      >
        {form ? (
          <form onSubmit={crud.guardar} className="space-y-4">
            <label className="block">
              <span className="label">Usuario</span>
              <input className="field font-mono" value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })} required minLength={4} maxLength={40} pattern="[a-zA-Z0-9._\-]+" title="Letras, números, punto, guion y guion bajo" />
            </label>
            <label className="block">
              <span className="label">{form.id ? 'Nueva contraseña (opcional)' : 'Contraseña'}</span>
              <div className="relative">
                <KeyRound size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={verPassword ? 'text' : 'password'}
                  className="field !py-2.5 pr-11"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!form.id}
                  minLength={form.password ? 8 : undefined}
                  maxLength={80}
                  placeholder={form.id ? 'Dejar vacío para conservar la actual' : 'Mínimo 8 caracteres'}
                  autoComplete="new-password"
                />
                <button type="button" className="icon-btn absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setVerPassword((v) => !v)} aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  {verPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <fieldset>
              <legend className="label">Rol</legend>
              <div className="grid gap-2">
                {ROLES.map((r) => (
                  <label key={r.value} className={cn('flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition', form.rol === r.value ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/10' : 'border-line hover:bg-mist')}>
                    <input type="radio" name="rol" className="mt-1 accent-teal-600" checked={form.rol === r.value} onChange={() => setForm({ ...form, rol: r.value })} />
                    <span>
                      <span className="block text-sm font-semibold text-navy">{ROLE_LABELS[r.value]}</span>
                      <span className="block text-xs text-slate-500">{r.texto}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Switch checked={form.estado} onChange={(v) => setForm({ ...form, estado: v })} label="Cuenta activa" description="Las cuentas inactivas no pueden iniciar sesión." />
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
        title="Eliminar usuario"
        message={`Se eliminará la cuenta «${crud.borrar?.usuario}». Debe quedar al menos un administrador activo.`}
        confirmLabel="Eliminar"
        onClose={() => crud.setBorrar(null)}
        onConfirm={crud.eliminar}
      />
    </div>
  );
}
