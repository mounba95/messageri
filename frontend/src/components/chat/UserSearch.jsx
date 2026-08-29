import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import * as userService from '../../services/user.service';
import Avatar from '../common/Avatar';
import StatusDot from '../common/StatusDot';
import { useAuth } from '../../contexts/AuthContext';
import { useSocketContext } from '../../contexts/SocketContext';

export default function UserSearch({ onSelect, selectedIds = [], multi = false }) {
  const { user: currentUser } = useAuth();
  const { onlineUserIds } = useSocketContext();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const handle = setTimeout(() => {
      userService.listUsers({ search: query }).then((list) => setUsers(list.filter((u) => u.id !== currentUser.id)));
    }, 250);
    return () => clearTimeout(handle);
  }, [query, currentUser.id]);

  return (
    <div>
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un agent..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
        {users.map((u) => {
          const isSelected = selectedIds.includes(u.id);
          return (
            <button
              key={u.id}
              onClick={() => onSelect(u)}
              className="w-full flex items-center gap-3 py-2.5 px-1 hover:bg-slate-50 rounded-lg text-left"
            >
              <div className="relative">
                <Avatar user={u} size="sm" />
                <StatusDot online={onlineUserIds.has(u.id)} className="absolute bottom-0 right-0" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">
                  {u.firstName} {u.lastName}
                </p>
                <p className="text-xs text-slate-500 truncate">{u.function || u.service?.name}</p>
              </div>
              {multi && (
                <input type="checkbox" readOnly checked={isSelected} className="h-4 w-4 accent-brand-700" />
              )}
            </button>
          );
        })}
        {users.length === 0 && <p className="text-sm text-slate-400 text-center py-6">Aucun agent trouvé</p>}
      </div>
    </div>
  );
}
