const prisma = require('../config/prisma');

async function setUserOnline(io, userId) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { status: 'ONLINE', lastSeen: new Date() },
  });
  io.emit('user:online', { userId, lastSeen: user.lastSeen });
  return user;
}

async function setUserOffline(io, userId) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { status: 'OFFLINE', lastSeen: new Date() },
  });
  io.emit('user:offline', { userId, lastSeen: user.lastSeen });
  return user;
}

module.exports = { setUserOnline, setUserOffline };
