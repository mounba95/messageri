// Singleton simple pour accéder à l'instance Socket.IO depuis les controllers
// REST (ex: après avoir créé un message en base, on l'émet en temps réel).
let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

module.exports = { setIO, getIO };
