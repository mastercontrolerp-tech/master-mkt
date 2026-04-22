import React, { useState, useEffect } from 'react';
import { Target, Search, Plus, PhoneCall, Calendar, X, CheckSquare, Clock } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { Lead, LeadResult } from '../types';

const ProspectosView: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Management Modal
  const [isManagementModalOpen, setIsManagementModalOpen] = useState(false);
  const [currentLead, setCurrentLead] = useState<Lead | null>(null);
  
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);

  const fetchHistory = async (lead: Lead) => {
    try {
      setCurrentLead(lead);
      const res = await fetch(`/api/leads/${lead.id}/history`);
      const data = await res.json();
      setHistoryLogs(data);
      setIsHistoryModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };
  
  // Form State
  const [tipoAccion, setTipoAccion] = useState<LeadResult>('VOLVER_A_LLAMAR');
  const [notas, setNotas] = useState('');
  const [fechaProgramada, setFechaProgramada] = useState('');

  // Base Load Modal
  const [isBaseModalOpen, setIsBaseModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProspect, setNewProspect] = useState({ nombre: '', email: '', telefono: '', campaña: 'Manual' });

  const fetchLeads = async () => {
    try {
      // If Vendedor, get only their leads
      const url = user?.role === 'VENDEDOR' ? `/api/leads?vendedorId=${user.id}` : '/api/leads';
      const res = await fetch(url);
      setLeads(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [user]);

  const handleCreateProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProspect, vendedorId: user?.id })
      });
      setIsCreateModalOpen(false);
      setNewProspect({ nombre: '', email: '', telefono: '', campaña: 'Manual' });
      fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBaseLoad = async () => {
    // Simulate loading a base of 3 people
    const fakeBase = [
      { nombre: 'Corporativo Gamma', email: 'contacto@gamma.com', telefono: '5551234567', campaña: 'Base Fría 1' },
      { nombre: 'Insumos Delta', email: 'compras@delta.com', telefono: '8119876543', campaña: 'Base Fría 1' },
      { nombre: 'Servicios Omega', email: 'hola@omega.com', telefono: '3334567890', campaña: 'Base Fría 1' },
    ];
    
    for (const lead of fakeBase) {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead) // No vendedorId so it stays unassigned and can be assigned by manager
      });
    }
    
    setIsBaseModalOpen(false);
    fetchLeads();
  };

  const currentRole = user?.role;
  const canLoadBase = currentRole === 'SUPERADMIN' || currentRole === 'ADMIN' || currentRole === 'GERENTE' || currentRole === 'SUPERVISOR';

  const handleSaveManagement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLead) return;

    try {
      await fetch(`/api/leads/${currentLead.id}/management`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoAccion,
          notas,
          vendedorId: user?.id,
          // Only send date if the action requires a task
          fechaProgramada: ['VOLVER_A_LLAMAR', 'MANDAR_INFORMACION', 'VISITA', 'LLAMADA', 'VIDEOLLAMADA'].includes(tipoAccion) ? fechaProgramada : undefined
        })
      });
      setIsManagementModalOpen(false);
      setNotas('');
      setFechaProgramada('');
      fetchLeads();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const needsDate = ['VOLVER_A_LLAMAR', 'MANDAR_INFORMACION', 'VISITA', 'LLAMADA', 'VIDEOLLAMADA'].includes(tipoAccion);

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Prospectos</h1>
          <p className="text-slate-500">Manejo de base asignada y seguimiento de leads</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative">
             <input 
               type="text" 
               placeholder="Buscar prospecto..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-64 focus:ring-2 focus:ring-blue-500/20"
             />
             <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
           </div>
           
           <button 
             onClick={() => setIsCreateModalOpen(true)}
             className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
           >
             <Plus size={18} />
             Nuevo
           </button>
           
           {canLoadBase && (
             <button 
               onClick={() => setIsBaseModalOpen(true)}
               className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
             >
               <Target size={18} />
               Cargar Base
             </button>
           )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Fecha de registro</th>
                <th className="px-6 py-4">Prospecto</th>
                <th className="px-6 py-4">Último Evento</th>
                <th className="px-6 py-4">Intentos de contacto</th>
                <th className="px-6 py-4">Próxima tarea</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500">
                     {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{lead.nombre}</div>
                    <div className="text-xs text-slate-500">{lead.email} • {lead.telefono}</div>
                  </td>
                  <td className="px-6 py-4">
                     {lead.ultimoEvento ? (
                        <div>
                          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                            {lead.ultimoEvento.replace(/_/g, ' ')}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {new Date(lead.ultimoEventoFecha!).toLocaleString()}
                          </div>
                        </div>
                     ) : (
                        <span className="text-slate-400 text-sm italic">Sin eventos</span>
                     )}
                  </td>
                  <td className="px-6 py-4 text-center">
                     <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-sm">
                       {lead.intentosContacto || 0}
                     </span>
                  </td>
                  <td className="px-6 py-4">
                     {lead.proximaTareaFecha ? (
                       <div className="flex items-center gap-1 text-sm text-amber-600">
                         <Calendar size={14} />
                         <span>{new Date(lead.proximaTareaFecha).toLocaleDateString()}</span>
                       </div>
                     ) : (
                       <span className="text-slate-400 text-sm">Ninguna</span>
                     )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => fetchHistory(lead)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded font-semibold text-sm hover:bg-slate-200 transition-colors"
                      >
                        Historial
                      </button>
                      <button 
                        onClick={() => {
                          setCurrentLead(lead);
                          setTipoAccion('VOLVER_A_LLAMAR');
                          setIsManagementModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded font-semibold text-sm hover:bg-blue-100 transition-colors"
                      >
                        Registrar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No hay prospectos para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Nuevo Prospecto</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProspect} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre Completo / Empresa</label>
                <input required type="text" value={newProspect.nombre} onChange={e => setNewProspect({...newProspect, nombre: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                <input required type="email" value={newProspect.email} onChange={e => setNewProspect({...newProspect, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Teléfono</label>
                <input required type="text" value={newProspect.telefono} onChange={e => setNewProspect({...newProspect, telefono: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Origen / Campaña</label>
                <input required type="text" value={newProspect.campaña} onChange={e => setNewProspect({...newProspect, campaña: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Guardar Prospecto</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isBaseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden p-6 text-center">
            <Target size={48} className="mx-auto text-blue-500 mb-4" />
            <h3 className="font-bold text-lg text-slate-900 mb-2">Carga de Base de Datos</h3>
            <p className="text-slate-500 mb-6 font-sm">
              Sube tu archivo CSV o Excel con los leads generados y se insertarán en la lista general de prospectos sin asignar.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setIsBaseModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
              <button onClick={handleBaseLoad} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simular Carga de CSV</button>
            </div>
          </div>
        </div>
      )}

      {isHistoryModalOpen && currentLead && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                 <h3 className="font-bold text-lg text-slate-900">Historial de Gestión</h3>
                 <p className="text-sm text-slate-500">{currentLead.nombre}</p>
              </div>
              <button onClick={() => setIsHistoryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
              {historyLogs.length === 0 ? (
                <p className="text-center text-slate-500 italic">No hay historial de gestión para este prospecto.</p>
              ) : (
                historyLogs.map(log => {
                  const data = JSON.parse(log.valorNuevo);
                  return (
                    <div key={log.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded inline-block">
                          {data.tipoAccion.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {data.notas && (
                        <p className="text-sm text-slate-700 mt-2 bg-white p-2 rounded border border-slate-100">
                          "{data.notas}"
                        </p>
                      )}
                      <p className="text-xs text-slate-500 mt-2">Por: {log.usuarioNombre}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {isManagementModalOpen && currentLead && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Registrar Gestión</h3>
              <button onClick={() => setIsManagementModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveManagement} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                 <p className="text-xs text-slate-500 uppercase font-bold">Prospecto</p>
                 <p className="font-semibold text-slate-900">{currentLead.nombre}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Resultado de Seguimiento</label>
                <select 
                  value={tipoAccion} 
                  onChange={e => setTipoAccion(e.target.value as LeadResult)} 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20 font-semibold text-slate-700"
                >
                  <option value="VOLVER_A_LLAMAR">Volver a llamar</option>
                  <option value="MANDAR_INFORMACION">Mandar información</option>
                  <option value="NO_LE_INTERESA">No le interesa</option>
                  <option value="NO_CONTESTA">No contesta</option>
                  <option value="BUZON">Buzón</option>
                  <option value="UNAVIABLE">Cliente "Unaviable"</option>
                  <option value="VISITA">Visita</option>
                  <option value="LLAMADA">Llamada</option>
                  <option value="VIDEOLLAMADA">Videollamada</option>
                </select>
              </div>

              {needsDate && (
                <div>
                  <label className="block text-xs font-bold text-blue-600 mb-1 flex items-center gap-1">
                     <Calendar size={14} /> Fecha y Hora para Tarea (Automática)
                  </label>
                  <input 
                    type="datetime-local" 
                    required 
                    value={fechaProgramada} 
                    onChange={e => setFechaProgramada(e.target.value)} 
                    className="w-full px-3 py-2 border border-blue-200 bg-blue-50 rounded-lg focus:ring-2 focus:ring-blue-500/20" 
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Esto creará una alerta en tu Dashboard de Agenda.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notas de Gestión (Opcional)</label>
                <textarea 
                  value={notas} 
                  onChange={e => setNotas(e.target.value)} 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" 
                  rows={3} 
                  placeholder="Detalles de la llamada, acuerdos..." 
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsManagementModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
                  Guardar Gestión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProspectosView;
