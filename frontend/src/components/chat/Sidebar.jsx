import { useMemo, useState } from 'react';
import { Search, MessageSquarePlus, Users2 } from 'lucide-react';
import ConversationItem from './ConversationItem';
import NewConversationModal from './NewConversationModal';
import NewGroupModal from './NewGroupModal';
import { conversationDisplayName } from '../../utils/conversation';

export default function Sidebar({ conversations, loading, currentUserId, activeId, onSelect, onConversationCreated }) {
  const [search, setSearch] = useState('');
  const [showNewConv, setShowNewConv] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return conversations;
    const q = search.toLowerCase();
    return conversations.filter((c) => conversationDisplayName(c, currentUserId).toLowerCase().includes(q));
  }, [conversations, search, currentUserId]);

  return (
    <div className="w-full sm:w-[360px] flex-shrink-0 h-screen flex flex-col border-r border-slate-200 bg-white">
      <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between">
        <h1 className="font-semibold text-slate-800 text-lg">Discussions</h1>
        <div className="flex gap-1">
          <button
            onClick={() => setShowNewGroup(true)}
            title="Nouveau groupe"
            className="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <Users2 size={18} />
          </button>
          <button
            onClick={() => setShowNewConv(true)}
            title="Nouvelle conversation"
            className="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <MessageSquarePlus size={18} />
          </button>
        </div>
      </div>

      <div className="px-3 py-2 border-b border-slate-100">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une conversation..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading && <p className="text-sm text-slate-400 text-center py-6">Chargement...</p>}
        {!loading && filtered.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-6">Aucune conversation pour le moment</p>
        )}
        {filtered.map((conv) => (
          <ConversationItem
            key={conv.id}
            conversation={conv}
            currentUserId={currentUserId}
            active={conv.id === activeId}
            onClick={() => onSelect(conv)}
          />
        ))}
      </div>

      <NewConversationModal open={showNewConv} onClose={() => setShowNewConv(false)} onCreated={onConversationCreated} />
      <NewGroupModal open={showNewGroup} onClose={() => setShowNewGroup(false)} onCreated={onConversationCreated} />
    </div>
  );
}
