import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Briefcase } from 'lucide-react';
import { Item, ItemType } from '../types';
import { formatCurrency, calculatePrice, calculateMargin, cn } from '../lib/utils';

interface ItemsListProps {
  type: ItemType;
}

const ItemsList: React.FC<ItemsListProps> = ({ type }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<Item> | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const fetchData = async () => {
    const [itemsRes, catRes, provRes] = await Promise.all([
      fetch('/api/items'),
      fetch('/api/categories'),
      fetch('/api/providers')
    ]);
    
    const itemsData = await itemsRes.json();
    const catData = await catRes.json();
    const provData = await provRes.json();
    
    setItems(itemsData.filter((i: Item) => i.tipo === type));
    setCategories(catData);
    setProviders(provData);
  };

  useEffect(() => {
    fetchData();
  }, [type]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingItem?.id ? 'PUT' : 'POST';
    const url = editingItem?.id ? `/api/items/${editingItem.id}` : '/api/items';
    
    const itemToSave = {
      ...editingItem,
      tipo: type,
      categoria: isAddingCategory ? newCategory : editingItem?.categoria
    };

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemToSave)
    });

    setIsModalOpen(false);
    setEditingItem(null);
    setNewCategory('');
    setIsAddingCategory(false);
    fetchData();
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || i.categoria.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory ? i.categoria === filterCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {type === 'PRODUCTO' ? 'Gestión de Productos' : 'Gestión de Servicios'}
          </h1>
          <p className="text-slate-500">
            {type === 'PRODUCTO' ? 'Administra el inventario físico' : 'Administra el catálogo de servicios'}
          </p>
        </div>
        
        <button 
          onClick={() => {
            setEditingItem({ tipo: type, costo: 0, margen: 0, stock: 0, stock_minimo: 0 });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} />
          Nuevo {type === 'PRODUCTO' ? 'Producto' : 'Servicio'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar por nombre o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          >
            <option value="">Todas las categorías</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">Categoría</th>
                <th className="px-6 py-4">Costo</th>
                <th className="px-6 py-4">Margen</th>
                <th className="px-6 py-4">Precio Venta</th>
                {type === 'PRODUCTO' && <th className="px-6 py-4">Stock</th>}
                {type === 'SERVICIO' && <th className="px-6 py-4">Duración</th>}
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${type === 'PRODUCTO' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {type === 'PRODUCTO' ? <Package size={16} /> : <Briefcase size={16} />}
                      </div>
                      <span className="font-medium text-slate-900">{item.nombre}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{item.categoria}</td>
                  <td className="px-6 py-4 text-slate-600">{formatCurrency(item.costo)}</td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold">
                      {item.margen}%
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(item.precio_venta)}</td>
                  {type === 'PRODUCTO' && (
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold",
                        (item.stock || 0) <= (item.stock_minimo || 0) ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-700"
                      )}>
                        {item.stock} / min {item.stock_minimo}
                      </span>
                    </td>
                  )}
                  {type === 'SERVICIO' && <td className="px-6 py-4 text-slate-600">{item.duracion || '-'}</td>}
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => {
                        setEditingItem(item);
                        setIsModalOpen(true);
                      }}
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">
                {editingItem?.id ? 'Editar' : 'Nuevo'} {type === 'PRODUCTO' ? 'Producto' : 'Servicio'}
              </h3>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                  <input 
                    required
                    type="text"
                    value={editingItem?.nombre || ''}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, nombre: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="col-span-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-slate-700">Descripción</label>
                    <button 
                      type="button"
                      onClick={async () => {
                        if (!editingItem?.nombre) {
                          alert('Ingresa un nombre primero para generar sugerencias.');
                          return;
                        }
                        // Mock AI suggestion
                        setEditingItem(prev => ({ 
                          ...prev, 
                          descripcion: `Generado por IA: Excelente ${type.toLowerCase()} diseñado para maximizar la eficiencia en ${editingItem.nombre}.` 
                        }));
                      }}
                      className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
                    >
                      ✨ Sugerencia de IA
                    </button>
                  </div>
                  <textarea 
                    value={editingItem?.descripcion || ''}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, descripcion: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 resize-none h-20"
                    placeholder="Descripción detallada..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                  {isAddingCategory ? (
                    <div className="flex gap-2">
                      <input 
                        required
                        type="text"
                        placeholder="Nueva categoría..."
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                      <button 
                        type="button" 
                        onClick={() => setIsAddingCategory(false)}
                        className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <select
                      required
                      value={editingItem?.categoria || ''}
                      onChange={(e) => {
                        if (e.target.value === 'NEW') {
                          setIsAddingCategory(true);
                        } else {
                          setEditingItem(prev => ({ ...prev, categoria: e.target.value }));
                        }
                      }}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="" disabled>Seleccione una categoría</option>
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="NEW" className="font-bold text-blue-600">+ Añadir nueva categoría</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {type === 'PRODUCTO' ? 'Costo Compra' : 'Costo Base'}
                  </label>
                  <input 
                    required
                    type="number"
                    value={editingItem?.costo || 0}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, costo: parseFloat(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Margen (%) (Opcional)</label>
                  <input 
                    type="number"
                    value={editingItem?.margen || 0}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, margen: parseFloat(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Precio Venta</label>
                  <input 
                    required
                    type="number"
                    value={editingItem?.precio_venta || 0}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, precio_venta: parseFloat(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {type === 'PRODUCTO' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor</label>
                      <select
                        value={editingItem?.proveedorId || ''}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, proveedorId: e.target.value }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">Sin proveedor asignado</option>
                        {providers.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Días de Surtido</label>
                      <input 
                        type="number"
                        placeholder="Días que tarda en llegar"
                        value={editingItem?.dias_surtido || ''}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, dias_surtido: parseInt(e.target.value) }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Pago</label>
                      <select
                        value={editingItem?.tipo_pago || 'CONTADO'}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, tipo_pago: e.target.value as 'CREDITO' | 'CONTADO' }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="CONTADO">De Contado</option>
                        <option value="CREDITO">A Crédito</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Stock Inicial</label>
                      <input 
                        type="number"
                        value={editingItem?.stock || 0}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, stock: parseInt(e.target.value) }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Stock Mínimo</label>
                      <input 
                        type="number"
                        value={editingItem?.stock_minimo || 0}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, stock_minimo: parseInt(e.target.value) }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="col-span-2 mt-4">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-slate-700">Servicios Relacionados (Venta Cruzada)</label>
                        <button 
                          type="button"
                          onClick={() => {
                            const current = editingItem?.linkedItems || [];
                            setEditingItem(prev => ({ ...prev, linkedItems: [...current, { itemId: '', cantidad: 1 }] }));
                          }}
                          className="text-sm text-blue-600 font-bold hover:underline"
                        >
                          + Agregar Servicio
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(editingItem?.linkedItems || []).map((reqItem, index) => (
                          <div key={index} className="flex gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <select
                              value={reqItem.itemId}
                              onChange={(e) => {
                                const newReq = [...(editingItem?.linkedItems || [])];
                                newReq[index].itemId = e.target.value;
                                setEditingItem(prev => ({ ...prev, linkedItems: newReq }));
                              }}
                              className="flex-1 px-3 py-1.5 rounded border border-slate-200 text-sm"
                            >
                              <option value="" disabled>Seleccionar servicio...</option>
                              {items.filter(i => i.tipo === 'SERVICIO').map(i => (
                                <option key={i.id} value={i.id}>{i.nombre}</option>
                              ))}
                            </select>
                            <button 
                              type="button"
                              onClick={() => {
                                const newReq = [...(editingItem?.linkedItems || [])];
                                newReq.splice(index, 1);
                                setEditingItem(prev => ({ ...prev, linkedItems: newReq }));
                              }}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                        {(editingItem?.linkedItems || []).length === 0 && (
                          <div className="text-center py-4 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                            No hay servicios relacionados.
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {type === 'SERVICIO' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Servicio</label>
                      <input 
                        type="text"
                        placeholder="Ej. Mantenimiento, Consultoría..."
                        value={editingItem?.tipo_servicio || ''}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, tipo_servicio: e.target.value }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Duración</label>
                      <input 
                        type="text"
                        placeholder="Ej. 2h, 1 día"
                        value={editingItem?.duracion || ''}
                        onChange={(e) => setEditingItem(prev => ({ ...prev, duracion: e.target.value }))}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="col-span-2 mt-4">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-slate-700">Productos Requeridos para el Servicio</label>
                        <button 
                          type="button"
                          onClick={() => {
                            const current = editingItem?.productos_requeridos || [];
                            setEditingItem(prev => ({ ...prev, productos_requeridos: [...current, { itemId: '', cantidad: 1 }] }));
                          }}
                          className="text-sm text-blue-600 font-bold hover:underline"
                        >
                          + Agregar Producto
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(editingItem?.productos_requeridos || []).map((reqItem, index) => (
                          <div key={index} className="flex gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <select
                              value={reqItem.itemId}
                              onChange={(e) => {
                                const newReq = [...(editingItem?.productos_requeridos || [])];
                                newReq[index].itemId = e.target.value;
                                setEditingItem(prev => ({ ...prev, productos_requeridos: newReq }));
                              }}
                              className="flex-1 px-3 py-1.5 rounded border border-slate-200 text-sm"
                            >
                              <option value="" disabled>Seleccionar producto...</option>
                              {items.filter(i => i.tipo === 'PRODUCTO').map(i => (
                                <option key={i.id} value={i.id}>{i.nombre}</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="1"
                              placeholder="Cant."
                              value={reqItem.cantidad}
                              onChange={(e) => {
                                const newReq = [...(editingItem?.productos_requeridos || [])];
                                newReq[index].cantidad = parseInt(e.target.value) || 1;
                                setEditingItem(prev => ({ ...prev, productos_requeridos: newReq }));
                              }}
                              className="w-20 px-3 py-1.5 rounded border border-slate-200 text-sm"
                            />
                            <button 
                              type="button"
                              onClick={() => {
                                const newReq = [...(editingItem?.productos_requeridos || [])];
                                newReq.splice(index, 1);
                                setEditingItem(prev => ({ ...prev, productos_requeridos: newReq }));
                              }}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                        {(editingItem?.productos_requeridos || []).length === 0 && (
                          <div className="text-center py-4 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                            Este servicio no requiere productos adicionales.
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex gap-3 mt-8">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemsList;
