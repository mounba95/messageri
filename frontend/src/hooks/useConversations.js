import { useCallback, useEffect, useState } from 'react';
import * as conversationService from '../services/conversation.service';
import { getSocket } from '../sockets/socket';

export function useConversations({ activeConversationId, currentUserId }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => conversationService.listConversations().then(setConversations), []);

  useEffect(() => {
    setLoading(true);
    reload().finally(() => setLoading(false));
  }, [reload]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const bumpConversation = (conversationId, computePatch) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === conversationId);
        if (idx === -1) {
          reload();
          return prev;
        }
        const updated = [...prev];
        const [conv] = updated.splice(idx, 1);
        const patch = typeof computePatch === 'function' ? computePatch(conv) : computePatch;
        return [{ ...conv, ...patch }, ...updated];
      });
    };

    const handleReceive = (message) => {
      const isActive = message.conversationId === activeConversationId;
      const isMine = message.senderId === currentUserId;
      bumpConversation(message.conversationId, (prevConv) => ({
        lastMessage: message,
        updatedAt: message.createdAt,
        unreadCount: isActive || isMine ? 0 : (prevConv?.unreadCount || 0) + 1,
      }));
    };

    const handleUpdate = (message) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === message.conversationId && c.lastMessage?.id === message.id ? { ...c, lastMessage: message } : c))
      );
    };

    const handleAdded = () => reload();

    socket.on('message:receive', handleReceive);
    socket.on('message:update', handleUpdate);
    socket.on('conversation:added', handleAdded);

    return () => {
      socket.off('message:receive', handleReceive);
      socket.off('message:update', handleUpdate);
      socket.off('conversation:added', handleAdded);
    };
  }, [activeConversationId, currentUserId, reload]);

  const markConversationReadLocally = useCallback((conversationId) => {
    setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c)));
  }, []);

  return { conversations, setConversations, loading, reload, markConversationReadLocally };
}
