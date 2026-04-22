import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Target, 
  MapPin, 
  Building2, 
  TrendingUp, 
  Send, 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  Plus,
  Calendar,
  DollarSign,
  Users
} from 'lucide-react';
import { Campaign } from '../types';
import { GoogleGenAI } from "@google/genai";

const CampaignGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [giro, setGiro] = useState('');
  const [tamaño, setTamaño] = useState('PEQUEÑA');
  const [ubicacion, setUbicacion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [generatedCampaign, setGeneratedCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/campaigns');
      const data = await res.json();
      setCampaigns(data);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !giro || !ubicacion) return;

    setIsGenerating(true);
    setGeneratedCampaign(null);

    try {
      // Send generation request to the actual backend with Gemini setup
      const res = await fetch('/api/campaigns/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, giro, tamaño, ubicacion }),
      });
      const newCampaign = await res.json();

      setGeneratedCampaign(newCampaign);
      setCampaigns(prev => [newCampaign, ...prev]);
    } catch (error) {
      console.error('Error generating campaign:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-10 text-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-bold mb-4"
        >
          <Sparkles size={16} />
          IA Marketing Suite
        </motion.div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Generador de Campañas IA</h1>
        <p className="text-slate-500 mt-2 text-lg">Diseña estrategias publicitarias ganadoras basadas en tendencias reales.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <form onSubmit={handleGenerate} className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 space-y-6 sticky top-8">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              Nueva Estrategia
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Objetivo de la Campaña</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all resize-none h-24"
                  placeholder="Ej: Aumentar ventas de calzado deportivo para el verano..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Giro de Empresa</label>
                  <input
                    type="text"
                    value={giro}
                    onChange={(e) => setGiro(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Ej: Retail"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tamaño</label>
                  <select
                    value={tamaño}
                    onChange={(e) => setTamaño(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all"
                  >
                    <option value="PEQUEÑA">Pequeña</option>
                    <option value="MEDIANA">Mediana</option>
                    <option value="GRANDE">Grande</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ubicación Geográfica</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Ej: Ciudad de México"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 disabled:opacity-50 transition-all shadow-lg"
            >
              {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
              {isGenerating ? 'Generando Estrategia...' : 'Generar con IA'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-8">
          {generatedCampaign && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-blue-600 text-white p-8 rounded-2xl shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Sparkles size={120} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 size={24} className="text-blue-200" />
                  <span className="font-bold tracking-wider text-sm uppercase">Estrategia Generada por Google Vertex AI</span>
                </div>
                <h2 className="text-2xl font-bold mb-4 leading-tight">{generatedCampaign.nombre}</h2>
                <div className="bg-white/10 p-5 rounded-xl backdrop-blur-md mb-6 border border-white/20">
                  <div className="text-blue-50 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                    {generatedCampaign.contenidoAI || "Generando..."}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="bg-white/10 p-4 rounded-xl backdrop-blur-md">
                    <p className="text-blue-100 text-xs mb-1">Inversión Sugerida</p>
                    <p className="text-xl font-bold">${generatedCampaign.inversion}</p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-xl backdrop-blur-md">
                    <p className="text-blue-100 text-xs mb-1">Plataformas</p>
                    <p className="text-sm font-bold truncate">{generatedCampaign.plataformas.join(', ')}</p>
                  </div>
                </div>
                <button className="w-full py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                  Activar Campaña Ahora
                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Campañas Recientes</h3>
              <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md">
                {campaigns.length} Total
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {campaigns.map((c) => (
                <div key={c.id} className="p-6 hover:bg-slate-50 transition-colors group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{c.nombre}</h4>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Calendar size={12} />
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Target size={12} />
                          {c.tipo}
                        </span>
                      </div>
                    </div>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase",
                      c.estado === 'ACTIVA' ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
                    )}>
                      {c.estado}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <DollarSign size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Inversión</p>
                        <p className="text-sm font-bold text-slate-700">${c.inversion}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                        <Users size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Leads</p>
                        <p className="text-sm font-bold text-slate-700">{c.leads}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                        <TrendingUp size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">ROI</p>
                        <p className="text-sm font-bold text-slate-700">{(c.leads * 1.5).toFixed(1)}x</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default CampaignGenerator;
