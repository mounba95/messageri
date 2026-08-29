const { Server } = require('socket.io');
const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/prisma');
const { corsOriginValidator } = require('../utils/corsOrigin');
const { setIO } = require('./ioInstance');
const { setUserOnline, setUserOffline } = require('./presence');
const { conversationRoom, userRoom } = require('./emit');
const messageService = require('../services/message.service');
const conversationService = require('../services/conversation.service');

// Un même utilisateur peut avoir plusieurs onglets/appareils ouverts : on ne
// le passe "offline" que lorsque sa dernière connexion socket se ferme.
const activeSockets = new Map(); // userId -> Set<socketId>

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: corsOriginValidator, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentification requise'));
      const payload = verifyToken(token);
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive) return next(new Error('Utilisateur invalide'));
      socket.userId = user.id;
      next();
    } catch (err) {
      next(new Error('Authentification invalide'));
    }
  });

  io.on('connection', async (socket) => {
    const { userId } = socket;

    if (!activeSockets.has(userId)) activeSockets.set(userId, new Set());
    activeSockets.get(userId).add(socket.id);

    socket.join(userRoom(userId));

    const conversationIds = await conversationService.getUserConversationIds(userId);
    conversationIds.forEach((id) => socket.join(conversationRoom(id)));

    if (activeSockets.get(userId).size === 1) {
      await setUserOnline(io, userId);
    }

    socket.on('conversation:join', (conversationId) => {
      socket.join(conversationRoom(conversationId));
    });

    socket.on('message:typing', ({ conversationId }) => {
      socket.to(conversationRoom(conversationId)).emit('message:typing', { conversationId, userId });
    });

    socket.on('message:stopTyping', ({ conversationId }) => {
      socket.to(conversationRoom(conversationId)).emit('message:stopTyping', { conversationId, userId });
    });

    socket.on('message:recording', ({ conversationId }) => {
      socket.to(conversationRoom(conversationId)).emit('message:recording', { conversationId, userId });
    });

    socket.on('message:stopRecording', ({ conversationId }) => {
      socket.to(conversationRoom(conversationId)).emit('message:stopRecording', { conversationId, userId });
    });

    socket.on('message:read', async ({ conversationId, messageIds }) => {
      try {
        const ids = await messageService.markMessagesRead(conversationId, userId, messageIds);
        io.to(conversationRoom(conversationId)).emit('message:read', { conversationId, userId, messageIds: ids });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', async () => {
      const sockets = activeSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          activeSockets.delete(userId);
          await setUserOffline(io, userId);
        }
      }
    });
  });

  setIO(io);
  return io;
}

module.exports = { initSocket };
