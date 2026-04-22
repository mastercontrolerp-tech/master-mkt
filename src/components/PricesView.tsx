import React, { useState, useEffect } from 'react';
import { DollarSign, Save, Percent, TrendingUp, Package, Briefcase } from 'lucide-react';
import { Item } from '../types';
import { formatCurrency, calculatePrice, calculateMargin } from '../lib/utils';

const PricesView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [isSaving, setIsSaving] = useState<string | null>(null);

  const fetchItems = async () => {
    const response = await fetch('/api/items');
    const data = await response.json();
    setItems(data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleUpdate = async (item: Item, field: 'costo' | 'margen' | 'precio_venta', value: number) => {
    const updatedItem = { ...item };
    
    if (field === 'costo') {
      updatedItem.costo = value;
      updatedItem.precio_venta = calculatePrice(value, updatedItem.margen);
    } else if (field === 'margen') {
      updatedItem.margen = value;
      updatedItem.precio_venta = calculatePrice(updatedItem.costo, value);
    } else if (field === 'precio_venta') {
      updatedItem.precio_venta = value;
      updatedItem.margen = calculateMargin(updatedItem.costo, value);
    }

    setItems(items.map(i => i.id === item.id ? updatedItem : i));
    
    setIsSaving(item.id);
    await fetch(`/api/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedItem)
    });
    setIsSaving(null);
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Precios y Márgenes</h1>
        <p className="text-slate-500">Control estratégico de rentabilidad por ítem</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Ítem</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Costo</th>
                <th className="px-6 py-4">Margen (%)</th>
                <th className="px-6 py-4">Precio Venta</th>
                <th className="px-6 py-4">Utilidad Unit.</th>
                <th className="px-6 py-4 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-900">{item.nombre}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      item.tipo === 'PRODUCTO' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {item.tipo}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-xs">$</span>
                      <input 
                        type="number"
                        value={item.costo}
                        onChange={(e) => handleUpdate(item, 'costo', parseFloat(e.target.value))}
                        className="w-24 px-2 py-1 rounded border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <input 
                        type="number"
                        value={item.margen}
                        onChange={(e) => handleUpdate(item, 'margen', parseFloat(e.target.value))}
                        className="w-20 px-2 py-1 rounded border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20"
                      />
                      <span className="text-slate-400 text-xs">%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-xs">$</span>
                      <input 
                        type="number"
                        value={item.precio_venta}
                        onChange={(e) => handleUpdate(item, 'precio_venta', parseFloat(e.target.value))}
                        className="w-24 px-2 py-1 rounded border border-slate-200 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-emerald-600 font-bold">
                      {formatCurrency(item.precio_venta - item.costo)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {isSaving === item.id ? (
                      <span className="text-[10px] text-blue-500 font-bold animate-pulse">GUARDANDO...</span>
                    ) : (
                      <span className="text-[10px] text-slate-300 font-bold">SINCRONIZADO</span>
                    )}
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

export default PricesView;
