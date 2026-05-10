const { Server } = require('socket.io');
const { verifyAccessToken } = require('../services/jwtService');
const User = require('../models/User');

const roomHandler       = require('./roomHandler');
const signalingHandler  = require('./signalingHandler');
const chatHandler       = require('./chatHandler');
const whiteboardHandler = require('./whiteboardHandler');
const fileHandler       = require('./fileHandler');

let io;

/**
 * initSocket — attaches Socket.io to the HTTP server,
 * configures authentication middleware, and registers all event handlers.
 */
const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin:      process.env.CLIENT_URL || 'http://localhost:5173',
      methods:     ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout:  60000,
    pingInterval: 25000,
  });

  // ── JWT Auth Middleware ────────────────────────────────────────────────────
  // Runs before every connection is accepted.
  // Attaches the user document to socket.user.
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token;

      if (!token) return next(new Error('Authentication required'));

      const decoded = verifyAccessToken(token);

      const user = await User.findById(decoded.id).select(
        'name email avatar status'
      );
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  // ── Connection ─────────────────────────────────────────────────────────────
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.user.name} (${socket.id})`);

    // Register feature-specific event handlers
    roomHandler(io, socket);
    signalingHandler(io, socket);
    chatHandler(io, socket);
    whiteboardHandler(io, socket);
    fileHandler(io, socket);

    socket.on('disconnect', (reason) => {
      console.log(`❌ Socket disconnected: ${socket.user.name} — ${reason}`);
    });

    socket.on('error', (err) => {
      console.error(`Socket error (${socket.user.name}):`, err.message);
    });
  });

  return io;
};

/**
 * getIO — returns the Socket.io instance for use outside this module.
 * Throws if called before initSocket().
 */
const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };