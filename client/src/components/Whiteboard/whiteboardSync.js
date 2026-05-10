/**
 * whiteboardSync — connects a Fabric.js canvas to Socket.io
 * so all participants see each other's strokes in real time.
 *
 * Called AFTER:
 *   - Fabric canvas is fully initialized
 *   - socket is connected
 *   - room:join has already been emitted by MeetingRoom.jsx
 *
 * So we can safely request state immediately — the socket is already
 * in the room channel by the time this function is called.
 */
export const setupWhiteboardSync = (canvas, socket, roomId) => {
  if (!canvas || !socket) return () => {};

  let saveTimer = null;

  // ── Emit local strokes ─────────────────────────────────────────────────────
  const handlePathCreated = (e) => {
    const pathData = e.path.toJSON();
    socket.emit('whiteboard:draw', { roomId, stroke: pathData });

    // Debounce full save: 2 s after last stroke
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      socket.emit('whiteboard:save', {
        roomId,
        data: JSON.stringify(canvas.toJSON()),
      });
    }, 2000);
  };

  canvas.on('path:created', handlePathCreated);

  // ── Apply remote strokes ───────────────────────────────────────────────────
  const handleRemoteStroke = ({ stroke }) => {
    import('fabric').then(({ fabric }) => {
      fabric.Path.fromObject(stroke, (path) => {
        path.selectable = false;
        path.evented    = false;
        canvas.add(path);
        canvas.renderAll();
      });
    });
  };

  // ── Remote clear ───────────────────────────────────────────────────────────
  const handleRemoteClear = () => {
    canvas.clear();
    canvas.setBackgroundColor('#ffffff', canvas.renderAll.bind(canvas));
  };

  // ── Receive full state snapshot from an existing participant ──────────────
  const handleRemoteState = ({ data }) => {
    if (!data) return;
    canvas.loadFromJSON(data, canvas.renderAll.bind(canvas));
  };

  // ── Respond when a newly joined user requests current canvas state ─────────
  const handleStateRequested = ({ fromSocketId }) => {
    socket.emit('whiteboard:send-state', {
      targetSocketId: fromSocketId,
      data:           JSON.stringify(canvas.toJSON()),
    });
  };

  socket.on('whiteboard:draw',            handleRemoteStroke);
  socket.on('whiteboard:clear',           handleRemoteClear);
  socket.on('whiteboard:state',           handleRemoteState);
  socket.on('whiteboard:state-requested', handleStateRequested);

  // ✅ room:join already fired in MeetingRoom.jsx before Canvas mounted,
  // so the socket IS in the room channel — request state immediately.
  socket.emit('whiteboard:request-state', { roomId });

  // ── Cleanup ────────────────────────────────────────────────────────────────
  return () => {
    clearTimeout(saveTimer);
    canvas.off('path:created', handlePathCreated);
    socket.off('whiteboard:draw',            handleRemoteStroke);
    socket.off('whiteboard:clear',           handleRemoteClear);
    socket.off('whiteboard:state',           handleRemoteState);
    socket.off('whiteboard:state-requested', handleStateRequested);
  };
};