import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Trash2, User, Search, Package, Briefcase, AlertCircle, ChevronDown } from 'lucide-react';
import { Item, SaleItem } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { useAuth } from '../AuthContext';

const SalesModule: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [buyers, setBuyers] = useState<any[]>([]);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selection
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);
  
  const [tipoPago, setTipoPago] = useState('CONTADO');
  const [descuento, setDescuento] = useState(0);
  const [tipoDocumento, setTipoDocumento] = useState<'VENTA' | 'COTIZACION'>('VENTA');
  const [estado, setEstado] = useState<'COMPLETADA' | 'PENDIENTE' | 'CANCELADA'>('COMPLETADA');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/items').then(res => res.json()),
      fetch('/api/clients').then(res => res.json()),
      fetch('/api/leads').then(res => res.json())
    ]).then(([itemsData, clientsData, leadsData]) => {
      setItems(itemsData);
      
      const combinedBuyers = [
        ...clientsData.map((c: any) => ({ ...c, isLead: false, displayName: `${c.nombre} (Cliente)` })),
        ...leadsData.filter((l: any) => l.estado !== 'CONVERTIDO').map((l: any) => ({ ...l, isLead: true, displayName: `${l.nombre} (Prospecto)` }))
      ];
      setBuyers(combinedBuyers);
    });
  }, []);

  const addToCart = (item: Item) => {
    setError(null);
    const existing = cart.find(i => i.itemId === item.id);
    if (existing) {
      if (item.tipo === 'PRODUCTO' && (item.stock || 0) <= existing.cantidad) {
        setError(`Stock insuficiente para ${item.nombre}`);
        return;
      }
      setCart(cart.map(i => i.itemId === item.id ? { 
        ...i, 
        cantidad: i.cantidad + 1,
        subtotal: (i.cantidad + 1) * i.precioUnitario,
        utilidad: (i.cantidad + 1) * (i.precioUnitario - i.costoUnitario)
      } : i));
    } else {
      if (item.tipo === 'PRODUCTO' && (item.stock || 0) < 1) {
        setError(`Stock insuficiente para ${item.nombre}`);
        return;
      }
      setCart([...cart, {
        itemId: item.id,
        nombre: item.nombre,
        tipo: item.tipo,
        cantidad: 1,
        precioUnitario: item.precio_venta,
        costoUnitario: item.costo,
        subtotal: item.precio_venta,
        utilidad: item.precio_venta - item.costo
      }]);
    }
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(i => i.itemId !== itemId));
  };

  const subtotalBruto = cart.reduce((acc, i) => acc + i.subtotal, 0);
  const total = Math.max(0, subtotalBruto - descuento);
  const totalUtilidad = cart.reduce((acc, i) => acc + i.utilidad, 0) - descuento;

  const handleFinalize = async () => {
    if (!selectedBuyerId) {
      setError("Por favor seleccione un cliente o prospecto");
      return;
    }
    if (cart.length === 0) {
      setError("El carrito está vacío");
      return;
    }

    const selectedBuyer = buyers.find(b => b.id === selectedBuyerId);

    try {
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteId: selectedBuyerId,
          clienteNombre: selectedBuyer?.nombre || 'Desconocido',
          isLead: selectedBuyer?.isLead,
          items: cart,
          total,
          totalUtilidad,
          vendedorId: user?.id,
          tipoPago,
          descuento,
          tipoDocumento,
          estado
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al procesar la venta");
      }

      setSuccess(true);
      setCart([]);
      setSelectedBuyerId(null);
      setDescuento(0);
      setTipoPago('CONTADO');
      setTipoDocumento('VENTA');
      setEstado('COMPLETADA');
      setTimeout(() => setSuccess(false), 3000);
      
      // Refresh items to update stock
      const itemsRes = await fetch('/api/items');
      const itemsData = await itemsRes.json();
      setItems(itemsData);

    } catch (err: any) {
      setError(err.message);
    }
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.categoria.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;

    if (user?.role === 'VENDEDOR' && user.tipoVenta) {
      if (user.tipoVenta === 'PRODUCTOS' && i.tipo !== 'PRODUCTO') return false;
      if (user.tipoVenta === 'SERVICIOS' && i.tipo !== 'SERVICIO') return false;
    }

    return true;
  });

  return (
    <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Nueva Venta</h1>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar productos o servicios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map(item => (
            <button
              key={item.id}
              onClick={() => addToCart(item)}
              className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-blue-500 hover:shadow-md transition-all text-left group"
            >
              <div className={cn(
                "p-3 rounded-lg",
                item.tipo === 'PRODUCTO' ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
              )}>
                {item.tipo === 'PRODUCTO' ? <Package size={20} /> : <Briefcase size={20} />}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.nombre}</h3>
                <p className="text-xs text-slate-500">{item.categoria}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-lg">{formatCurrency(item.precio_venta)}</span>
                  {item.tipo === 'PRODUCTO' && (
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded",
                      (item.stock || 0) > 0 ? "bg-slate-100 text-slate-600" : "bg-red-100 text-red-600"
                    )}>
                      Stock: {item.stock}
                    </span>
                  )}
                </div>
              </div>
              <Plus size={20} className="text-slate-300 group-hover:text-blue-500" />
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 flex flex-col h-[calc(100vh-8rem)] sticky top-8">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-900 mb-4">
            <ShoppingCart size={20} className="text-blue-600" />
            <h2 className="text-lg font-bold">Carrito de Venta</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cliente / Prospecto</label>
              <div className="relative">
                <select 
                  value={selectedBuyerId || ''}
                  onChange={(e) => setSelectedBuyerId(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm appearance-none"
                >
                  <option value="" disabled>Seleccione comprador...</option>
                  {buyers.map(b => (
                    <option key={b.id} value={b.id}>{b.displayName}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo Doc.</label>
                <select 
                  value={tipoDocumento}
                  onChange={(e) => setTipoDocumento(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                >
                  <option value="VENTA">Venta</option>
                  <option value="COTIZACION">Cotización</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estado</label>
                <select 
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                >
                  <option value="COMPLETADA">Completada</option>
                  <option value="PENDIENTE">Pendiente</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <ShoppingCart size={48} className="mx-auto mb-4 opacity-20" />
              <p>El carrito está vacío</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.itemId} className="flex items-center gap-3 group">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">{item.nombre}</p>
                  <p className="text-xs text-slate-500">
                    {item.cantidad} x {formatCurrency(item.precioUnitario)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(item.subtotal)}</p>
                  <button 
                    onClick={() => removeFromCart(item.itemId)}
                    className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-xs font-medium">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium">
              <AlertCircle size={14} />
              Venta procesada exitosamente
            </div>
          )}

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo Pago</label>
                <select 
                  value={tipoPago}
                  onChange={(e) => setTipoPago(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                >
                  <option value="CONTADO">Contado</option>
                  <option value="CREDITO">Crédito</option>
                  <option value="TARJETA">Tarjeta</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descuento ($)</label>
                <input 
                  type="number"
                  min="0"
                  value={descuento}
                  onChange={(e) => setDescuento(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-between text-slate-500 text-sm">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotalBruto)}</span>
            </div>
            {descuento > 0 && (
              <div className="flex justify-between text-red-500 text-sm font-medium">
                <span>Descuento</span>
                <span>-{formatCurrency(descuento)}</span>
              </div>
            )}
            {user?.role === 'ADMIN' && (
              <div className="flex justify-between text-emerald-600 text-xs font-bold">
                <span>Utilidad Estimada</span>
                <span>{formatCurrency(totalUtilidad)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-900 text-xl font-black pt-2 border-t border-slate-200">
              <span>TOTAL</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button 
            onClick={handleFinalize}
            disabled={cart.length === 0}
            className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all"
          >
            {tipoDocumento === 'COTIZACION' ? 'Guardar Cotización' : 'Finalizar Venta'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SalesModule;
