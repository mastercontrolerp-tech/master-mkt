import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Search, Calendar, Truck, DollarSign, Trash2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../AuthContext';
import { Item } from '../types';

const PurchasesModule: React.FC = () => {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [receivingPurchase, setReceivingPurchase] = useState<any | null>(null);
  const [receiveForm, setReceiveForm] = useState<Record<string, number>>({});
  const [items, setItems] = useState<Item[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [gerentes, setGerentes] = useState<any[]>([]);
  const { user } = useAuth(); // Import useAuth to get the current user role
  
  const [newPurchase, setNewPurchase] = useState({
    proveedorId: '',
    gerenteAutoriza: '',
    fechaElaboracion: new Date().toISOString().split('T')[0],
    fechaEntrega: '',
    items: [] as { itemId: string, nombre: string, cantidad: number, costoUnitario: number, subtotal: number }[]
  });

  const fetchData = async () => {
    const [purchasesRes, itemsRes, providersRes, usersRes] = await Promise.all([
      fetch('/api/purchases'),
      fetch('/api/items'),
      fetch('/api/providers'),
      fetch('/api/users') // Make sure to expose /api/users in server if not already
    ]);
    setPurchases(await purchasesRes.json());
    setItems((await itemsRes.json()).filter((i: Item) => i.tipo === 'PRODUCTO'));
    setProviders(await providersRes.json());
    
    const allUsers = await usersRes.json();
    setGerentes(allUsers.filter((u: any) => ['GERENTE', 'ADMIN', 'SUPERADMIN'].includes(u.role)));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddPurchaseItem = () => {
    setNewPurchase(prev => ({
      ...prev,
      items: [...prev.items, { itemId: '', nombre: '', cantidad: 1, costoUnitario: 0, subtotal: 0 }]
    }));
  };

  const handlePurchaseItemChange = (index: number, field: string, value: any) => {
    const newItems = [...newPurchase.items];
    if (field === 'itemId') {
      const selectedItem = items.find(i => i.id === value);
      newItems[index] = {
        ...newItems[index],
        itemId: value,
        nombre: selectedItem?.nombre || newItems[index].nombre,
        costoUnitario: selectedItem?.costo || 0,
        subtotal: (selectedItem?.costo || 0) * newItems[index].cantidad
      };
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
      if (field === 'cantidad' || field === 'costoUnitario') {
        newItems[index].subtotal = newItems[index].cantidad * newItems[index].costoUnitario;
      }
    }
    setNewPurchase(prev => ({ ...prev, items: newItems }));
  };

  const handleRemovePurchaseItem = (index: number) => {
    setNewPurchase(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const openReceiveModal = (purchase: any) => {
    setReceivingPurchase(purchase);
    const initialForm: Record<string, number> = {};
    purchase.items.forEach((item: any) => {
      const pending = item.cantidad - (item.cantidadRecibida || 0);
      initialForm[item.itemId] = pending > 0 ? pending : 0;
    });
    setReceiveForm(initialForm);
  };

  const handleSubmitReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingPurchase) return;

    const receivedItems = Object.entries(receiveForm).map(([itemId, cantidad]) => ({
      itemId,
      cantidad: cantidad as number
    })).filter(item => item.cantidad > 0);

    if (receivedItems.length === 0) return;

    await fetch(`/api/purchases/${receivingPurchase.id}/receive`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receivedItems })
    });
    
    setReceivingPurchase(null);
    fetchData();
  };

  const handleSavePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPurchase.proveedorId || newPurchase.items.length === 0) return;

    const total = newPurchase.items.reduce((acc, item) => acc + item.subtotal, 0);

    await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newPurchase, total })
    });

    setIsModalOpen(false);
    setNewPurchase({ 
      proveedorId: '', 
      gerenteAutoriza: '', 
      fechaElaboracion: new Date().toISOString().split('T')[0], 
      fechaEntrega: '', 
      items: [] 
    });
    fetchData();
  };

  const handleAuthorize = async (id: string) => {
    await fetch(`/api/purchases/${id}/authorize`, { method: 'POST' });
    fetchData();
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Compras</h1>
          <p className="text-slate-500">Control de abastecimiento y costos de adquisición</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <Plus size={18} />
          Registrar Compra
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar por proveedor o folio..."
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
                <th className="px-6 py-4">Folio</th>
                <th className="px-6 py-4">Fecha Elab.</th>
                <th className="px-6 py-4">Gerente</th>
                <th className="px-6 py-4">Fecha Entrega</th>
                <th className="px-6 py-4">Proveedor</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    No hay registros de compras aún.
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr key={purchase.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{purchase.folio || purchase.id}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(purchase.fecha).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {gerentes.find(g => g.id === purchase.gerenteAutoriza)?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{purchase.fechaEntrega ? new Date(purchase.fechaEntrega).toLocaleDateString() : '-'}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {providers.find(p => p.id === purchase.proveedorId)?.nombre || purchase.proveedorId}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(purchase.total)}</td>
                    <td className="px-6 py-4">
                      {purchase.estado === 'RECIBIDO' ? (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold">
                          RECIBIDO
                        </span>
                      ) : purchase.estado === 'PARCIAL' ? (
                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[10px] font-bold">
                          PARCIAL
                        </span>
                      ) : purchase.estado === 'ESPERANDO_AUTORIZACION' ? (
                        <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded text-[10px] font-bold">
                          ESPERANDO AUTORIZ.
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 px-2 py-1 rounded text-[10px] font-bold">
                          PENDIENTE (APROBADO)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      {purchase.estado === 'ESPERANDO_AUTORIZACION' && ['GERENTE', 'ADMIN', 'SUPERADMIN'].includes(user?.role || '') && (
                        <button 
                          onClick={() => handleAuthorize(purchase.id)}
                          className="text-purple-600 text-xs font-bold hover:underline bg-purple-50 px-2 py-1 rounded"
                        >
                          Autorizar
                        </button>
                      )}
                      {(purchase.estado === 'PENDIENTE' || purchase.estado === 'PARCIAL') && (
                        <button 
                          onClick={() => openReceiveModal(purchase)}
                          className="text-emerald-600 text-xs font-bold hover:underline"
                        >
                          Recibir
                        </button>
                      )}
                      <button className="text-blue-600 text-xs font-bold hover:underline">Ver Detalle</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl mt-10 mb-10 overflow-visible relative">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-20 rounded-t-2xl">
              <h3 className="text-xl font-bold text-slate-900">Registrar Nueva Compra</h3>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                title="Cerrar"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSavePurchase} className="p-6 space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Folio (OC)</label>
                  <input
                    type="text"
                    value="Pendiente Autorización"
                    readOnly
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Elaboración</label>
                  <input
                    type="date"
                    required
                    value={newPurchase.fechaElaboracion}
                    onChange={(e) => setNewPurchase(prev => ({ ...prev, fechaElaboracion: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Gerente que Autoriza</label>
                  <select
                    required
                    value={newPurchase.gerenteAutoriza}
                    onChange={(e) => setNewPurchase(prev => ({ ...prev, gerenteAutoriza: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                  >
                    <option value="" disabled>Seleccione...</option>
                    {gerentes.map(g => (
                      <option key={g.id} value={g.id}>{g.name} ({g.role})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Entrega</label>
                  <input
                    type="date"
                    required
                    value={newPurchase.fechaEntrega}
                    onChange={(e) => setNewPurchase(prev => ({ ...prev, fechaEntrega: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor</label>
                <select
                  required
                  value={newPurchase.proveedorId}
                  onChange={(e) => setNewPurchase(prev => ({ ...prev, proveedorId: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="" disabled>Seleccione un proveedor</option>
                  {providers.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-medium text-slate-700">Productos a Comprar</label>
                  <button 
                    type="button"
                    onClick={handleAddPurchaseItem}
                    className="text-sm text-blue-600 font-bold hover:underline"
                  >
                    + Agregar Producto
                  </button>
                </div>

                <div className="space-y-3">
                  {newPurchase.items.map((item, index) => (
                    <div key={index} className="flex gap-3 items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <div className="flex-1 relative">
                        <input
                          list={`products-list-${index}`}
                          type="text"
                          required
                          placeholder="Escriba para buscar producto..."
                          value={item.nombre || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            handlePurchaseItemChange(index, 'nombre', val);
                            const found = items.find(i => 
                              (i.nombre === val || i.id === val) && 
                              (!newPurchase.proveedorId || i.proveedorId === newPurchase.proveedorId)
                            );
                            if (found) {
                              handlePurchaseItemChange(index, 'itemId', found.id);
                            } else {
                              handlePurchaseItemChange(index, 'itemId', '');
                            }
                          }}
                          className="w-full px-3 py-2 rounded border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20"
                        />
                        <datalist id={`products-list-${index}`}>
                          {items
                            .filter(i => !newPurchase.proveedorId || i.proveedorId === newPurchase.proveedorId)
                            .map(i => (
                            <option key={i.id} value={i.nombre}>
                              Stock: {i.stock} | Costo: {formatCurrency(i.costo)}
                            </option>
                          ))}
                        </datalist>
                      </div>
                      <div className="w-24">
                        <input
                          type="number"
                          required
                          min="1"
                          placeholder="Cant."
                          value={item.cantidad}
                          onChange={(e) => handlePurchaseItemChange(index, 'cantidad', parseInt(e.target.value))}
                          className="w-full px-3 py-2 rounded border border-slate-200 text-sm"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          placeholder="Costo U."
                          value={item.costoUnitario}
                          onChange={(e) => handlePurchaseItemChange(index, 'costoUnitario', parseFloat(e.target.value))}
                          className="w-full px-3 py-2 rounded border border-slate-200 text-sm"
                        />
                      </div>
                      <div className="w-32 px-3 py-2 bg-white rounded border border-slate-200 text-sm font-bold text-slate-700">
                        {formatCurrency(item.subtotal)}
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemovePurchaseItem(index)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {newPurchase.items.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                      No hay productos agregados. Haz clic en "+ Agregar Producto".
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <div className="text-lg font-bold text-slate-900">
                  Total: {formatCurrency(newPurchase.items.reduce((acc, item) => acc + item.subtotal, 0))}
                </div>
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={newPurchase.items.length === 0 || !newPurchase.proveedorId}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                  >
                    Guardar Compra
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {receivingPurchase && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Recibir Productos - {receivingPurchase.id}</h3>
              <button onClick={() => setReceivingPurchase(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSubmitReceive} className="p-6 space-y-4">
              <div className="space-y-3">
                {receivingPurchase.items.map((item: any) => {
                  const pending = item.cantidad - (item.cantidadRecibida || 0);
                  return (
                    <div key={item.itemId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div>
                        <p className="font-bold text-slate-900">{item.nombre}</p>
                        <p className="text-xs text-slate-500">Pedido: {item.cantidad} | Recibido: {item.cantidadRecibida || 0} | Pendiente: {pending}</p>
                      </div>
                      {pending > 0 ? (
                        <div className="flex items-center gap-2">
                          <label className="text-sm text-slate-600">Recibiendo ahora:</label>
                          <input
                            type="number"
                            min="0"
                            max={pending}
                            value={receiveForm[item.itemId] || 0}
                            onChange={(e) => setReceiveForm(prev => ({ ...prev, [item.itemId]: parseInt(e.target.value) || 0 }))}
                            className="w-20 px-3 py-1.5 rounded border border-slate-200 text-sm"
                          />
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Completado</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setReceivingPurchase(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700">Confirmar Recepción</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchasesModule;
