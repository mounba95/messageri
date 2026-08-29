import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as notificationService from '../services/notification.service';
import { getSocket } from '../sockets/socket';
import { useAuth } from './AuthContext';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Messagerie Direction';
const NotificationsContext = createContext(null);

function showBrowserNotification(notification) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  if (document.visibilityState === 'visible') return;

  const n = new Notification(APP_NAME, { body: notification.content, icon: '/favicon.svg', tag: notification.id });
  n.onclick = () => {
    window.focus();
    if (notification.conversationId) window.location.href = `/chat/${notification.conversationId}`;
    n.close();
  };
}

// État partagé entre la pastille de la barre latérale et la page
// Notifications : une action faite sur l'une se reflète immédiatement sur
// l'autre (avant, chacune gérait son propre compteur séparément).
export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    if (!user) return Promise.resolve();
    setLoading(true);
    return Promise.all([notificationService.listNotifications(), notificationService.unreadNotificationCount()])
      .then(([list, count]) => {
        setNotifications(list);
        setUnreadCount(count);
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }
    reload();

    const socket = getSocket();
    if (!socket) return undefined;

    const handleNew = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((c) => c + 1);
      showBrowserNotification(notification);
    };
    socket.on('notification:new', handleNew);
    return () => socket.off('notification:new', handleNew);
  }, [user, reload]);

  const markOneRead = useCallback(async (id) => {
    setNotifications((prev) => {
      const target = prev.find((n) => n.id === id);
      if (target && !target.isRead) setUnreadCount((c) => Math.max(0, c - 1));
      return prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    });
    await notificationService.markNotificationRead(id);
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await notificationService.markAllNotificationsRead();
  }, []);

  const value = { notifications, unreadCount, loading, reload, markOneRead, markAllRead };

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotificationsContext() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotificationsContext doit être utilisé dans un NotificationsProvider');
  return ctx;
}
