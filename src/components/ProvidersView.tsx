import React, { useState, useEffect } from 'react';
import { Truck, Plus, Search, Phone, Mail, MapPin, ExternalLink, Package, ShoppingCart, Clock, DollarSign } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

const ProvidersView: React.FC = () => {
  const [providers, setProviders] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<any | null>(null);
  const [providerDetails, setProviderDetails] = useState<any | null>(null);

  const fetchData = async () => {
    const [provRes, itemsRes, purchRes] = await Promise.all([
      fetch('/api/providers'),
      fetch('/api/items'),
      fetch('/api/purchases')
    ]);
    setProviders(await provRes.json());
    setItems(await itemsRes.json());
    setPurchases(await purchRes.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewDetails = async (provider: any) => {
    setSelectedProvider(provider);
    const response = await fetch(`/api/providers/${provider.id}`);
    const data = await response.json();
    setProviderDetails(data);
  };

  const filteredProviders = providers.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.contacto.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Directorio de Proveedores</h1>
          <p className="text-slate-500">Gestión de alianzas comerciales y abastecimiento</p>
        </div>
        
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} />
          Nuevo Proveedor
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar proveedor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Empresa</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Categoría</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProviders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No hay proveedores registrados aún.
                  </td>
                </tr>
              ) : (
                filteredProviders.map((provider) => (
                  <tr key={provider.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                          <Truck size={16} />
                        </div>
                        <span className="font-medium text-slate-900">{provider.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{provider.contacto}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-2">
                        <Phone size={12} className="text-slate-400" />
                        {provider.telefono}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-2">
                        <Mail size={12} className="text-slate-400" />
                        {provider.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-[10px] font-bold">
                        {provider.categoria}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedProvider(provider)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                        title="Ver Detalles"
                      >
                        <ExternalLink size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProvider && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selectedProvider.nombre}</h3>
                <p className="text-sm text-slate-500">Detalles del Proveedor</p>
              </div>
              <button onClick={() => setSelectedProvider(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-8">
              {/* Info General */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Phone size={14} />
                    <span className="text-xs font-bold uppercase">Contacto</span>
                  </div>
                  <p className="font-medium text-slate-900">{selectedProvider.contacto}</p>
                  <p className="text-sm text-slate-600">{selectedProvider.telefono}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Mail size={14} />
                    <span className="text-xs font-bold uppercase">Email</span>
                  </div>
                  <p className="font-medium text-slate-900 truncate" title={selectedProvider.email}>{selectedProvider.email}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Clock size={14} />
                    <span className="text-xs font-bold uppercase">Tiempo de Surtido</span>
                  </div>
                  <p className="font-medium text-slate-900">{selectedProvider.tiempo_entrega || 0} días</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <DollarSign size={14} />
                    <span className="text-xs font-bold uppercase">Costo de Envío</span>
                  </div>
                  <p className="font-medium text-slate-900">
                    {selectedProvider.cobra_envio ? 'Sí cobra envío' : 'Envío Gratis'}
                  </p>
                </div>
              </div>

              {/* Productos que maneja */}
              <div>
                <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Package size={18} className="text-blue-600" />
                  Productos que Maneja
                </h4>
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Producto</th>
                        <th className="px-4 py-3 font-medium">Categoría</th>
                        <th className="px-4 py-3 font-medium">Costo</th>
                        <th className="px-4 py-3 font-medium">Stock Actual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.filter(i => i.proveedorId === selectedProvider.id).map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">{item.nombre}</td>
                          <td className="px-4 py-3 text-slate-600">{item.categoria}</td>
                          <td className="px-4 py-3 text-slate-900">{formatCurrency(item.costo)}</td>
                          <td className="px-4 py-3 text-slate-600">{item.stock}</td>
                        </tr>
                      ))}
                      {items.filter(i => i.proveedorId === selectedProvider.id).length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                            No hay productos asociados a este proveedor.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Historial de Compras */}
              <div>
                <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <ShoppingCart size={18} className="text-emerald-600" />
                  Historial de Compras
                </h4>
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Folio</th>
                        <th className="px-4 py-3 font-medium">Fecha</th>
                        <th className="px-4 py-3 font-medium">Estado</th>
                        <th className="px-4 py-3 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {purchases.filter(p => p.proveedorId === selectedProvider.id).map(purchase => (
                        <tr key={purchase.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono text-slate-500">{purchase.id}</td>
                          <td className="px-4 py-3 text-slate-600">{new Date(purchase.fecha).toLocaleDateString()}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                              purchase.estado === 'RECIBIDO' ? 'bg-emerald-50 text-emerald-700' :
                              purchase.estado === 'PARCIAL' ? 'bg-blue-50 text-blue-700' :
                              'bg-amber-50 text-amber-700'
                            }`}>
                              {purchase.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900 text-right">{formatCurrency(purchase.total)}</td>
                        </tr>
                      ))}
                      {purchases.filter(p => p.proveedorId === selectedProvider.id).length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                            No hay compras registradas a este proveedor.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setSelectedProvider(null)}
                className="px-6 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProvidersView;
