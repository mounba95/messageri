import { useEffect, useState } from 'react';
import { Users, UserCheck, MessageCircle, Users2, Send, MailWarning } from 'lucide-react';
import * as adminService from '../services/admin.service';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/common/Loader';

const CARD_CONFIG = [
  { key: 'totalUsers', label: 'Agents enregistrés', icon: Users, color: 'bg-brand-700', adminOnly: true },
  { key: 'onlineUsers', label: 'Utilisateurs en ligne', icon: UserCheck, color: 'bg-emerald-600' },
  { key: 'myConversations', label: 'Conversations privées', icon: MessageCircle, color: 'bg-sky-600' },
  { key: 'myGroups', label: 'Groupes', icon: Users2, color: 'bg-indigo-600' },
  { key: 'sentMessages', label: 'Messages envoyés', icon: Send, color: 'bg-accent-600' },
  { key: 'unreadMessages', label: 'Messages non lus', icon: MailWarning, color: 'bg-rose-600' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const isAdmin = ['ADMIN', 'DIRECTEUR'].includes(user?.role);
  const cards = CARD_CONFIG.filter((c) => !c.adminOnly || isAdmin);

  useEffect(() => {
    adminService.getDashboard().then(setData).catch(() => setData({}));
  }, []);

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-8">
      <h1 className="text-xl sm:text-2xl font-semibold text-slate-800">
        Bonjour, {user?.firstName} {user?.lastName}
      </h1>
      <p className="text-slate-500 mt-1">
        {user?.function} {user?.direction ? `— ${user.direction}` : ''}
      </p>

      {!data ? (
        <Loader className="mt-10" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          {cards.map(({ key, label, icon: Icon, color }) => (
            <div key={key} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-lg ${color} text-white flex items-center justify-center`}>
                <Icon size={22} />
              </div>
              <div>
                <p className="text-2xl font-semibold text-slate-800">{data[key] ?? '—'}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
