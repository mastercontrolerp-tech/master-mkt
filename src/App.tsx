import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ItemsList from './components/ItemsList';
import SalesModule from './components/SalesModule';
import LogsView from './components/LogsView';
import ConfigView from './components/ConfigView';
import PricesView from './components/PricesView';
import MarketingIA from './components/MarketingIA';
import CampaignGenerator from './components/CampaignGenerator';
import LeadsManagement from './components/LeadsManagement';
import SubscriptionView from './components/SubscriptionView';
import InventoryView from './components/InventoryView';
import PurchasesModule from './components/PurchasesModule';
import ProvidersView from './components/ProvidersView';
import ClientsView from './components/ClientsView';
import UsersView from './components/UsersView';
import PrivacyPolicy from './components/PrivacyPolicy';
import SuperadminView from './components/SuperadminView';
import ProspectsView from './components/ProspectsView';
import CommercialManagement from './components/CommercialManagement';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User as UserIcon, ArrowRight, Loader2, AlertCircle, TrendingUp, Shield, X } from 'lucide-react';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'SUPERVISOR' | 'VENDEDOR'>('VENDEDOR');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const { login, register, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    
    if (!isLogin && !acceptTerms) {
      setLocalError('Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password, role, companyName, phone);
      }
      navigate('/');
    } catch (err) {
      // Error handled by context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-6 shadow-lg shadow-blue-500/20"
            >
              <TrendingUp className="text-white" size={32} />
            </motion.div>
            <h1 className="text-3xl font-black text-white tracking-tight mb-2">MASTER MARKETING</h1>
            <div className="inline-block px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full mb-4">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                <Shield size={12} />
                15 Días de Prueba Gratis
              </p>
            </div>
            <p className="text-slate-400 text-sm">
              {isLogin ? 'Bienvenido de nuevo. Ingresa tus credenciales.' : 'Crea tu cuenta para comenzar a gestionar tu negocio.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Nombre Completo</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input 
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre"
                        className="w-full bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Nombre de la Empresa</label>
                    <div className="relative">
                      <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input 
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Mi Empresa S.A."
                        className="w-full bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Teléfono de Contacto</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input 
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+52 55 1234 5678"
                        className="w-full bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Rol de Usuario</label>
                    <select 
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full bg-slate-800/50 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                    >
                      <option value="VENDEDOR">Vendedor (Ventas y CRM)</option>
                      <option value="SUPERVISOR">Supervisor (Operaciones)</option>
                      <option value="ADMIN">Administrador (Control Total)</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Correo Electrónico</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@empresa.com"
                  className="w-full bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="flex items-start gap-3 py-2">
                <input 
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 focus:ring-blue-500/20"
                />
                <label htmlFor="terms" className="text-xs text-slate-400 leading-relaxed">
                  Acepto los <button type="button" onClick={() => setShowPolicy(true)} className="text-blue-500 hover:underline">Términos y Condiciones</button> y la <button type="button" onClick={() => setShowPolicy(true)} className="text-blue-500 hover:underline">Política de Privacidad</button>. Entiendo que recibiré 15 días de prueba gratuita.
                </label>
              </div>
            )}

            {(error || localError) && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg flex items-center gap-2"
              >
                <AlertCircle size={14} />
                {localError || error}
              </motion.div>
            )}

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="text-center mt-6">
              <button 
                type="button"
                onClick={() => navigate('/privacidad')}
                className="text-slate-500 hover:text-blue-400 text-xs font-medium transition-colors"
              >
                Política de Privacidad
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-slate-400 text-sm hover:text-white transition-colors"
            >
              {isLogin ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
            </button>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-8 text-slate-600 text-xs font-medium uppercase tracking-widest">
          <button onClick={() => setShowPolicy(true)} className="hover:text-slate-400 transition-colors">Políticas</button>
          <span>Seguridad SSL</span>
          <span>SaaS Enterprise</span>
          <span>v1.0.4</span>
        </div>
      </motion.div>

      <AnimatePresence>
        {showPolicy && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col rounded-3xl shadow-2xl"
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Shield className="text-blue-500" size={24} />
                  Políticas de Master Marketing
                </h3>
                <button onClick={() => setShowPolicy(false)} className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 overflow-y-auto bg-slate-900/50">
                <PrivacyPolicy />
              </div>
              <div className="p-6 border-t border-slate-800 bg-slate-900/50 flex justify-end">
                <button 
                  onClick={() => setShowPolicy(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PublicPrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-950 p-8 flex justify-center items-start overflow-y-auto">
      <div className="w-full max-w-3xl bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl relative mt-8 mb-8">
        <button 
          onClick={() => navigate('/login')}
          className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full text-sm font-medium"
        >
          <ArrowRight className="rotate-180" size={16} />
          Volver
        </button>
        <div className="mt-8">
          <PrivacyPolicy />
        </div>
      </div>
    </div>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Loader2 className="text-blue-500 animate-spin" size={48} />
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/privacidad" element={<PublicPrivacyPolicy />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main 
        className="flex-1 ml-64 min-h-screen bg-cover bg-fixed bg-center bg-no-repeat flex flex-col"
        style={{ backgroundImage: 'url(/fondomc.jpg)' }}
      >
        <header 
          className="h-20 bg-cover bg-center bg-no-repeat border-b border-slate-200/50 flex items-center px-8 sticky top-0 z-20 shadow-sm"
          style={{ backgroundImage: 'url(/header.gif)' }}
        >
          <div className="bg-white/40 backdrop-blur-md px-4 py-2 rounded-lg border border-white/50">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Panel de Control</h2>
          </div>
        </header>
        <div className="flex-1 bg-white/70 backdrop-blur-[2px]">
          <Routes>
            <Route path="/" element={
              ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'].includes(user.role) 
                ? <Dashboard /> 
                : <Navigate to="/compras" replace />
            } />
            <Route path="/superadmin" element={<SuperadminView />} />
            <Route path="/usuarios" element={<UsersView />} />
            <Route path="/productos" element={<ItemsList type="PRODUCTO" />} />
            <Route path="/servicios" element={<ItemsList type="SERVICIO" />} />
            <Route path="/ventas" element={<SalesModule />} />
            <Route path="/compras" element={<PurchasesModule />} />
            <Route path="/inventario" element={<InventoryView />} />
            <Route path="/proveedores" element={<ProvidersView />} />
            <Route path="/clientes" element={<ClientsView />} />
            <Route path="/leads" element={<LeadsManagement />} />
            <Route path="/prospectos" element={<ProspectsView />} />
            <Route path="/gestion-comercial" element={<CommercialManagement />} />
            <Route path="/marketing" element={<MarketingIA />} />
            <Route path="/generador" element={<CampaignGenerator />} />
            <Route path="/membresia" element={<SubscriptionView />} />
            <Route path="/logs" element={<LogsView />} />
            <Route path="/configuracion" element={<ConfigView />} />
            <Route path="/precios" element={<PricesView />} />
            <Route path="/privacidad" element={<PrivacyPolicy />} />
            {/* Add other routes as needed */}
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
