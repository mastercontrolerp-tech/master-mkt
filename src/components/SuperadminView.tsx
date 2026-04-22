import React, { useState } from 'react';
import { Building2, Users, DollarSign, Activity, Search, ShieldAlert, Power } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

const SuperadminView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data for SaaS tenants
  const tenants = [
    { id: 't1', name: 'Master Marketing', plan: 'ENTERPRISE', users: 15, mrr: 299, status: 'ACTIVE', createdAt: '2025-01-15' },
    { id: 't2', name: 'Tech Solutions SA', plan: 'PRO', users: 8, mrr: 99, status: 'ACTIVE', createdAt: '2025-02-20' },
    { id: 't3', name: 'Comercializadora del Norte', plan: 'BASIC', users: 3, mrr: 29, status: 'ACTIVE', createdAt: '2025-03-10' },
    { id: 't4', name: 'Servicios Rápidos', plan: 'TRIAL', users: 1, mrr: 0, status: 'TRIAL', createdAt: '2025-04-01' },
    { id: 't5', name: 'Agencia Creativa', plan: 'PRO', users: 5, mrr: 99, status: 'SUSPENDED', createdAt: '2024-11-05' },
  ];

  const totalMRR = tenants.reduce((acc, t) => acc + (t.status === 'ACTIVE' ? t.mrr : 0), 0);
  const activeTenants = tenants.filter(t => t.status === 'ACTIVE').length;
  const totalUsers = tenants.reduce((acc, t) => acc + t.users, 0);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="text-red-600" />
            Panel Superadmin (SaaS)
          </h1>
          <p className="text-slate-500">Gestión global de inquilinos, suscripciones y MRR del sistema.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Building2 size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Empresas Activas</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{activeTenants}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <DollarSign size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">MRR Global</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalMRR)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Users size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Usuarios Totales</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{totalUsers}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <Activity size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Estado del Sistema</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600">Óptimo</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Empresa</th>
                <th className="px-6 py-4">Plan</th>
                <th className="px-6 py-4">Usuarios</th>
                <th className="px-6 py-4">MRR</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenants.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).map((tenant) => (
                <tr key={tenant.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                        {tenant.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{tenant.name}</p>
                        <p className="text-xs text-slate-500">ID: {tenant.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-2 py-1 bg-blue-50 text-blue-700 rounded-md">
                      {tenant.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                    {tenant.users}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">
                    {formatCurrency(tenant.mrr)}/mes
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                      tenant.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      tenant.status === 'TRIAL' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {tenant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Suspender/Activar">
                      <Power size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SuperadminView;
