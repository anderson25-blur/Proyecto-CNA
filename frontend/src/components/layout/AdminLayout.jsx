import { useState } from 'react';
import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('cna_sidebar') === 'collapsed');
  const location = useLocation();

  function toggle() {
    setCollapsed((prev) => {
      localStorage.setItem('cna_sidebar', prev ? 'expanded' : 'collapsed');
      return !prev;
    });
  }

  return (
    <div className="min-h-screen bg-mist">
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} onToggle={toggle} />
      <div className={collapsed ? 'min-h-screen transition-[padding] duration-300 lg:pl-[84px]' : 'min-h-screen transition-[padding] duration-300 lg:pl-[272px]'}>
        <Topbar onMenu={() => setOpen(true)} />
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-7 xl:px-9 xl:py-8"
        >
          <Outlet />
          <footer className="mt-10 border-t border-slate-200/80 pt-4 text-center text-[11px] font-medium tracking-wide text-slate-400">
            CENTRO DE NIVELACIÓN ACADÉMICA <span className="mx-1.5 text-slate-300">·</span> IESTP ANDRÉS AVELINO CÁCERES DORREGARAY
          </footer>
        </motion.main>
      </div>
    </div>
  );
}
