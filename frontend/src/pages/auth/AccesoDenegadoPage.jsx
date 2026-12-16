import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';

export default function AccesoDenegadoPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="grid min-h-screen place-items-center bg-mist bg-[url('/images/pattern-grid.svg')] px-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-lg p-8 text-center sm:p-10">
        <img src="/images/forbidden-403.svg" alt="Acceso restringido" className="mx-auto h-44 w-auto" />
        <p className="eyebrow mt-4">Error 403</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-navy">Acceso restringido</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          {isAuthenticated
            ? <>Tu rol <strong className="text-navy">{ROLE_LABELS[user?.rol] || user?.rol}</strong> no tiene permiso para ver esta sección. Si crees que es un error, solicita acceso a un administrador.</>
            : 'Necesitas iniciar sesión con una cuenta autorizada para continuar.'}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Regresar
          </button>
          <Link to={isAuthenticated ? '/admin/dashboard' : '/login'} className="btn-primary">
            <LayoutDashboard size={16} /> {isAuthenticated ? 'Ir al dashboard' : 'Iniciar sesión'}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
