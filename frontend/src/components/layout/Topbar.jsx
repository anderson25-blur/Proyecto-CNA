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
    <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button type="button" className="icon-btn lg:hidden" onClick={onMenu} aria-label="Abrir menú">
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <nav aria-label="Ruta" className="flex items-center gap-1 text-xs text-slate-400">
            <span>Panel</span>
            <ChevronRight size={12} />
            <span className="truncate">{current.section}</span>
            <ChevronRight size={12} />
            <span className="truncate font-semibold text-slate-600">{current.label}</span>
          </nav>
          <h2 className="truncate font-display text-lg font-bold text-navy">{current.label}</h2>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-lg bg-mist px-3 py-1.5 text-xs font-medium text-slate-500 md:inline-flex">
            <CalendarDays size={14} className="text-gold" /> {fechaLarga()}
          </span>
          <div className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 sm:border sm:border-line">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-navy to-navy-royal font-display text-xs font-bold text-white">
              {initials}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-navy">{user?.usuario}</p>
              <span className={cn('mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset', ROL_BADGE[user?.rol] || ROL_BADGE.ROLE_CONSULTA)}>
                {ROLE_LABELS[user?.rol] || user?.rol}
              </span>
            </div>
          </div>
          <button type="button" className="btn-ghost !px-3" onClick={salir}>
            <LogOut size={16} /> <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
