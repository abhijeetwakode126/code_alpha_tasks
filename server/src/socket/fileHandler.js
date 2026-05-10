/**
 * fileHandler — notifies room participants when a new file is shared.
 *
 * How it works:
 *   1. Client uploads the file via REST POST /api/files/upload/:roomId.
 *   2. After the upload succeeds, the client emits file:shared with
 *      the file metadata returned by the REST API.
 *   3. This handler broadcasts the event to everyone else in the room
 *      so their file list updates in real-time without a page refresh.
 *
 * Events received from client:
 *   file:shared  { roomId, file }
 *
 * Events emitted to clients:
 *   file:shared  { file, sharedBy }  → all other participants in the room
 */
module.exports = (io, socket) => {

  socket.on('file:shared', ({ roomId, file }) => {
    // Notify everyone else — the uploader already has the file in their state
    socket.to(roomId).emit('file:shared', {
      file,
      sharedBy: {
        _id:    socket.user._id,
        name:   socket.user.name,
        avatar: socket.user.avatar,
      },
    });
  });
};