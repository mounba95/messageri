import { useEffect, useState } from 'react';
import { Users, UserCheck, MessageCircle, Users2, MessagesSquare, Paperclip } from 'lucide-react';
import * as adminService from '../../services/admin.service';
import Loader from '../../components/common/Loader';

const CONFIG = [
  { key: 'totalUsers', label: 'Utilisateurs actifs', icon: Users, color: 'bg-brand-700' },
  { key: 'onlineUsers', label: 'En ligne actuellement', icon: UserCheck, color: 'bg-emerald-600' },
  { key: 'totalConversations', label: 'Conversations privées', icon: MessageCircle, color: 'bg-sky-600' },
  { key: 'totalGroups', label: 'Groupes', icon: Users2, color: 'bg-indigo-600' },
  { key: 'totalMessages', label: 'Messages échangés', icon: MessagesSquare, color: 'bg-accent-600' },
  { key: 'totalAttachments', label: 'Fichiers partagés', icon: Paperclip, color: 'bg-rose-600' },
];

export default function AdminStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.getStats().then(setStats);
  }, []);

  if (!stats) return <Loader />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {CONFIG.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
          <div className={`h-12 w-12 rounded-lg ${color} text-white flex items-center justify-center`}>
            <Icon size={22} />
          </div>
          <div>
            <p className="text-2xl font-semibold text-slate-800">{stats[key] ?? 0}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
