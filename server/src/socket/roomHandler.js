const Room = require('../models/Room');

/**
 * roomHandler — manages join/leave events and presence broadcasting.
 *
 * Events received from client:
 *   room:join   { roomId }
 *   room:leave  { roomId }
 *
 * Events emitted to clients:
 *   room:user-joined   { user, socketId }      → everyone else in the room
 *   room:user-left     { socketId, userId }    → everyone else in the room
 *   room:participants  { participants[] }       → the joining socket only
 *   error              { message }             → the joining socket only
 */
module.exports = (io, socket) => {

  // ── room:join ──────────────────────────────────────────────────────────────
  socket.on('room:join', async ({ roomId }) => {
    try {
      const room = await Room.findOne({ roomId, isActive: true });
      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      // Subscribe to the Socket.io room channel
      socket.join(roomId);
      socket.currentRoom = roomId;

      // Tell everyone else a new user just arrived
      socket.to(roomId).emit('room:user-joined', {
        user: {
          _id:    socket.user._id,
          name:   socket.user.name,
          avatar: socket.user.avatar,
        },
        socketId: socket.id,
      });

      // Send the new user the list of everyone currently connected
      const socketsInRoom = await io.in(roomId).fetchSockets();
      const participants  = socketsInRoom
        .filter((s) => s.id !== socket.id)
        .map((s) => ({
          socketId: s.id,
          user: s.user
            ? {
                _id:    s.user._id,
                name:   s.user.name,
                avatar: s.user.avatar,
              }
            : null,
        }));

      socket.emit('room:participants', { participants });
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  // ── room:leave ─────────────────────────────────────────────────────────────
  socket.on('room:leave', ({ roomId }) => {
    socket.leave(roomId);
    socket.to(roomId).emit('room:user-left', {
      socketId: socket.id,
      userId:   socket.user._id,
    });
    socket.currentRoom = null;
  });

  // ── Auto-leave on disconnect ───────────────────────────────────────────────
  socket.on('disconnect', () => {
    if (socket.currentRoom) {
      socket.to(socket.currentRoom).emit('room:user-left', {
        socketId: socket.id,
        userId:   socket.user._id,
      });
    }
  });
};