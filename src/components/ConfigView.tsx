import React, { useState, useEffect } from 'react';
import { Settings, Save, Building2, Phone, Mail, Clock, Briefcase, Facebook, Instagram, Search, CheckCircle2, XCircle } from 'lucide-react';
import { CompanyConfig } from '../types';

const ConfigView: React.FC = () => {
  const [config, setConfig] = useState<CompanyConfig | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [socialStatus, setSocialStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => setConfig(data));
      
    fetch('/api/social/status')
      .then(res => res.json())
      .then(data => setSocialStatus(data));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    setIsSaving(false);
  };

  if (!config) return <div className="p-8">Cargando...</div>;

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Configuración de Empresa</h1>
        <p className="text-slate-500">Administra la identidad y datos de contacto de tu negocio</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <form onSubmit={handleSave} className="p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <Building2 size={16} className="text-slate-400" />
                Nombre de la Empresa
              </label>
              <input 
                type="text"
                value={config.nombre}
                onChange={(e) => setConfig({ ...config, nombre: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <Briefcase size={16} className="text-slate-400" />
                Giro del Negocio
              </label>
              <input 
                type="text"
                value={config.giro}
                onChange={(e) => setConfig({ ...config, giro: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <Phone size={16} className="text-slate-400" />
                  Teléfono
                </label>
                <input 
                  type="text"
                  value={config.telefono}
                  onChange={(e) => setConfig({ ...config, telefono: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <Mail size={16} className="text-slate-400" />
                  Correo Electrónico
                </label>
                <input 
                  type="email"
                  value={config.correo}
                  onChange={(e) => setConfig({ ...config, correo: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <Clock size={16} className="text-slate-400" />
                Horario de Atención
              </label>
              <input 
                type="text"
                value={config.horario}
                onChange={(e) => setConfig({ ...config, horario: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Settings size={20} className="text-slate-400" />
              Cuentas Vinculadas
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'text-blue-600', bg: 'bg-blue-50' },
                { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-600', bg: 'bg-pink-50' },
                { id: 'tiktok', name: 'TikTok', icon: () => <span className="font-bold text-lg">t</span>, color: 'text-slate-900', bg: 'bg-slate-100' },
                { id: 'google', name: 'Google', icon: Search, color: 'text-red-500', bg: 'bg-red-50' }
              ].map(platform => {
                const isConnected = socialStatus[platform.id]?.connected;
                return (
                  <div key={platform.id} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${isConnected ? 'border-green-200 bg-green-50/30' : 'border-slate-100 bg-slate-50'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${platform.bg} ${platform.color}`}>
                      <platform.icon size={20} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{platform.name}</span>
                    {isConnected ? (
                      <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 size={12} /> Conectado
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <XCircle size={12} /> No vinculado
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button 
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              <Save size={18} />
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfigView;
