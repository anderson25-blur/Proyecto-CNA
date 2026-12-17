import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, X } from 'lucide-react';
import InstitutionalLogo from '../common/InstitutionalLogo';
import { permissionsFor, ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { NAV_LINKS } from './navigation';

function SidebarContent({ collapsed = false, onNavigate, onToggle, onClose }) {
  const { user } = useAuth();
  const allowed = new Set(permissionsFor(user?.rol).pages);
  const links = NAV_LINKS.filter((link) => allowed.has(link.key));
  const sections = [...new Set(links.map((link) => link.section))];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-navy-deep via-navy to-[#123B55] text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />

      <div className={cn('relative flex min-h-[88px] items-center gap-3 border-b border-white/10 py-5', collapsed ? 'justify-center px-3' : 'px-5')}>
        <InstitutionalLogo className="h-11 w-11 shrink-0 rounded-full bg-white p-0.5 ring-2 ring-teal-300/50 shadow-lg shadow-black/10" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold leading-tight tracking-wide">CNA <span className="text-teal-300">2026</span></p>
            <p className="mt-1 truncate text-[11px] font-medium tracking-wide text-white/55">IESTP A. A. Cáceres Dorregaray</p>
          </div>
        ) : null}
        {onClose ? (
          <button type="button" className="ml-auto rounded-lg p-2 text-white/65 transition hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        ) : null}
      </div>

      <nav aria-label="Navegación principal" className="relative flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {sections.map((section) => (
          <div key={section}>
            {!collapsed ? (
              <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{section}</p>
            ) : (
              <div className="mx-auto mb-3 h-px w-7 bg-white/15" />
            )}
            <div className="space-y-1">
              {links.filter((link) => link.section === section).map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.key}
                    to={link.to}
                    onClick={onNavigate}
                    title={collapsed ? link.label : undefined}
                    className={({ isActive }) => cn(
                      'group relative flex min-h-11 items-center gap-3 rounded-xl py-2.5 text-[13px] font-semibold transition-all duration-200',
                      collapsed ? 'justify-center px-0' : 'px-3.5',
                      isActive
                        ? 'bg-white/[0.12] text-white shadow-inner shadow-white/[0.04]'
                        : 'text-white/60 hover:bg-white/[0.07] hover:text-white',
                    )}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <motion.span
                            layoutId={onClose ? 'nav-indicator-mobile' : 'nav-indicator'}
                            className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-teal-300 shadow-[0_0_14px_rgba(94,234,212,0.55)]"
                          />
                        ) : null}
                        <Icon size={19} strokeWidth={isActive ? 2.3 : 1.9} className={cn('shrink-0 transition-colors', isActive ? 'text-teal-300' : 'text-white/55 group-hover:text-teal-100')} />
                        {!collapsed ? <span className="truncate">{link.label}</span> : null}
                        {!collapsed && isActive ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-300" /> : null}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-white/10 p-3">
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.05] px-3 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 font-display text-xs font-bold text-teal-200">
              {(user?.usuario || 'CNA').slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.usuario}</p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-teal-200/80">{ROLE_LABELS[user?.rol] || user?.rol}</p>
            </div>
          </div>
        ) : null}
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-white/50 transition hover:bg-white/[0.07] hover:text-white"
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Contraer menú</>}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function Sidebar({ open, onClose, collapsed, onToggle }) {
  return (
    <>
      <motion.aside
        className="fixed inset-y-0 left-0 z-30 hidden lg:block"
        animate={{ width: collapsed ? 84 : 272 }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      >
        <SidebarContent collapsed={collapsed} onToggle={onToggle} />
      </motion.aside>

      <AnimatePresence>
        {open ? (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-navy-deep/65 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl shadow-navy-deep/30 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            >
              <SidebarContent onNavigate={onClose} onClose={onClose} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
