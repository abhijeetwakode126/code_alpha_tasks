const Room = require('../models/Room');

/**
 * whiteboardHandler — syncs real-time drawing between all participants.
 *
 * How it works:
 *   1. When a user draws a stroke, the client emits whiteboard:draw.
 *   2. The server relays it to everyone else in the room instantly.
 *   3. After 2 seconds of inactivity, the client emits whiteboard:save
 *      to persist the full canvas JSON to MongoDB.
 *   4. When a new user joins mid-session, they emit whiteboard:request-state.
 *      An existing participant responds with the current canvas data.
 *
 * Events received from client:
 *   whiteboard:draw             { roomId, stroke }
 *   whiteboard:clear            { roomId }
 *   whiteboard:save             { roomId, data }
 *   whiteboard:request-state    { roomId }
 *   whiteboard:send-state       { targetSocketId, data }
 *
 * Events emitted to clients:
 *   whiteboard:draw             { stroke, fromUser }       → others in room
 *   whiteboard:clear            { clearedBy }              → others in room
 *   whiteboard:state-requested  { fromSocketId }           → others in room
 *   whiteboard:state            { data }                   → requesting socket
 */
module.exports = (io, socket) => {

  // ── whiteboard:draw ────────────────────────────────────────────────────────
  // Relay a single Fabric.js path object to all other participants
  socket.on('whiteboard:draw', ({ roomId, stroke }) => {
    socket.to(roomId).emit('whiteboard:draw', {
      stroke,
      fromUser: {
        _id:  socket.user._id,
        name: socket.user.name,
      },
    });
  });

  // ── whiteboard:clear ───────────────────────────────────────────────────────
  // Tell all other participants to wipe their canvas
  socket.on('whiteboard:clear', ({ roomId }) => {
    socket.to(roomId).emit('whiteboard:clear', {
      clearedBy: socket.user.name,
    });
  });

  // ── whiteboard:save ────────────────────────────────────────────────────────
  // Persist the full canvas JSON state to MongoDB (debounced on the client)
  socket.on('whiteboard:save', async ({ roomId, data }) => {
    try {
      await Room.findOneAndUpdate(
        { roomId },
        { whiteboardData: data }
      );
    } catch (err) {
      console.error('Whiteboard save error:', err.message);
    }
  });

  // ── whiteboard:request-state ───────────────────────────────────────────────
  // A newly joined user asks existing participants for the current canvas
  socket.on('whiteboard:request-state', ({ roomId }) => {
    // Broadcast to everyone else — the first to respond wins
    socket.to(roomId).emit('whiteboard:state-requested', {
      fromSocketId: socket.id,
    });
  });

  // ── whiteboard:send-state ──────────────────────────────────────────────────
  // An existing participant sends their canvas snapshot to the requesting socket
  socket.on('whiteboard:send-state', ({ targetSocketId, data }) => {
    io.to(targetSocketId).emit('whiteboard:state', { data });
  });
};