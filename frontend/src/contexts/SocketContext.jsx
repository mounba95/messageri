import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { getSocket } from '../sockets/socket';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const [socketReady, setSocketReady] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    const socket = getSocket();
    if (!socket) return undefined;

    const handleOnline = ({ userId }) => setOnlineUserIds((prev) => new Set(prev).add(userId));
    const handleOffline = ({ userId }) =>
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    const handleConnect = () => setSocketReady(true);

    socket.on('connect', handleConnect);
    socket.on('user:online', handleOnline);
    socket.on('user:offline', handleOffline);
    if (socket.connected) setSocketReady(true);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('user:online', handleOnline);
      socket.off('user:offline', handleOffline);
    };
  }, [user]);

  const value = useMemo(() => ({ onlineUserIds, socketReady }), [onlineUserIds, socketReady]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocketContext() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext doit être utilisé dans un SocketProvider');
  return ctx;
}
