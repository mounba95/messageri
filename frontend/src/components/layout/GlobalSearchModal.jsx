import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users2, MessageSquare } from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import StatusDot from '../common/StatusDot';
import { fullName } from '../../utils/format';
import { globalSearch } from '../../services/search.service';
import * as conversationService from '../../services/conversation.service';
import { useSocketContext } from '../../contexts/SocketContext';

export default function GlobalSearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const { onlineUserIds } = useSocketContext();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      return undefined;
    }
    const handle = setTimeout(() => {
      globalSearch(query.trim()).then(setResults);
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  const goToConversation = (id) => {
    navigate(`/chat/${id}`);
    onClose();
  };

  const handleUserClick = async (user) => {
    const conversation = await conversationService.startPrivateConversation(user.id);
    goToConversation(conversation.id);
  };

  const hasResults = results && (results.users.length || results.conversations.length || results.messages.length);

  return (
    <Modal open={open} onClose={onClose} title="Recherche globale">
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher un agent, une conversation, un message..."
        className="input mb-3"
      />

      {results && !hasResults && <p className="text-sm text-slate-400 text-center py-4">Aucun résultat</p>}

      {results?.users?.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-slate-400 uppercase mb-1">Agents</p>
          {results.users.map((u) => (
            <button key={u.id} onClick={() => handleUserClick(u)} className="w-full flex items-center gap-2 py-2 hover:bg-slate-50 rounded-lg px-1 text-left">
              <div className="relative">
                <Avatar user={u} size="sm" />
                <StatusDot online={onlineUserIds.has(u.id)} className="absolute bottom-0 right-0" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-slate-800 truncate">{fullName(u)}</p>
                <p className="text-xs text-slate-400 truncate">{u.function}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {results?.conversations?.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-slate-400 uppercase mb-1">Conversations</p>
          {results.conversations.map((c) => (
            <button key={c.id} onClick={() => goToConversation(c.id)} className="w-full flex items-center gap-2 py-2 hover:bg-slate-50 rounded-lg px-1 text-left">
              <Users2 size={16} className="text-accent-500 flex-shrink-0" />
              <span className="text-sm text-slate-800 truncate">{c.name || 'Conversation privée'}</span>
            </button>
          ))}
        </div>
      )}

      {results?.messages?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase mb-1">Messages</p>
          {results.messages.map((m) => (
            <button
              key={m.id}
              onClick={() => goToConversation(m.conversationId)}
              className="w-full flex items-start gap-2 py-2 hover:bg-slate-50 rounded-lg px-1 text-left"
            >
              <MessageSquare size={16} className="text-brand-500 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm text-slate-800 truncate">{m.content}</p>
                <p className="text-xs text-slate-400 truncate">
                  {fullName(m.sender)} · {m.conversation.name || 'Conversation privée'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
