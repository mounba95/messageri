import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Users2, Info } from 'lucide-react';
import Avatar from '../common/Avatar';
import StatusDot from '../common/StatusDot';
import Loader from '../common/Loader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import GroupInfoPanel from './GroupInfoPanel';
import ForwardMessageModal from './ForwardMessageModal';
import MessageInfoModal from './MessageInfoModal';
import { useMessages } from '../../hooks/useMessages';
import { useSocketContext } from '../../contexts/SocketContext';
import { conversationDisplayName, conversationAvatarUser, getOtherMember } from '../../utils/conversation';
import { formatLastSeen } from '../../utils/format';
import { getSocket } from '../../sockets/socket';
import * as messageService from '../../services/message.service';
import * as conversationService from '../../services/conversation.service';

export default function ChatWindow({ conversation, currentUser, conversations, onBack, onConversationUpdated, onConversationLeft, markConversationReadLocally }) {
  const { messages, setMessages, loading, typingUsers, recordingUsers } = useMessages(conversation?.id);
  const { onlineUserIds } = useSocketContext();
  const [replyTo, setReplyTo] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [forwardMessage, setForwardMessage] = useState(null);
  const [infoMessageId, setInfoMessageId] = useState(null);
  const bottomRef = useRef(null);

  const otherMember = getOtherMember(conversation, currentUser.id);
  const isOnline = otherMember ? onlineUserIds.has(otherMember.id) : false;
  const name = conversationDisplayName(conversation, currentUser.id);
  const avatarUser = conversationAvatarUser(conversation, currentUser.id);

  const namesFor = (userIds) =>
    userIds
      .map((id) => conversation.members.find((m) => m.userId === id)?.user)
      .filter(Boolean)
      .map((u) => u.firstName);

  const typingLabel = useMemo(() => {
    const names = namesFor(typingUsers);
    if (names.length === 0) return '';
    return `${names.join(', ')} ${names.length > 1 ? 'sont' : 'est'} en train d'écrire...`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typingUsers, conversation.members]);

  const recordingLabel = useMemo(() => {
    const names = namesFor(recordingUsers);
    if (names.length === 0) return '';
    return `${names.join(', ')} ${names.length > 1 ? 'sont' : 'est'} en train d'enregistrer un message vocal...`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordingUsers, conversation.members]);

  const activityLabel = recordingLabel || typingLabel;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!conversation?.id) return;
    conversationService.markConversationRead(conversation.id).catch(() => {});
    markConversationReadLocally(conversation.id);
    const socket = getSocket();
    const unreadIds = messages.filter((m) => m.senderId !== currentUser.id).map((m) => m.id);
    if (socket && unreadIds.length) {
      socket.emit('message:read', { conversationId: conversation.id, messageIds: unreadIds });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation?.id, messages.length]);

  const handleSend = async (payload) => {
    await messageService.sendMessage({ conversationId: conversation.id, ...payload });
    setReplyTo(null);
  };

  const handleEdit = async (id, content) => {
    await messageService.editMessage(id, content);
  };

  const handleDelete = async (id, scope) => {
    const result = await messageService.deleteMessage(id, scope);
    if (scope === 'me') {
      setMessages((prev) => prev.filter((m) => m.id !== result.id));
    }
  };

  const handleReact = async (id, emoji) => {
    await messageService.addReaction(id, emoji);
  };

  const handleRemoveReaction = async (id, emoji) => {
    await messageService.removeReaction(id, emoji);
  };

  return (
    <div className="flex-1 min-w-0 h-screen flex flex-col bg-[#f3f2ee]">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-white flex-shrink-0">
        <button onClick={onBack} className="sm:hidden -ml-2 p-2 text-slate-500 flex-shrink-0" title="Retour">
          <ArrowLeft size={20} />
        </button>
        {conversation.type === 'GROUP' ? (
          <div className="h-10 w-10 rounded-full bg-accent-500 text-white flex items-center justify-center">
            <Users2 size={18} />
          </div>
        ) : (
          <div className="relative">
            <Avatar user={avatarUser} size="md" />
            <StatusDot online={isOnline} className="absolute bottom-0 right-0" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-800 truncate">{name}</p>
          {conversation.type === 'PRIVATE' && otherMember?.function && (
            <p className="text-xs text-slate-400 truncate">{otherMember.function}</p>
          )}
          <p className="text-xs text-slate-500 truncate">
            {activityLabel ||
              (conversation.type === 'GROUP'
                ? `${conversation.members.length} membres`
                : isOnline
                  ? 'En ligne'
                  : formatLastSeen(otherMember?.lastSeen))}
          </p>
        </div>
        {conversation.type === 'GROUP' && (
          <button onClick={() => setShowInfo(true)} className="p-2 -mr-2 text-slate-400 hover:text-slate-600 flex-shrink-0" title="Infos du groupe">
            <Info size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <Loader />
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.senderId === currentUser.id}
                isGroup={conversation.type === 'GROUP'}
                currentUserId={currentUser.id}
                onReply={setReplyTo}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onForward={setForwardMessage}
                onReact={handleReact}
                onRemoveReaction={handleRemoveReaction}
                onShowInfo={(m) => setInfoMessageId(m.id)}
              />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      <TypingIndicator label={activityLabel} />

      <MessageInput conversationId={conversation.id} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} onSend={handleSend} />

      <GroupInfoPanel
        open={showInfo}
        onClose={() => setShowInfo(false)}
        conversation={conversation}
        currentUserId={currentUser.id}
        onUpdated={() => {
          onConversationUpdated();
        }}
        onLeft={() => {
          setShowInfo(false);
          onConversationLeft();
        }}
        onDeleted={() => {
          setShowInfo(false);
          onConversationLeft();
        }}
      />

      <ForwardMessageModal
        open={!!forwardMessage}
        onClose={() => setForwardMessage(null)}
        message={forwardMessage}
        conversations={conversations}
        currentUserId={currentUser.id}
        onForwarded={onConversationUpdated}
      />
    </div>
  );
}
