import { useState } from 'react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { Users2 } from 'lucide-react';
import { conversationDisplayName, conversationAvatarUser } from '../../utils/conversation';
import * as messageService from '../../services/message.service';

export default function ForwardMessageModal({ open, onClose, message, conversations, currentUserId, onForwarded }) {
  const [selected, setSelected] = useState([]);
  const [sending, setSending] = useState(false);

  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleForward = async () => {
    if (!message || selected.length === 0) return;
    setSending(true);
    try {
      await messageService.forwardMessage(message.id, selected);
      onForwarded?.();
      setSelected([]);
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Transférer le message"
      footer={
        <button
          onClick={handleForward}
          disabled={sending || selected.length === 0}
          className="bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {sending ? 'Envoi...' : `Transférer (${selected.length})`}
        </button>
      }
    >
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
        {conversations.map((c) => {
          const name = conversationDisplayName(c, currentUserId);
          const avatarUser = conversationAvatarUser(c, currentUserId);
          const checked = selected.includes(c.id);
          return (
            <button
              key={c.id}
              onClick={() => toggle(c.id)}
              className="w-full flex items-center gap-3 py-2.5 px-1 hover:bg-slate-50 rounded-lg text-left"
            >
              {c.type === 'GROUP' ? (
                <div className="h-9 w-9 rounded-full bg-accent-500 text-white flex items-center justify-center">
                  <Users2 size={16} />
                </div>
              ) : (
                <Avatar user={avatarUser} size="sm" />
              )}
              <span className="flex-1 text-sm text-slate-800 truncate">{name}</span>
              <input type="checkbox" readOnly checked={checked} className="h-4 w-4 accent-brand-700" />
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
