import { io } from 'socket.io-client';

// VITE_SOCKET_URL vide (défaut) = même origine que la page (proxiée par
// Vite vers le backend, voir vite.config.js) : passer `undefined` à io()
// dans ce cas plutôt qu'une chaîne vide, qui casserait la connexion.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

let socket = null;

export function connectSocket(token) {
  if (socket) return socket;
  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
  });
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
