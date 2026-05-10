/**
 * signalingHandler — relays WebRTC signaling messages between peers.
 *
 * The server never inspects the offer/answer/ICE payloads — it simply
 * forwards them to the correct target socket. All video/audio travels
 * peer-to-peer after the handshake is complete.
 *
 * Events received from client:
 *   webrtc:offer            { targetSocketId, offer, roomId }
 *   webrtc:answer           { targetSocketId, answer }
 *   webrtc:ice-candidate    { targetSocketId, candidate }
 *   webrtc:screen-share-start  { roomId }
 *   webrtc:screen-share-stop   { roomId }
 *   webrtc:media-state      { roomId, video, audio }
 *
 * Events emitted to target clients:
 *   webrtc:offer            { offer, fromSocketId, fromUser }
 *   webrtc:answer           { answer, fromSocketId }
 *   webrtc:ice-candidate    { candidate, fromSocketId }
 *   webrtc:screen-share-start  { fromSocketId, fromUser }
 *   webrtc:screen-share-stop   { fromSocketId }
 *   webrtc:media-state      { fromSocketId, video, audio }
 */
module.exports = (io, socket) => {

  // ── Offer (initiator → receiver) ──────────────────────────────────────────
  socket.on('webrtc:offer', ({ targetSocketId, offer, roomId }) => {
    io.to(targetSocketId).emit('webrtc:offer', {
      offer,
      fromSocketId: socket.id,
      fromUser: {
        _id:    socket.user._id,
        name:   socket.user.name,
        avatar: socket.user.avatar,
      },
    });
  });

  // ── Answer (receiver → initiator) ─────────────────────────────────────────
  socket.on('webrtc:answer', ({ targetSocketId, answer }) => {
    io.to(targetSocketId).emit('webrtc:answer', {
      answer,
      fromSocketId: socket.id,
    });
  });

  // ── ICE Candidate (both directions) ───────────────────────────────────────
  socket.on('webrtc:ice-candidate', ({ targetSocketId, candidate }) => {
    io.to(targetSocketId).emit('webrtc:ice-candidate', {
      candidate,
      fromSocketId: socket.id,
    });
  });

  // ── Screen share started ───────────────────────────────────────────────────
  socket.on('webrtc:screen-share-start', ({ roomId }) => {
    socket.to(roomId).emit('webrtc:screen-share-start', {
      fromSocketId: socket.id,
      fromUser: {
        _id:  socket.user._id,
        name: socket.user.name,
      },
    });
  });

  // ── Screen share stopped ───────────────────────────────────────────────────
  socket.on('webrtc:screen-share-stop', ({ roomId }) => {
    socket.to(roomId).emit('webrtc:screen-share-stop', {
      fromSocketId: socket.id,
    });
  });

  // ── Camera / microphone state changed ─────────────────────────────────────
  // Lets other participants update the UI (e.g. show mute icon)
  socket.on('webrtc:media-state', ({ roomId, video, audio }) => {
    socket.to(roomId).emit('webrtc:media-state', {
      fromSocketId: socket.id,
      video,
      audio,
    });
  });
};