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
      <div className={collapsed ? 'transition-[padding] duration-300 lg:pl-[84px]' : 'transition-[padding] duration-300 lg:pl-[272px]'}>
        <Topbar onMenu={() => setOpen(true)} />
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
