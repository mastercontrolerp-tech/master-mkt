import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Lead, User } from '../types';
import { Target, Users, Search, Activity, RefreshCw } from 'lucide-react';

const CommercialManagement: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [vendors, setVendors] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<string>('ALL');

  const fetchData = async () => {
    try {
      const [leadsRes, usersRes] = await Promise.all([
        fetch('/api/leads'),
        fetch('/api/users')
      ]);
      const leadsData = await leadsRes.json();
      const usersData = await usersRes.json();
      
      setLeads(leadsData);
      setVendors(usersData.filter((u: User) => u.role === 'VENDEDOR'));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async (leadId: string, vendedorId: string) => {
    try {
      await fetch('/api/leads/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, vendedorId })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVendor = selectedVendor === 'ALL' ? true : 
                          selectedVendor === 'UNASSIGNED' ? !l.vendedorId : 
                          l.vendedorId === selectedVendor;
    return matchesSearch && matchesVendor;
  });

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión Comercial y Asignación</h1>
          <p className="text-slate-500">Vista de Supervisores y Gerentes para asignación de bases</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative">
             <input 
               type="text" 
               placeholder="Buscar prospecto..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-64 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
             />
             <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
           </div>
           
           <select 
             value={selectedVendor} 
             onChange={e => setSelectedVendor(e.target.value)}
             className="px-4 py-2 border rounded-lg bg-white shadow-sm font-semibold text-slate-700"
           >
             <option value="ALL">Todos los Prospectos</option>
             <option value="UNASSIGNED">No Asignados (Base Libre)</option>
             {vendors.map(v => (
               <option key={v.id} value={v.id}>Asignados a {v.nombre}</option>
             ))}
           </select>

           <button onClick={fetchData} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 bg-white">
             <RefreshCw size={20} className="text-slate-500" />
           </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Prospecto / Origen</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Estadísticas</th>
                <th className="px-6 py-4">Vendedor Asignado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{lead.nombre}</div>
                    <div className="text-xs text-slate-500">{lead.email} • {lead.telefono}</div>
                    <div className="text-[10px] uppercase font-bold text-indigo-500 mt-1">Origen: {lead.campaña || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4">
                     <span className={`text-xs font-bold px-2 py-1 rounded inline-block
                        ${lead.estado === 'CONVERTIDO' ? 'bg-emerald-100 text-emerald-700' : 
                          lead.estado === 'NUEVO' ? 'bg-blue-100 text-blue-700' : 
                          'bg-amber-100 text-amber-700'}`}>
                       {lead.estado}
                     </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                     <div className="flex flex-col gap-1 text-xs">
                        {lead.ultimoEvento ? (
                          <span className="font-semibold text-slate-700">Último: {lead.ultimoEvento.replace(/_/g, ' ')}</span>
                        ) : (
                          <span className="text-slate-400 italic">Sin gestión</span>
                        )}
                        <span>Contactos: <strong className="text-blue-600">{lead.intentosContacto || 0}</strong></span>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                     {lead.estado === 'CONVERTIDO' ? (
                       <span className="text-sm font-semibold text-emerald-600">Cliente Convertido</span>
                     ) : (
                       <select 
                         value={lead.vendedorId || ''}
                         onChange={(e) => handleAssign(lead.id, e.target.value)}
                         className="w-full text-sm border-slate-200 rounded focus:ring-blue-500"
                       >
                         <option value="">Sin asignar</option>
                         {vendors.map(v => (
                           <option key={v.id} value={v.id}>{v.nombre}</option>
                         ))}
                       </select>
                     )}
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No se encontraron prospectos para el criterio seleccionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CommercialManagement;
