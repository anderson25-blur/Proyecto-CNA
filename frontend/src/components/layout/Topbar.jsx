import { CalendarDays, ChevronRight, LogOut, Menu } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { fechaLarga } from '../../utils/format';
import { ROL_BADGE } from '../../utils/labels';
import { linkForPath } from './navigation';

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = linkForPath(pathname);
  const initials = (user?.usuario || 'CNA').slice(0, 2).toUpperCase();

  function salir() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-white/90 shadow-[0_4px_18px_rgba(15,35,55,0.035)] backdrop-blur-xl">
      <div className="flex min-h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" className="icon-btn !rounded-xl lg:hidden" onClick={onMenu} aria-label="Abrir menú">
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <nav aria-label="Ruta de navegación" className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <span className="hidden sm:inline">Administración</span>
            <ChevronRight size={12} className="hidden sm:block" />
            <span className="truncate">{current.section}</span>
            <ChevronRight size={12} />
            <span className="truncate font-semibold text-teal-700">{current.label}</span>
          </nav>
          <h2 className="truncate font-display text-lg font-extrabold tracking-tight text-navy sm:text-xl">{current.label}</h2>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-xl border border-line bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-500 lg:inline-flex">
            <CalendarDays size={15} className="text-teal-600" />
            {fechaLarga()}
          </span>

          <div className="flex items-center gap-2.5 rounded-xl border border-transparent py-1 pl-1 pr-2 transition hover:border-line hover:bg-slate-50 sm:pl-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-navy to-[#24516E] font-display text-xs font-extrabold text-white shadow-sm">
              {initials}
            </span>
            <div className="hidden min-w-0 leading-tight sm:block">
              <p className="max-w-[150px] truncate text-sm font-bold text-navy">{user?.usuario}</p>
              <span className={cn('mt-1 inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset', ROL_BADGE[user?.rol] || ROL_BADGE.ROLE_CONSULTA)}>
                {ROLE_LABELS[user?.rol] || user?.rol}
              </span>
            </div>
          </div>

          <span className="hidden h-8 w-px bg-line sm:block" />
          <button type="button" className="btn-ghost !h-10 !rounded-xl !px-3" onClick={salir} title="Cerrar sesión">
            <LogOut size={16} /> <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
