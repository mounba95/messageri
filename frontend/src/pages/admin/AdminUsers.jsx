import { useEffect, useState } from 'react';
import { Search, UserPlus, KeyRound, Ban, CheckCircle2, Trash2, UserCheck, UserX, Clock } from 'lucide-react';
import * as userService from '../../services/user.service';
import * as adminService from '../../services/admin.service';
import * as authService from '../../services/auth.service';
import Avatar from '../../components/common/Avatar';
import StatusDot from '../../components/common/StatusDot';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { useSocketContext } from '../../contexts/SocketContext';
import { getSocket } from '../../sockets/socket';

const ROLES = ['ADMIN', 'DIRECTEUR', 'RESPONSABLE', 'AGENT'];

function CreateUserModal({ open, onClose, services, onCreated }) {
  const [form, setForm] = useState({
    matricule: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    function: '',
    direction: '',
    role: 'AGENT',
    serviceId: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const user = await authService.registerUser({ ...form, serviceId: form.serviceId || undefined });
      onCreated(user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Créer un utilisateur">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Matricule" value={form.matricule} onChange={set('matricule')} className="input" />
          <select value={form.role} onChange={set('role')} className="input">
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input required placeholder="Prénom" value={form.firstName} onChange={set('firstName')} className="input" />
          <input required placeholder="Nom" value={form.lastName} onChange={set('lastName')} className="input" />
        </div>
        <input required type="email" placeholder="Email professionnel" value={form.email} onChange={set('email')} className="input" />
        <input placeholder="Téléphone" value={form.phone} onChange={set('phone')} className="input" />
        <input placeholder="Fonction" value={form.function} onChange={set('function')} className="input" />
        <select value={form.serviceId} onChange={set('serviceId')} className="input">
          <option value="">Aucun service</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input required type="password" placeholder="Mot de passe initial" value={form.password} onChange={set('password')} className="input" />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={saving} className="w-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-60">
          {saving ? 'Création...' : "Créer l'utilisateur"}
        </button>
      </form>
    </Modal>
  );
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { onlineUserIds } = useSocketContext();
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const load = () => {
    userService.listUsers({ search, role: roleFilter || undefined, serviceId: serviceFilter || undefined, includeInactive: true }).then(setUsers);
  };

  const loadPending = () => {
    if (currentUser.role !== 'ADMIN') return;
    userService.listPendingUsers().then(setPendingUsers);
  };

  useEffect(() => {
    adminService.listServices().then(setServices);
    loadPending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Une nouvelle demande d'inscription déclenche une notification temps réel
  // pour les admins (voir auth.service.js côté backend) : on s'en sert pour
  // rafraîchir la liste sans que l'admin ait besoin de recharger la page.
  useEffect(() => {
    if (currentUser.role !== 'ADMIN') return undefined;
    const socket = getSocket();
    if (!socket) return undefined;
    const handleNewNotification = () => loadPending();
    socket.on('notification:new', handleNewNotification);
    return () => socket.off('notification:new', handleNewNotification);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.role]);

  const handleApprove = async (u) => {
    await userService.approveUser(u.id);
    loadPending();
    load();
  };

  const handleReject = async (u) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Refuser la demande de compte de ${u.firstName} ${u.lastName} ?`)) return;
    await userService.rejectUser(u.id);
    loadPending();
    load();
  };

  useEffect(() => {
    const handle = setTimeout(load, 250);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, roleFilter, serviceFilter]);

  const handleRoleChange = async (id, role) => {
    await userService.updateUser(id, { role });
    load();
  };

  const handleServiceChange = async (id, serviceId) => {
    await userService.updateUser(id, { serviceId: serviceId || null });
    load();
  };

  const handleToggleActive = async (u) => {
    try {
      if (u.isActive) await userService.deactivateUser(u.id);
      else await userService.reactivateUser(u.id);
      load();
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert(err.response?.data?.message || 'Action impossible.');
    }
  };

  const handleResetPassword = async (u) => {
    const newPassword = window.prompt(`Nouveau mot de passe pour ${u.firstName} ${u.lastName} :`);
    if (!newPassword) return;
    try {
      await userService.resetPassword(u.id, newPassword);
      // eslint-disable-next-line no-alert
      alert('Mot de passe réinitialisé.');
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert(err.response?.data?.message || 'Échec de la réinitialisation du mot de passe.');
    }
  };

  const handleDelete = async (u) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Supprimer définitivement ${u.firstName} ${u.lastName} ? Cette action est irréversible.`)) return;
    try {
      await userService.deleteUser(u.id);
      load();
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  return (
    <div>
      {pendingUsers.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
          <p className="flex items-center gap-2 text-sm font-medium text-amber-800 mb-3">
            <Clock size={16} /> {pendingUsers.length} demande(s) de compte en attente de validation
          </p>
          <div className="space-y-2">
            {pendingUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-3 bg-white rounded-lg px-3 py-2 border border-amber-100">
                <Avatar user={u} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {u.firstName} {u.lastName} <span className="text-slate-400 font-normal">· {u.matricule}</span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {u.email} {u.service?.name ? `· ${u.service.name}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => handleApprove(u)}
                  title="Approuver"
                  className="flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg"
                >
                  <UserCheck size={14} /> Approuver
                </button>
                <button
                  onClick={() => handleReject(u)}
                  title="Refuser"
                  className="flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg"
                >
                  <UserX size={14} /> Refuser
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 justify-between mb-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un agent..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="text-sm border border-slate-300 rounded-lg px-2 py-2">
            <option value="">Tous les rôles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="text-sm border border-slate-300 rounded-lg px-2 py-2">
            <option value="">Tous les services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        {currentUser.role === 'ADMIN' && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            <UserPlus size={16} /> Nouvel utilisateur
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Matricule</th>
              <th className="text-left px-4 py-3">Rôle</th>
              <th className="text-left px-4 py-3">Service</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className={!u.isActive ? 'opacity-50' : ''}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Avatar user={u} size="sm" />
                      <StatusDot online={onlineUserIds.has(u.id)} className="absolute bottom-0 right-0" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500">{u.matricule}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="text-xs border border-slate-200 rounded px-1.5 py-1"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.serviceId || ''}
                    onChange={(e) => handleServiceChange(u.id, e.target.value)}
                    className="text-xs border border-slate-200 rounded px-1.5 py-1"
                  >
                    <option value="">—</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  {u.accountStatus === 'PENDING' ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">En attente</span>
                  ) : u.accountStatus === 'REJECTED' ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">Refusé</span>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                      {u.isActive ? 'Actif' : 'Désactivé'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {currentUser.role === 'ADMIN' && (
                      <>
                        <button onClick={() => handleResetPassword(u)} title="Réinitialiser mot de passe" className="p-1.5 hover:bg-slate-100 rounded text-slate-500">
                          <KeyRound size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleActive(u)}
                          title={u.isActive ? 'Désactiver' : 'Réactiver'}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-500"
                        >
                          {u.isActive ? <Ban size={16} /> : <CheckCircle2 size={16} />}
                        </button>
                      </>
                    )}
                    {currentUser.role === 'ADMIN' && u.id !== currentUser.id && (
                      <button onClick={() => handleDelete(u)} title="Supprimer définitivement" className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Aucun utilisateur trouvé</p>}
      </div>

      <CreateUserModal open={showCreate} onClose={() => setShowCreate(false)} services={services} onCreated={load} />
    </div>
  );
}
