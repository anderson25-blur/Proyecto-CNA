import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import InstitutionalLogo from '../../components/common/InstitutionalLogo';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/apiClient';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/admin/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(usuario.trim(), password);
      toast.success(`Bienvenido, ${user.usuario}.`);
      const destino = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin/dashboard';
      navigate(destino, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'No se pudo iniciar sesión.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-mist lg:grid-cols-[1.08fr_.92fr]">
      <section className="relative hidden overflow-hidden bg-navy lg:block">
        <img src="/images/login-bg.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <div className="flex items-center gap-3">
            <InstitutionalLogo className="h-14 w-14 rounded-full bg-white p-1 ring-2 ring-gold/60" />
            <div>
              <p className="font-display text-xl font-bold">CNA · Panel institucional</p>
              <p className="text-sm text-white/60">IESTP Andrés Avelino Cáceres Dorregaray</p>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40">
              <ShieldCheck size={13} /> Acceso restringido por rol
            </span>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] xl:text-5xl">
              Gestión de postulantes del <span className="text-gold-soft">Centro de Nivelación</span>
            </h1>
            <p className="mt-5 max-w-md text-white/70">
              Revisa inscripciones, verifica postulantes y exporta reportes. Las acciones disponibles dependen de tu rol: administrador, operador o consulta.
            </p>
          </motion.div>
          <p className="text-xs text-white/40">Sesión protegida con JWT · Contraseñas cifradas con BCrypt</p>
        </div>
      </section>

      <section className="flex items-center justify-center bg-mist bg-[url('/images/pattern-grid.svg')] px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy">
            <ArrowLeft size={16} /> Volver a la ficha pública
          </Link>
          <form onSubmit={onSubmit} className="card relative overflow-hidden p-7 shadow-lift sm:p-9">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-navy-royal to-gold" />
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <InstitutionalLogo className="h-12 w-12" />
              <p className="font-display text-lg font-bold text-navy">CNA · IESTP AACD</p>
            </div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-soft"><KeyRound size={22} /></span>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy">Iniciar sesión</h2>
            <p className="mt-1 text-sm text-slate-500">Ingresa con tu cuenta del personal del CNA.</p>

            {error ? (
              <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </motion.p>
            ) : null}

            <label className="mt-5 block">
              <span className="label">Usuario</span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input className="field" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" placeholder="Ingrese su usuario" required />
              </div>
            </label>
            <label className="mt-4 block">
              <span className="label">Contraseña</span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  className="field pr-12"
                  type={verPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Ingrese su contraseña"
                  required
                />
                <button
                  type="button"
                  className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
                  onClick={() => setVerPassword((v) => !v)}
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            <button className="btn-primary mt-6 w-full !py-3" type="submit" disabled={loading}>
              {loading ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}
              {loading ? 'Ingresando…' : 'Entrar al panel'}
            </button>
          </form>
        </motion.div>
      </section>
    </div>
  );
}
