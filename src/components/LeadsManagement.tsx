import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  UserPlus, 
  Mail, 
  Phone, 
  Calendar, 
  Target, 
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreVertical,
  ChevronRight,
  Users,
  TrendingUp,
  MessageSquare,
  Sparkles,
  Loader2,
  X,
  Send
} from 'lucide-react';
import { Lead, User as UserType, LeadEstado } from '../types';
import { GoogleGenAI } from "@google/genai";
import { useAuth } from '../AuthContext';

const LeadsManagement: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [vendedores, setVendedores] = useState<UserType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<LeadEstado | 'TODOS'>('TODOS');
  const [isAssigning, setIsAssigning] = useState<string | null>(null);
  const [isReplying, setIsReplying] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);

  useEffect(() => {
    fetchLeads();
    if (user?.role !== 'VENDEDOR') {
      fetchVendedores();
    }
  }, [user]);

  const fetchLeads = async () => {
    try {
      const url = user?.role === 'VENDEDOR' ? `/api/leads?vendedorId=${user.id}` : '/api/leads';
      const res = await fetch(url);
      const data = await res.json();
      setLeads(data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  const fetchVendedores = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setVendedores(data.filter((u: UserType) => u.role === 'VENDEDOR'));
    } catch (error) {
      console.error('Error fetching vendedores:', error);
    }
  };

  const assignLead = async (leadId: string, vendedorId: string) => {
    try {
      await fetch('/api/leads/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, vendedorId }),
      });
      setIsAssigning(null);
      fetchLeads();
    } catch (error) {
      console.error('Error assigning lead:', error);
    }
  };

  const generateAIReply = async (lead: Lead) => {
    setIsGeneratingReply(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Genera una respuesta profesional y persuasiva para un nuevo lead:
        Nombre: ${lead.nombre}
        Campaña: ${lead.campaña}
        
        La respuesta debe ser cordial, agradecer el interés y proponer una breve llamada de 5 minutos.
        Mantén un tono ejecutivo pero cercano.`,
      });
      setReplyContent(response.text || '');
    } catch (error) {
      console.error('Error generating AI reply:', error);
    } finally {
      setIsGeneratingReply(false);
    }
  };

  const sendReply = async (leadId: string) => {
    try {
      await fetch('/api/leads/auto-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, message: replyContent }),
      });
      setIsReplying(null);
      setReplyContent('');
      // Update lead state locally to CONTACTADO
      setLeads(leads.map(l => l.id === leadId ? { ...l, estado: 'CONTACTADO' } : l));
    } catch (error) {
      console.error('Error sending reply:', error);
    }
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         l.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterEstado === 'TODOS' || l.estado === filterEstado;
    return matchesSearch && matchesFilter;
  });

  const getEstadoColor = (estado: LeadEstado) => {
    switch (estado) {
      case 'NUEVO': return 'bg-blue-100 text-blue-700';
      case 'CONTACTADO': return 'bg-yellow-100 text-yellow-700';
      case 'COTIZADO': return 'bg-purple-100 text-purple-700';
      case 'CONVERTIDO': return 'bg-green-100 text-green-700';
      case 'PERDIDO': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">CRM de Leads</h1>
          <p className="text-slate-500">Gestiona y asigna prospectos para maximizar conversiones.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            <UserPlus size={18} />
            Nuevo Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Users size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Total Leads</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{leads.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <Clock size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Sin Asignar</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{leads.filter(l => !l.vendedorId).length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <CheckCircle2 size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Convertidos</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{leads.filter(l => l.estado === 'CONVERTIDO').length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <TrendingUp size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Tasa Conversión</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {leads.length > 0 ? ((leads.filter(l => l.estado === 'CONVERTIDO').length / leads.length) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-400" />
              <select
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value as any)}
                className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all"
              >
                <option value="TODOS">Todos los Estados</option>
                <option value="NUEVO">Nuevo</option>
                <option value="CONTACTADO">Contactado</option>
                <option value="COTIZADO">Cotizado</option>
                <option value="CONVERTIDO">Convertido</option>
                <option value="PERDIDO">Perdido</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Lead</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">Campaña</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Asignado a</th>
                <th className="px-6 py-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                        {lead.nombre.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{lead.nombre}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar size={12} />
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-600 flex items-center gap-1">
                        <Mail size={12} className="text-slate-400" />
                        {lead.email}
                      </p>
                      <p className="text-xs text-slate-600 flex items-center gap-1">
                        <Phone size={12} className="text-slate-400" />
                        {lead.telefono}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md">
                      {lead.campaña}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase",
                      getEstadoColor(lead.estado)
                    )}>
                      {lead.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {isAssigning === lead.id && user?.role !== 'VENDEDOR' ? (
                      <select
                        autoFocus
                        onBlur={() => setIsAssigning(null)}
                        onChange={(e) => assignLead(lead.id, e.target.value)}
                        className="text-xs p-1 border rounded-md"
                      >
                        <option value="">Seleccionar...</option>
                        {vendedores.map(v => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    ) : (
                      <div 
                        onClick={() => user?.role !== 'VENDEDOR' && setIsAssigning(lead.id)}
                        className={`flex items-center gap-2 text-xs text-slate-600 ${user?.role !== 'VENDEDOR' ? 'hover:text-blue-600 cursor-pointer' : ''} transition-colors`}
                      >
                        <User size={14} className={lead.vendedorId ? "text-blue-500" : "text-slate-300"} />
                        {lead.vendedorId ? vendedores.find(v => v.id === lead.vendedorId)?.name || 'Asignado' : 'Sin asignar'}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setIsReplying(lead.id);
                          generateAIReply(lead);
                        }}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all flex items-center gap-1 text-xs font-bold"
                        title="Auto-Responder con IA"
                      >
                        <Sparkles size={16} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isReplying && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-blue-600" />
                  <h3 className="font-bold text-slate-900">Auto-Respuesta IA</h3>
                </div>
                <button onClick={() => setIsReplying(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-600 font-bold uppercase mb-2">Sugerencia de IA</p>
                  {isGeneratingReply ? (
                    <div className="flex items-center gap-2 text-blue-400">
                      <Loader2 size={16} className="animate-spin" />
                      <span className="text-sm">Generando respuesta...</span>
                    </div>
                  ) : (
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="w-full h-40 bg-transparent border-none focus:ring-0 text-sm text-slate-700 resize-none"
                    />
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsReplying(null)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => sendReply(isReplying)}
                    disabled={!replyContent || isGeneratingReply}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                  >
                    <Send size={18} />
                    Enviar Respuesta
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default LeadsManagement;
