const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./config/env');
const { isAllowedOrigin } = require('./utils/originHelper');

let io = null;

const parseCookies = (cookieHeader = '') => {
  const list = {};
  cookieHeader.split(';').forEach((cookie) => {
    let [name, ...rest] = cookie.split('=');
    name = name?.trim();
    if (!name) return;
    const value = rest.join('=').trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
};

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Blocked by Socket CORS policy'));
      },
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  // JWT Authentication Middleware for Socket.io
  io.use((socket, next) => {
    try {
      let token = socket.handshake.auth?.token;

      if (!token && socket.handshake.headers.cookie) {
        const cookies = parseCookies(socket.handshake.headers.cookie);
        token = cookies.civix_token;
      }

      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET);
          socket.user = decoded;
        } catch (err) {
          // Token expired or invalid; socket may continue as anonymous guest (e.g. for public transparency live feed)
          socket.user = null;
        }
      }
      next();
    } catch (err) {
      next();
    }
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      const userId = socket.user.id || socket.user._id;
      const role = socket.user.role;

      // Join individual user room
      socket.join(`user_${userId}`);

      // Join role room
      if (role) {
        socket.join(`role_${role}`);
      }
    }

    // Public live updates room
    socket.join('public_transparency');

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

const emitToUser = (userId, event, data) => {
  if (io && userId) {
    io.to(`user_${userId.toString()}`).emit(event, data);
  }
};

const emitToRole = (role, event, data) => {
  if (io && role) {
    io.to(`role_${role}`).emit(event, data);
  }
};

const broadcast = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  emitToRole,
  broadcast
};
