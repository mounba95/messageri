import { Users2 } from 'lucide-react';
import Avatar from '../common/Avatar';
import StatusDot from '../common/StatusDot';
import Badge from '../common/Badge';
import { formatConversationTime } from '../../utils/format';
import { conversationDisplayName, conversationAvatarUser, getOtherMember } from '../../utils/conversation';
import { useSocketContext } from '../../contexts/SocketContext';

export default function ConversationItem({ conversation, currentUserId, active, onClick }) {
  const { onlineUserIds } = useSocketContext();
  const name = conversationDisplayName(conversation, currentUserId);
  const avatarUser = conversationAvatarUser(conversation, currentUserId);
  const other = getOtherMember(conversation, currentUserId);
  const isOnline = other ? onlineUserIds.has(other.id) : false;

  const last = conversation.lastMessage;
  const preview = last
    ? last.isDeletedForEveryone
      ? 'Message supprimé'
      : last.content || (last.type === 'IMAGE' ? '📷 Image' : '📎 Pièce jointe')
    : 'Aucun message';

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-slate-100 hover:bg-slate-50 transition-colors ${
        active ? 'bg-brand-50' : ''
      }`}
    >
      <div className="relative">
        {conversation.type === 'GROUP' ? (
          <div className="h-10 w-10 rounded-full bg-accent-500 text-white flex items-center justify-center flex-shrink-0">
            <Users2 size={18} />
          </div>
        ) : (
          <Avatar user={avatarUser} size="md" />
        )}
        {conversation.type === 'PRIVATE' && <StatusDot online={isOnline} className="absolute bottom-0 right-0" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-slate-800 truncate">{name}</p>
          {last && <span className="text-xs text-slate-400 flex-shrink-0">{formatConversationTime(last.createdAt)}</span>}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-sm text-slate-500 truncate">{preview}</p>
          <Badge count={conversation.unreadCount} />
        </div>
      </div>
    </button>
  );
}
