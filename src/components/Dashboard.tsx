import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  DollarSign, 
  Percent, 
  Box, 
  Briefcase, 
  Target, 
  RefreshCw,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../AuthContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [isLoading, setIsLoading] = useState(true);

  const [tasks, setTasks] = useState<any[]>([]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const url = user?.role === 'VENDEDOR' 
        ? `/api/dashboard/metrics?start_date=${dateRange.start}&end_date=${dateRange.end}&vendedorId=${user.id}`
        : `/api/dashboard/metrics?start_date=${dateRange.start}&end_date=${dateRange.end}`;
      
      const [metricsRes, tasksRes] = await Promise.all([
        fetch(url),
        user?.role === 'VENDEDOR' ? fetch(`/api/tasks?vendedorId=${user.id}`) : Promise.resolve(null)
      ]);
      
      const metricsData = await metricsRes.json();
      setMetrics(metricsData);

      if (tasksRes) {
        const tasksData = await tasksRes.json();
        setTasks(tasksData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: status })
      });
      fetchData();
    } catch(e) {}
  };

  if (!metrics) return <div className="p-8">Cargando...</div>;

  // Calculate actual product vs service utility from salesByDay
  const totalProdUtility = metrics.salesByDay?.reduce((acc: number, day: any) => acc + (day.utility * (day.prod / (day.total || 1))), 0) || 0;
  const totalServUtility = metrics.salesByDay?.reduce((acc: number, day: any) => acc + (day.utility * (day.serv / (day.total || 1))), 0) || 0;
  const totalProdSales = metrics.salesByDay?.reduce((acc: number, day: any) => acc + day.prod, 0) || 0;
  const totalServSales = metrics.salesByDay?.reduce((acc: number, day: any) => acc + day.serv, 0) || 0;

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === 'VENDEDOR' 
              ? 'Mi Rendimiento' 
              : user?.role === 'SUPERVISOR' 
                ? 'Dashboard Comercial' 
                : 'Dashboard Ejecutivo'}
          </h1>
          <p className="text-slate-500">
            {user?.role === 'VENDEDOR' 
              ? 'Tus ventas y comisiones' 
              : user?.role === 'SUPERVISOR'
                ? 'Rendimiento general de ventas y métricas de equipo'
                : 'Resumen operativo en tiempo real'}
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm border border-slate-200">
          <Calendar size={18} className="text-slate-400 ml-2" />
          <input 
            type="date" 
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="text-sm border-none focus:ring-0 cursor-pointer"
          />
          <span className="text-slate-300">|</span>
          <input 
            type="date" 
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="text-sm border-none focus:ring-0 cursor-pointer"
          />
          <button 
            onClick={fetchData}
            className="p-2 hover:bg-slate-100 rounded-md transition-colors"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin text-blue-500" : "text-slate-500"} />
          </button>
        </div>
      </div>

      {user?.role === 'VENDEDOR' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="text-blue-500" />
              Mi Agenda de Seguimientos (Hoy)
            </h3>
          </div>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No tienes seguimientos programados.
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.filter(t => t.estado === 'POR_EJECUTAR').map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded inline-block mb-1">
                      {task.tipoAccion.replace(/_/g, ' ')}
                    </span>
                    <p className="text-sm font-semibold text-slate-900">{new Date(task.fechaProgramada).toLocaleString()}</p>
                    <p className="text-xs text-slate-500 mt-1">{task.notas}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => updateTaskStatus(task.id, 'COMPLETADA')} className="p-2 text-emerald-600 bg-emerald-50 rounded hover:bg-emerald-100" title="Completada">
                      <CheckCircle size={18} />
                    </button>
                    <button onClick={() => updateTaskStatus(task.id, 'COMPLETADA_TARDE')} className="p-2 text-amber-600 bg-amber-50 rounded hover:bg-amber-100" title="Completada Tarde">
                      <Clock size={18} />
                    </button>
                    <button onClick={() => updateTaskStatus(task.id, 'SIN_EJECUTAR')} className="p-2 text-rose-600 bg-rose-50 rounded hover:bg-rose-100" title="Sin Ejecutar">
                      <XCircle size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Ventas por Tipo</p>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Productos</span>
              <span className="font-bold">{formatCurrency(totalProdSales)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Servicios</span>
              <span className="font-bold">{formatCurrency(totalServSales)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <span className="text-sm font-bold text-slate-900">Total</span>
              <span className="font-bold text-blue-600">{formatCurrency(metrics.totalSales)}</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Utilidad Separada</p>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Productos</span>
              <span className="font-bold text-emerald-600">{formatCurrency(totalProdUtility)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Servicios</span>
              <span className="font-bold text-emerald-600">{formatCurrency(totalServUtility)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <span className="text-sm font-bold text-slate-900">Total</span>
              <span className="font-bold text-emerald-600">{formatCurrency(metrics.totalUtility)}</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Eficiencia y Compras</p>
          <div className="space-y-3">
            {user?.role !== 'VENDEDOR' && user?.role !== 'SUPERVISOR' && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Compras Totales</span>
                <span className="font-bold text-orange-600">{formatCurrency(metrics.totalPurchases)}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Ticket Promedio</span>
              <span className="font-bold text-blue-600">{formatCurrency(metrics.totalSales / (metrics.salesByDay?.length || 1))}</span>
            </div>
            {user?.role !== 'VENDEDOR' && user?.role !== 'SUPERVISOR' && (
              <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                <span className="text-sm font-bold text-slate-900">Stock Total</span>
                <span className="font-bold text-slate-700">{metrics.totalStock} uds</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 text-slate-900">Rendimiento de Ventas por Día</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.salesByDay || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `${value}`} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                  labelFormatter={(label) => `Fecha: ${label}`}
                />
                <Legend />
                <Bar dataKey="prod" name="Productos" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="serv" name="Servicios" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 text-slate-900">Utilidad y Ventas Totales</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.salesByDay || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `${value}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                  labelFormatter={(label) => `Fecha: ${label}`}
                />
                <Legend />
                <Line type="monotone" dataKey="total" name="Ventas Totales" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="utility" name="Utilidad Neta" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
