import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CalendarCheck2, GraduationCap, Megaphone, Users } from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { errorMessage } from '../../services/apiClient';
import { resumen } from '../../services/adminInscripcionService';
import { avatarTone, iniciales } from '../../utils/format';
import { ESTADO_CHART, ESTADO_LABEL } from '../../utils/labels';

const VACIO = {
  total: 0, inscritosHoy: 0, programasActivos: 0, convocatoriaVigente: null,
  porPrograma: [], porEstado: [], recientes: [],
};

function abreviar(nombre = '') {
  return nombre.length > 18 ? `${nombre.slice(0, 16)}…` : nombre;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-navy">{label || item.payload.nombre}</p>
      <p className="font-mono text-slate-600 num">{item.value} inscrito(s)</p>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(VACIO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumen()
      .then(setData)
      .catch((error) => toast.error(errorMessage(error, 'No se pudo cargar el dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  const dona = data.porEstado.map((item) => ({ ...item, nombre: ESTADO_LABEL[item.estado] || item.estado }));

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        eyebrow="Resumen general"
        title="Dashboard"
        description="Indicadores de la convocatoria y distribución de postulantes."
        actions={<Link to="/admin/inscripciones" className="btn-primary">Ver inscripciones <ArrowRight size={16} /></Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Inscritos" value={data.total} hint="Todas las convocatorias" icon={Users} tone="navy" loading={loading} />
        <StatCard label="Inscritos Hoy" value={data.inscritosHoy} hint="Registros del día (hora de Lima)" icon={CalendarCheck2} tone="emerald" delay={0.05} loading={loading} />
        <StatCard label="Programas Activos" value={data.programasActivos} hint="Disponibles en la ficha pública" icon={GraduationCap} tone="royal" delay={0.1} loading={loading} />
        <StatCard
          label="Convocatoria Vigente"
          value={data.convocatoriaVigente || 'Sin convocatoria'}
          hint={data.convocatoriaVigente ? 'Recibiendo inscripciones' : 'Active una convocatoria'}
          icon={Megaphone}
          tone="gold"
          delay={0.15}
          loading={loading}
          mono={false}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-6 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-navy">Inscritos por programa</h2>
              <p className="text-xs text-slate-500">Cantidad de postulantes por carrera</p>
            </div>
          </div>
          <div className="mt-4 h-72">
            {loading ? <div className="skeleton h-full w-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.porPrograma} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barNavy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#102A43" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="programa" tickFormatter={abreviar} tick={{ fontSize: 11, fill: '#64748B' }} interval={0} angle={-15} height={60} textAnchor="end" axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(29,78,216,0.06)' }} />
                  <Bar dataKey="total" fill="url(#barNavy)" radius={[10, 10, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.article>

        <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 xl:col-span-2">
          <h2 className="font-display text-lg font-bold text-navy">Estado de inscripción</h2>
          <p className="text-xs text-slate-500">Distribución de fichas por estado</p>
          <div className="relative mt-2 h-56">
            {loading ? <div className="skeleton h-full w-full" /> : data.total === 0 ? (
              <p className="grid h-full place-items-center text-sm text-slate-500">Aún no hay inscripciones para graficar.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={dona} dataKey="total" nameKey="nombre" innerRadius={62} outerRadius={90} paddingAngle={3} stroke="none">
                      {dona.map((item) => <Cell key={item.estado} fill={ESTADO_CHART[item.estado] || '#2563EB'} />)}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="font-mono text-3xl font-bold text-navy num">{data.total}</p>
                    <p className="text-xs text-slate-500">fichas</p>
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {dona.map((item) => (
              <div key={item.estado} className="rounded-xl bg-mist px-3 py-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ESTADO_CHART[item.estado] }} /> {item.nombre}
                </p>
                <p className="font-mono text-lg font-bold text-navy num">{item.total}</p>
              </div>
            ))}
          </div>
        </motion.article>
      </div>

      <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-navy">Inscripciones recientes</h2>
            <p className="text-xs text-slate-500">Últimos 5 registros recibidos</p>
          </div>
          <Link to="/admin/inscripciones" className="text-sm font-semibold text-navy-royal hover:underline">Ver todas</Link>
        </div>
        {loading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : data.recientes.length === 0 ? (
          <EmptyState title="Sin inscripciones todavía" message="Las nuevas fichas aparecerán aquí en cuanto los postulantes se registren." />
        ) : (
          <ul className="divide-y divide-line">
            {data.recientes.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3 transition hover:bg-mist">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${avatarTone(r.dni)}`}>
                  {iniciales(r.nombres, r.apellidos)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">{r.apellidos}, {r.nombres}</p>
                  <p className="truncate text-xs text-slate-500">{r.programa}</p>
                </div>
                <span className="hidden font-mono text-xs text-slate-500 sm:block num">{r.fecha}</span>
                <StatusBadge value={r.estado} />
              </li>
            ))}
          </ul>
        )}
      </motion.article>
    </div>
  );
}
