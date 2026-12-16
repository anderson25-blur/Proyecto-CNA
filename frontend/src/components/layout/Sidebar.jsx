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
    <div className="relative flex h-full flex-col overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-navy-royal/30 blur-3xl" />
      <div className={cn('relative flex items-center gap-3 border-b border-white/10 py-5', collapsed ? 'justify-center px-3' : 'px-5')}>
        <InstitutionalLogo className="h-11 w-11 shrink-0 rounded-full bg-white p-0.5 ring-2 ring-gold/60" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="font-display text-lg font-bold leading-tight tracking-wide">CNA <span className="text-gold-soft">2026</span></p>
            <p className="truncate text-xs text-white/60">IESTP A. A. Cáceres Dorregaray</p>
          </div>
        ) : null}
        {onClose ? (
          <button type="button" className="ml-auto rounded-lg p-1.5 text-white/70 hover:bg-white/10" onClick={onClose} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        ) : null}
      </div>

      <nav className="relative flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section}>
            {!collapsed ? (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">{section}</p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-white/15" />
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
                      'group relative flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition',
                      collapsed ? 'justify-center px-0' : 'px-3',
                      isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <motion.span
                            layoutId={onClose ? 'nav-indicator-mobile' : 'nav-indicator'}
                            className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-gold-soft shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                          />
                        ) : null}
                        <Icon size={19} className={cn('shrink-0', isActive ? 'text-gold-soft' : 'text-white/60 group-hover:text-white')} />
                        {!collapsed ? <span className="truncate">{link.label}</span> : null}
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
          <div className="mb-2 rounded-xl bg-white/5 px-3 py-2.5">
            <p className="truncate text-sm font-semibold">{user?.usuario}</p>
            <p className="text-xs text-gold-soft">{ROLE_LABELS[user?.rol] || user?.rol}</p>
          </div>
        ) : null}
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-white/60 transition hover:bg-white/5 hover:text-white"
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Contraer</>}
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
              className="fixed inset-0 z-40 bg-navy-deep/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl lg:hidden"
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
