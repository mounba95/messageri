import { useEffect, useState } from 'react';
import * as conversationService from '../services/conversation.service';
import { getSocket } from '../sockets/socket';

export function useMessages(conversationId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [recordingUsers, setRecordingUsers] = useState([]);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return undefined;
    }
    setLoading(true);
    conversationService
      .listMessages(conversationId)
      .then(setMessages)
      .finally(() => setLoading(false));
    return undefined;
  }, [conversationId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !conversationId) return undefined;

    socket.emit('conversation:join', conversationId);
    setTypingUsers([]);
    setRecordingUsers([]);

    const handleReceive = (message) => {
      if (message.conversationId !== conversationId) return;
      setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
      // Un message reçu de cet utilisateur met fin à ses indicateurs en cours.
      setTypingUsers((prev) => prev.filter((id) => id !== message.senderId));
      setRecordingUsers((prev) => prev.filter((id) => id !== message.senderId));
    };
    const handleUpdate = (message) => {
      if (message.conversationId !== conversationId) return;
      setMessages((prev) => prev.map((m) => (m.id === message.id ? message : m)));
    };
    const handleDelete = ({ messageId }) => {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    };
    const handleTyping = ({ conversationId: cid, userId }) => {
      if (cid !== conversationId) return;
      setTypingUsers((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
    };
    const handleStopTyping = ({ conversationId: cid, userId }) => {
      if (cid !== conversationId) return;
      setTypingUsers((prev) => prev.filter((id) => id !== userId));
    };
    const handleRecording = ({ conversationId: cid, userId }) => {
      if (cid !== conversationId) return;
      setRecordingUsers((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
    };
    const handleStopRecording = ({ conversationId: cid, userId }) => {
      if (cid !== conversationId) return;
      setRecordingUsers((prev) => prev.filter((id) => id !== userId));
    };
    const handleRead = ({ conversationId: cid, userId, messageIds }) => {
      if (cid !== conversationId) return;
      setMessages((prev) =>
        prev.map((m) =>
          messageIds.includes(m.id) && !m.reads.some((r) => r.userId === userId)
            ? { ...m, reads: [...m.reads, { userId, messageId: m.id, readAt: new Date().toISOString() }] }
            : m
        )
      );
    };
    const handleDelivered = ({ conversationId: cid, messageIds, userIds }) => {
      if (cid !== conversationId) return;
      setMessages((prev) =>
        prev.map((m) => {
          if (!messageIds.includes(m.id)) return m;
          const newDeliveries = [...(m.deliveries || [])];
          userIds.forEach((userId) => {
            if (!newDeliveries.some((d) => d.userId === userId)) {
              newDeliveries.push({ userId, messageId: m.id, deliveredAt: new Date().toISOString() });
            }
          });
          return { ...m, deliveries: newDeliveries };
        })
      );
    };

    socket.on('message:receive', handleReceive);
    socket.on('message:update', handleUpdate);
    socket.on('message:delete', handleDelete);
    socket.on('message:typing', handleTyping);
    socket.on('message:stopTyping', handleStopTyping);
    socket.on('message:recording', handleRecording);
    socket.on('message:stopRecording', handleStopRecording);
    socket.on('message:read', handleRead);
    socket.on('message:delivered', handleDelivered);

    return () => {
      socket.off('message:receive', handleReceive);
      socket.off('message:update', handleUpdate);
      socket.off('message:delete', handleDelete);
      socket.off('message:typing', handleTyping);
      socket.off('message:stopTyping', handleStopTyping);
      socket.off('message:recording', handleRecording);
      socket.off('message:stopRecording', handleStopRecording);
      socket.off('message:read', handleRead);
      socket.off('message:delivered', handleDelivered);
    };
  }, [conversationId]);

  return { messages, setMessages, loading, typingUsers, recordingUsers };
}
