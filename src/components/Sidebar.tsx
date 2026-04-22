import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  Package, 
  Briefcase, 
  DollarSign, 
  Box, 
  ShoppingCart, 
  TrendingUp, 
  Truck, 
  UserCircle, 
  Target, 
  Megaphone, 
  CreditCard, 
  History,
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { cn } from '../lib/utils';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: ShieldAlert, label: 'Panel Superadmin', path: '/superadmin', roles: ['SUPERADMIN'] },
    { icon: LayoutDashboard, label: 'Dashboard y Agenda', path: '/', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'] },
    { icon: Users, label: 'Personal y Sistemas', path: '/usuarios', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE'] },
    { icon: Briefcase, label: 'Gestión Comercial', path: '/gestion-comercial', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR'] },
    { icon: Target, label: 'Prospectos / Leads', path: '/prospectos', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'] },
    { icon: Target, label: 'Leads CRM', path: '/leads', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'] },
    { icon: Megaphone, label: 'Marketing IA', path: '/marketing', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE'] },
    { icon: Target, label: 'Generador IA', path: '/generador', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE'] },
    { icon: Package, label: 'Productos', path: '/productos', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'COMPRADOR'] },
    { icon: Briefcase, label: 'Servicios', path: '/servicios', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR'] },
    { icon: Box, label: 'Inventario', path: '/inventario', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'COMPRADOR'] },
    { icon: ShoppingCart, label: 'Compras', path: '/compras', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'COMPRADOR'] },
    { icon: TrendingUp, label: 'Ventas', path: '/ventas', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'] },
    { icon: Truck, label: 'Proveedores', path: '/proveedores', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'COMPRADOR'] },
    { icon: UserCircle, label: 'Clientes', path: '/clientes', roles: ['SUPERADMIN', 'ADMIN', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'] },
    { icon: CreditCard, label: 'Membresía', path: '/membresia', roles: ['SUPERADMIN'] },
    { icon: History, label: 'Logs del Sistema', path: '/logs', roles: ['SUPERADMIN', 'ADMIN'] },
    { icon: Settings, label: 'Configuración', path: '/configuracion', roles: ['SUPERADMIN', 'ADMIN'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <div 
      className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url(/side.jpg)' }}
    >
      <div className="p-6 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <h1 className="text-xl font-bold tracking-tight text-blue-400">MASTER MARKETING</h1>
        <p className="text-xs text-slate-400 mt-1">SaaS ERP Suite</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4 bg-slate-900/60 backdrop-blur-sm">
        {filteredMenu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors hover:bg-slate-800",
              isActive ? "bg-blue-600 text-white" : "text-slate-400"
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="flex items-center gap-3 px-2 py-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
            {user?.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
