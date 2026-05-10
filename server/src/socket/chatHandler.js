const Message = require('../models/Message');
const Room    = require('../models/Room');
const { encrypt } = require('../services/encryptionService');

/**
 * chatHandler — handles real-time chat messaging and typing indicators.
 *
 * Security model:
 *   - Message content is AES-256 encrypted before being stored in MongoDB.
 *   - The decrypted (plain) content is broadcast in real-time to room members.
 *   - When messages are fetched from the REST API (/api/rooms/:id/messages),
 *     the roomController decrypts them server-side before sending.
 *
 * Events received from client:
 *   chat:message  { roomId, content }
 *   chat:typing   { roomId, isTyping }
 *
 * Events emitted to clients:
 *   chat:message  { _id, content, sender, type, createdAt }  → whole room
 *   chat:typing   { userId, name, isTyping }                 → others in room
 */
module.exports = (io, socket) => {

  // ── chat:message ───────────────────────────────────────────────────────────
  socket.on('chat:message', async ({ roomId, content }) => {
    try {
      if (!content?.trim()) return;

      const room = await Room.findOne({ roomId });
      if (!room) return socket.emit('error', { message: 'Room not found' });

      // Persist encrypted copy to MongoDB
      const encrypted = encrypt(content.trim());
      const message   = await Message.create({
        room:    room._id,
        sender:  socket.user._id,
        content: encrypted,
        type:    'text',
      });

      await message.populate('sender', 'name avatar');

      // Broadcast plain-text to all clients currently in the room
      // (including the sender so they can confirm delivery)
      io.to(roomId).emit('chat:message', {
        _id:       message._id,
        content:   content.trim(), // plain text for real-time display
        sender:    message.sender,
        type:      'text',
        createdAt: message.createdAt,
      });
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  // ── chat:typing ────────────────────────────────────────────────────────────
  // Broadcasts typing status to everyone else in the room (not the sender)
  socket.on('chat:typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('chat:typing', {
      userId:   socket.user._id,
      name:     socket.user.name,
      isTyping,
    });
  });
};