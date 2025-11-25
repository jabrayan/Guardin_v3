

import React, { useState } from 'react';
import { MOCK_USERS, MOCK_USER_LOGS } from '../constants';
import { User, UserRole, UserLog } from '../types';
import { Users as UsersIcon, Plus, Trash2, Shield, Search, UserCheck, UserX, List, Activity, LayoutDashboard, Zap, Server, Database, Lock } from 'lucide-react';

const Users: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs'>('users');
  
  // Users State
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // New User Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.VIEWER);
  const [newPermissions, setNewPermissions] = useState<string[]>(['dashboard']);

  // Permission Options
  const PERMISSION_OPTIONS = [
    { id: 'dashboard', label: 'Painel NOC', icon: <LayoutDashboard size={14}/> },
    { id: 'war-room', label: 'Sala de Guerra', icon: <Zap size={14}/> },
    { id: 'hosts', label: 'Hosts & Agentes', icon: <Server size={14}/> },
    { id: 'flows', label: 'Análise de Fluxo', icon: <Activity size={14}/> },
    { id: 'elastic', label: 'Dashboards ISP', icon: <Database size={14}/> },
    { id: 'admin', label: 'Administração Total', icon: <Shield size={14}/> },
  ];

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `u${Date.now()}`,
      name: newName,
      email: newEmail,
      role: newRole,
      lastLogin: 'Nunca',
      status: 'active',
      permissions: newPermissions.length > 0 ? newPermissions : ['dashboard']
    };
    setUsers([...users, newUser]);
    setShowAddModal(false);
    // Reset Form
    setNewName('');
    setNewEmail('');
    setNewRole(UserRole.VIEWER);
    setNewPermissions(['dashboard']);
  };

  const togglePermission = (permId: string) => {
    setNewPermissions(prev => 
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Tem certeza que deseja remover este usuário?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return <span className="bg-red-900/40 text-red-300 border border-red-700/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Admin</span>;
      case UserRole.NOC_L1:
        return <span className="bg-blue-900/40 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">NOC N1</span>;
      case UserRole.NOC_L2:
        return <span className="bg-purple-900/40 text-purple-300 border border-purple-700/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">NOC N2</span>;
      default:
        return <span className="bg-slate-700/40 text-slate-300 border border-slate-600/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Somente Leitura</span>;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white flex items-center gap-2">
             <UsersIcon className="text-cyan-500" /> Gerenciamento de Acesso
           </h1>
           <p className="text-gray-400 text-sm mt-1">Controle de usuários, permissões e auditoria.</p>
        </div>
        
        <div className="flex gap-3">
           {activeTab === 'users' && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-cyan-900/20"
              >
                <Plus size={16} /> Adicionar Usuário
              </button>
           )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700">
         <button 
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 text-sm font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'users' ? 'text-cyan-400 border-cyan-500 bg-cyan-900/10' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
         >
            <UsersIcon size={16}/> Usuários & Permissões
         </button>
         <button 
            onClick={() => setActiveTab('logs')}
            className={`px-6 py-3 text-sm font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'logs' ? 'text-yellow-400 border-yellow-500 bg-yellow-900/10' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
         >
            <List size={16}/> Logs de Auditoria
         </button>
      </div>

      {activeTab === 'users' && (
        <>
          {/* Filters */}
          <div className="glass-card p-4 rounded-lg flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
              <input 
                type="text" 
                placeholder="Buscar por nome ou e-mail..." 
                className="w-full bg-slate-900/50 border border-slate-700 text-slate-200 pl-9 pr-4 py-2 rounded focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="glass-card rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-slate-900/80 text-xs uppercase font-medium text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Usuário</th>
                    <th className="px-6 py-3">Papel (Role)</th>
                    <th className="px-6 py-3">Permissões (Acesso)</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Último Login</th>
                    <th className="px-6 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold border border-slate-600">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-slate-200">{user.name}</div>
                            <div className="text-xs text-slate-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex flex-wrap gap-1">
                            {user.permissions?.includes('all') ? (
                               <span className="text-xs text-green-400 font-mono bg-green-900/20 px-1.5 py-0.5 rounded border border-green-800">Acesso Total</span>
                            ) : user.permissions?.slice(0, 3).map((p, i) => (
                               <span key={i} className="text-[10px] text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">{p}</span>
                            ))}
                            {(user.permissions?.length || 0) > 3 && <span className="text-[10px] text-slate-500">+{user.permissions!.length - 3}</span>}
                         </div>
                      </td>
                      <td className="px-6 py-4">
                        {user.status === 'active' ? (
                          <span className="flex items-center gap-1.5 text-green-400 text-xs font-medium">
                            <UserCheck size={14} /> Ativo
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                            <UserX size={14} /> Inativo
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-mono">
                        {user.lastLogin}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-slate-800 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                  <UsersIcon size={48} className="opacity-20 mb-3"/>
                  <p>Nenhum usuário encontrado.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'logs' && (
         <div className="glass-card rounded-lg overflow-hidden border border-yellow-900/20">
            <div className="overflow-x-auto">
               <table className="w-full text-left text-sm text-slate-400">
                  <thead className="bg-slate-900/80 text-xs uppercase font-medium text-slate-500">
                     <tr>
                        <th className="px-6 py-3">Timestamp</th>
                        <th className="px-6 py-3">Usuário</th>
                        <th className="px-6 py-3">Ação</th>
                        <th className="px-6 py-3">Alvo / Recurso</th>
                        <th className="px-6 py-3">Endereço IP</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                     {MOCK_USER_LOGS.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/30 transition-colors font-mono text-xs">
                           <td className="px-6 py-3 text-slate-500">{log.timestamp}</td>
                           <td className="px-6 py-3">
                              <span className="text-slate-300 font-bold">{log.userName}</span>
                           </td>
                           <td className="px-6 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                                 log.action === 'LOGIN' ? 'bg-green-900/20 text-green-400 border-green-800' :
                                 log.action === 'DELETE' ? 'bg-red-900/20 text-red-400 border-red-800' :
                                 log.action === 'UPDATE' || log.action === 'CREATE' ? 'bg-blue-900/20 text-blue-400 border-blue-800' :
                                 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}>
                                 {log.action}
                              </span>
                           </td>
                           <td className="px-6 py-3 text-slate-300">{log.target}</td>
                           <td className="px-6 py-3 text-slate-500">{log.ip}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-lg rounded-xl p-6 shadow-2xl border border-slate-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Plus size={20} className="text-cyan-500" /> Novo Usuário
            </h2>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Nome Completo</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:border-cyan-500 focus:outline-none text-sm"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">E-mail Corporativo</label>
                    <input 
                      type="email" 
                      required
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:border-cyan-500 focus:outline-none text-sm"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                    />
                 </div>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Papel (Role)</label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(UserRole) as Array<keyof typeof UserRole>).map((role) => (
                    <div 
                      key={role}
                      onClick={() => {
                         setNewRole(UserRole[role]);
                         // Auto-select all if admin
                         if(UserRole[role] === UserRole.ADMIN) setNewPermissions(['all']);
                         else setNewPermissions(['dashboard']);
                      }}
                      className={`cursor-pointer px-2 py-2 rounded border text-[10px] font-medium text-center transition-colors uppercase ${
                        newRole === UserRole[role] 
                        ? 'bg-cyan-900/40 border-cyan-500 text-cyan-300' 
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {role.replace('_', ' ')}
                    </div>
                  ))}
                </div>
              </div>

              {/* Permissions Selector (Granular) */}
              <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                 <label className="block text-xs font-medium text-slate-400 mb-2 flex items-center gap-2">
                    <Lock size={12}/> Permissões de Acesso (Abas)
                 </label>
                 <div className="grid grid-cols-2 gap-2">
                    {PERMISSION_OPTIONS.map(perm => (
                       <label 
                          key={perm.id}
                          className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-all ${
                             newPermissions.includes('all') || newPermissions.includes(perm.id) 
                             ? 'bg-slate-800 border-green-500/50 text-white' 
                             : 'border-slate-700 text-slate-500 hover:bg-slate-800'
                          }`}
                       >
                          <input 
                             type="checkbox" 
                             className="hidden"
                             disabled={newPermissions.includes('all')}
                             checked={newPermissions.includes('all') || newPermissions.includes(perm.id)}
                             onChange={() => togglePermission(perm.id)}
                          />
                          <span className={newPermissions.includes('all') || newPermissions.includes(perm.id) ? 'text-green-400' : 'text-slate-600'}>
                             {perm.icon}
                          </span>
                          <span className="text-xs font-medium">{perm.label}</span>
                       </label>
                    ))}
                 </div>
              </div>
              
              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded text-sm font-medium transition-colors"
                >
                  Criar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
