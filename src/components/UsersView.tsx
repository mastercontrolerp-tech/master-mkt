import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Shield, Mail, Search, MoreVertical, Building2, Briefcase, Filter, X, Edit, Trash2 } from 'lucide-react';
import { User, Department } from '../types';

const UsersView: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'PERSONAL' | 'DEPARTAMENTOS'>('PERSONAL');
  
  // Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  
  const [currentUser, setCurrentUser] = useState<Partial<User>>({});
  const [currentDept, setCurrentDept] = useState<Partial<Department>>({});

  const fetchData = async () => {
    try {
      const [uRes, dRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/departments')
      ]);
      setUsers(await uRes.json());
      setDepartments(await dRes.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // -- USER ACTIONS --
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = currentUser.id ? 'PUT' : 'POST';
    const url = currentUser.id ? `/api/users/${currentUser.id}` : '/api/users';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentUser)
    });
    fetchData();
    setIsUserModalOpen(false);
    setCurrentUser({});
  };

  const handleDeleteUser = async (id: string) => {
    if(confirm('¿Estás seguro de suspender/eliminar a este usuario?')) {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const filteredUsers = users.filter(u => 
    u.role !== 'SUPERADMIN' && (
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // -- DEPT ACTIONS --
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = currentDept.id ? 'PUT' : 'POST';
    const url = currentDept.id ? `/api/departments/${currentDept.id}` : '/api/departments';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentDept)
    });
    fetchData();
    setIsDeptModalOpen(false);
    setCurrentDept({});
  };

  const handleDeleteDept = async (id: string) => {
    if(confirm('¿Seguro de eliminar este departamento?')) {
      await fetch(`/api/departments/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };


  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Personal y Sistemas</h1>
          <p className="text-slate-500">Administración de usuarios, roles y departamentos</p>
        </div>
        
        <div className="flex gap-2">
          {activeTab === 'DEPARTAMENTOS' ? (
             <button 
                onClick={() => { setCurrentDept({}); setIsDeptModalOpen(true); }}
                className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors">
               <Building2 size={18} />
               Nuevo Departamento
             </button>
          ) : (
             <button 
                onClick={() => { setCurrentUser({ estado: 'ACTIVO', role: 'VENDEDOR' }); setIsUserModalOpen(true); }}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
               <UserPlus size={18} />
               Nuevo Usuario
             </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        
        {/* TABS */}
        <div className="border-b border-slate-100 bg-slate-50 flex gap-4 px-4 pt-4">
          <button 
            onClick={() => setActiveTab('PERSONAL')}
            className={`px-4 py-2 font-bold text-sm border-b-2 transition-colors ${activeTab === 'PERSONAL' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <div className="flex items-center gap-2"><Users size={16}/> Empleados y Usuarios</div>
          </button>
          <button 
            onClick={() => setActiveTab('DEPARTAMENTOS')}
            className={`px-4 py-2 font-bold text-sm border-b-2 transition-colors ${activeTab === 'DEPARTAMENTOS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <div className="flex items-center gap-2"><Building2 size={16}/> Departamentos y Áreas</div>
          </button>
        </div>

        {activeTab === 'PERSONAL' && (
          <>
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  placeholder="Buscar usuario o email..."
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
                    <th className="px-6 py-4">Empleado</th>
                    <th className="px-6 py-4">Contacto</th>
                    <th className="px-6 py-4">Departamento</th>
                    <th className="px-6 py-4">Rol Sistémico</th>
                    <th className="px-6 py-4">Estado</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-slate-400" />
                          {user.email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className="text-sm text-slate-700 font-medium">
                           {departments.find(d => d.id === user.departamentoId)?.nombre || 'Sin asignar'}
                         </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 w-fit ${
                          user.role === 'ADMIN' || user.role === 'SUPERADMIN' ? 'bg-red-50 text-red-700' : 
                          user.role === 'SUPERVISOR' || user.role === 'GERENTE' ? 'bg-blue-50 text-blue-700' : 
                          'bg-slate-100 text-slate-700'
                        }`}>
                          <Shield size={10} /> {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                          user.estado === 'ACTIVO' ? 'bg-emerald-50 text-emerald-700' : 
                          'bg-rose-50 text-rose-700'
                        }`}>
                          {user.estado || 'ACTIVO'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                           <button onClick={() => { setCurrentUser(user); setIsUserModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Editar">
                             <Edit size={16} />
                           </button>
                           <button onClick={() => handleDeleteUser(user.id!)} className="p-2 text-slate-400 hover:text-red-600 transition-colors" title="Suspender">
                             <Trash2 size={16} />
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'DEPARTAMENTOS' && (
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                    <th className="px-6 py-4">Departamento / Área</th>
                    <th className="px-6 py-4">Grupo Base</th>
                    <th className="px-6 py-4">Descripción</th>
                    <th className="px-6 py-4">Personal Asignado</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                            <Briefcase size={16} />
                          </div>
                          <span className="font-bold text-slate-900">{dept.nombre}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded">
                          {dept.area}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                         {dept.description || 'Sin descripción'}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">
                         {users.filter(u => u.departamentoId === dept.id).length} Empleados
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                           <button onClick={() => { setCurrentDept(dept); setIsDeptModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Editar">
                             <Edit size={16} />
                           </button>
                           <button onClick={() => handleDeleteDept(dept.id!)} className="p-2 text-slate-400 hover:text-red-600 transition-colors" title="Eliminar">
                             <Trash2 size={16} />
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        )}

      </div>

      {/* USER MODAL */}
      {isUserModalOpen && (
         <div className="fixed inset-0 bg-slate-900/50 flex justify-center items-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden mt-10 mb-10">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-lg text-slate-800">{currentUser.id ? 'Editar Empleado/Usuario' : 'Alta de Nuevo Empleado'}</h3>
                  <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
               </div>
               <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre Completo</label>
                     <input type="text" required value={currentUser.name || ''} onChange={e => setCurrentUser({...currentUser, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Correo (Acceso)</label>
                     <input type="email" required value={currentUser.email || ''} onChange={e => setCurrentUser({...currentUser, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contraseña {currentUser.id && '(Solo para cambiar)'}</label>
                     <input type="password" required={!currentUser.id} onChange={e => setCurrentUser({...currentUser, password: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" placeholder="••••••••" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rol de Sistema</label>
                     <select value={currentUser.role || 'VENDEDOR'} onChange={e => setCurrentUser({...currentUser, role: e.target.value as any})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20">
                        <option value="ADMIN">Administrador</option>
                        <option value="GERENTE">Gerente</option>
                        <option value="SUPERVISOR">Supervisor</option>
                        <option value="COMPRADOR">Comprador</option>
                        <option value="VENDEDOR">Vendedor</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Departamento Físico</label>
                     <select value={currentUser.departamentoId || ''} onChange={e => setCurrentUser({...currentUser, departamentoId: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20">
                        <option value="">-- Sin Asignar --</option>
                        {departments.map(d => (
                          <option key={d.id} value={d.id}>{d.nombre}</option>
                        ))}
                     </select>
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estado en plantilla</label>
                     <select value={currentUser.estado || 'ACTIVO'} onChange={e => setCurrentUser({...currentUser, estado: e.target.value as any})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20">
                        <option value="ACTIVO">Activo</option>
                        <option value="SUSPENDIDO">Suspendido</option>
                        <option value="INACTIVO">Baja / Inactivo</option>
                     </select>
                   </div>
                 </div>
                 <div className="pt-4 flex justify-end gap-2 border-t mt-6">
                    <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 font-bold text-slate-600 bg-slate-100 rounded-lg">Cancelar</button>
                    <button type="submit" className="px-4 py-2 font-bold text-white bg-blue-600 rounded-lg">{currentUser.id ? 'Actualizar' : 'Crear Usuario'}</button>
                 </div>
               </form>
            </div>
         </div>
      )}

      {/* DEPT MODAL */}
      {isDeptModalOpen && (
         <div className="fixed inset-0 bg-slate-900/50 flex justify-center items-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden mt-10 mb-10">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-lg text-slate-800">{currentDept.id ? 'Editar Departamento' : 'Crear Nuevo Departamento'}</h3>
                  <button onClick={() => setIsDeptModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
               </div>
               <form onSubmit={handleSaveDept} className="p-6 space-y-4">
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre del Depto / Área</label>
                     <input type="text" required value={currentDept.nombre || ''} onChange={e => setCurrentDept({...currentDept, nombre: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rama Base Geográfica (Ej. Comercial, Operaciones)</label>
                     <input type="text" required value={currentDept.area || ''} onChange={e => setCurrentDept({...currentDept, area: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descripción de Funciones</label>
                     <textarea rows={3} value={currentDept.description || ''} onChange={e => setCurrentDept({...currentDept, description: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500/20" />
                   </div>
                 <div className="pt-4 flex justify-end gap-2 border-t mt-6">
                    <button type="button" onClick={() => setIsDeptModalOpen(false)} className="px-4 py-2 font-bold text-slate-600 bg-slate-100 rounded-lg">Cancelar</button>
                    <button type="submit" className="px-4 py-2 font-bold text-white bg-slate-900 rounded-lg">{currentDept.id ? 'Actualizar' : 'Crear Departamento'}</button>
                 </div>
               </form>
            </div>
         </div>
      )}

    </div>
  );
};

export default UsersView;

