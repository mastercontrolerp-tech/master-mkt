import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Check, 
  Zap, 
  Shield, 
  Rocket, 
  Clock, 
  CreditCard, 
  Building2, 
  Phone, 
  Mail, 
  MapPin,
  TrendingUp,
  Users,
  Globe,
  Sparkles
} from 'lucide-react';
import { CompanyConfig } from '../types';

const plans = [
  {
    id: 'BASIC',
    name: 'Básico',
    price: 1500,
    icon: Rocket,
    features: [
      'Hasta 500 leads/mes',
      '2 redes sociales',
      'CRM básico',
      'Soporte por email',
      '1 usuario administrador'
    ],
    color: 'bg-blue-50 text-blue-600',
    buttonColor: 'bg-blue-600 hover:bg-blue-700'
  },
  {
    id: 'PRO',
    name: 'Profesional',
    price: 3000,
    icon: Zap,
    features: [
      'Leads ilimitados',
      'Todas las redes sociales',
      'CRM avanzado + IA',
      'Soporte prioritario 24/7',
      'Hasta 5 usuarios',
      'Generador de campañas IA'
    ],
    color: 'bg-purple-50 text-purple-600',
    buttonColor: 'bg-purple-600 hover:bg-purple-700',
    popular: true
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 5000,
    icon: Shield,
    features: [
      'Todo lo de Pro',
      'Usuarios ilimitados',
      'API access',
      'Account Manager dedicado',
      'Personalización de marca blanca',
      'Reportes avanzados ROI'
    ],
    color: 'bg-slate-900 text-white',
    buttonColor: 'bg-slate-900 hover:bg-slate-800'
  }
];

const SubscriptionView: React.FC = () => {
  const [config, setConfig] = useState<CompanyConfig | null>(null);

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => setConfig(data));
  }, []);

  if (!config) return null;

  const trialDaysLeft = config.subscription ? Math.ceil((new Date(config.subscription.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Planes y Membresía</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          Elige el plan que mejor se adapte al crecimiento de tu empresa. Potencia tu marketing con IA.
        </p>
      </div>

      {config.subscription?.status === 'TRIAL' && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 bg-blue-600 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Clock size={120} />
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-md">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-blue-100 text-sm font-bold uppercase tracking-wider">Periodo de Prueba Activo</p>
              <p className="text-2xl font-bold">Te quedan {trialDaysLeft} días de prueba gratuita</p>
            </div>
          </div>
          <button className="relative z-10 px-8 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg">
            Actualizar Ahora
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={cn(
              "relative bg-white p-8 rounded-2xl shadow-sm border transition-all hover:shadow-xl hover:-translate-y-1",
              plan.popular ? "border-purple-500 ring-1 ring-purple-500" : "border-slate-200"
            )}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-purple-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                Más Popular
              </div>
            )}
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", plan.color)}>
              <plan.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-extrabold text-slate-900">${plan.price}</span>
              <span className="text-slate-500 font-medium">/mes</span>
            </div>
            <ul className="space-y-4 mb-8">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                  <Check size={18} className="text-green-500 mt-0.5 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button className={cn(
              "w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg",
              plan.buttonColor
            )}>
              Seleccionar Plan
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Building2 size={20} className="text-blue-600" />
            Información de la Empresa
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nombre</p>
              <p className="text-sm font-medium text-slate-700">{config.nombre}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Giro</p>
              <p className="text-sm font-medium text-slate-700">{config.giro}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Teléfono</p>
              <p className="text-sm font-medium text-slate-700">{config.telefono}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</p>
              <p className="text-sm font-medium text-slate-700">{config.correo}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tamaño</p>
              <p className="text-sm font-medium text-slate-700">{config.tamaño}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ubicación</p>
              <p className="text-sm font-medium text-slate-700">{config.ubicacion}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
          <div className="absolute bottom-0 right-0 p-8 opacity-10">
            <CreditCard size={120} />
          </div>
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <CreditCard size={20} className="text-blue-400" />
            Método de Pago
          </h3>
          <div className="bg-white/10 p-6 rounded-xl border border-white/10 backdrop-blur-md mb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center text-[10px] font-bold">VISA</div>
                <p className="text-sm font-medium">•••• •••• •••• 4242</p>
              </div>
              <span className="text-xs text-slate-400">Exp: 12/28</span>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-400">Titular: {config.nombre}</p>
              <button className="text-xs text-blue-400 font-bold hover:text-blue-300 transition-colors">Editar</button>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <Shield size={14} className="text-green-400" />
            Pagos seguros procesados por Stripe. Encriptación de 256 bits.
          </div>
        </div>
      </div>
    </div>
  );
};

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default SubscriptionView;
