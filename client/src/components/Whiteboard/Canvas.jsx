import { useRef, useState, useEffect, useCallback } from 'react';
import { useSocket } from '../../context/SocketContext';
import { useRoom }   from '../../context/RoomContext';
import Toolbar from './Toolbar';
import { setupWhiteboardSync } from './whiteboardSync';

/**
 * Canvas — Fabric.js whiteboard with real-time sync and canvas stream sharing.
 *
 * Key fixes vs previous version:
 *  1. Does NOT emit room:join — MeetingRoom.jsx already does this.
 *  2. Fabric init and sync setup are split into two effects so they
 *     don't race each other.
 *  3. Exposes captureStream() so MeetingRoom can share the canvas
 *     as a live video track during the call.
 */
export default function Canvas({ onStreamReady }) {
  const canvasRef      = useRef(null);
  const fabricRef      = useRef(null);
  const syncCleanupRef = useRef(null);
  const { socket }     = useSocket();
  const { room }       = useRoom();

  const [activeTool,      setActiveTool]      = useState('pen');
  const [activeColor,     setActiveColor]     = useState('#1a1a1a');
  const [brushSize,       setBrushSize]       = useState(4);
  const [isSharingCanvas, setIsSharingCanvas] = useState(false);

  // ── Initialize Fabric.js canvas once on mount ─────────────────────────────
  useEffect(() => {
    import('fabric').then(({ fabric }) => {
      const parent = canvasRef.current?.parentElement;
      if (!parent || fabricRef.current) return;

      const fc = new fabric.Canvas(canvasRef.current, {
        isDrawingMode:   true,
        backgroundColor: '#ffffff',
        width:           parent.offsetWidth,
        height:          parent.offsetHeight,
      });

      fc.freeDrawingBrush.color = '#1a1a1a';
      fc.freeDrawingBrush.width = 4;
      fabricRef.current = fc;
    });

    return () => {
      syncCleanupRef.current?.();
      syncCleanupRef.current = null;
      if (fabricRef.current) {
        fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
  }, []); // runs once only

  // ── Start whiteboard sync once socket + room + fabric are all ready ───────
  // room:join is NOT emitted here — MeetingRoom.jsx already emits it.
  // We only need to register socket listeners and request current state.
  useEffect(() => {
    if (!socket || !room?.roomId || !fabricRef.current) return;
    if (syncCleanupRef.current) return; // already running

    syncCleanupRef.current = setupWhiteboardSync(
      fabricRef.current,
      socket,
      room.roomId
    );
  }, [socket, room?.roomId]);

  // ── Retry sync setup if Fabric wasn't ready on first socket/room change ───
  useEffect(() => {
    if (!socket || !room?.roomId) return;

    const interval = setInterval(() => {
      if (fabricRef.current && !syncCleanupRef.current) {
        syncCleanupRef.current = setupWhiteboardSync(
          fabricRef.current,
          socket,
          room.roomId
        );
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [socket, room?.roomId]);

  // ── Sync tool/color/size to Fabric canvas whenever they change ────────────
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    if (activeTool === 'pen') {
      canvas.isDrawingMode          = true;
      canvas.freeDrawingBrush.color = activeColor;
      canvas.freeDrawingBrush.width = brushSize;
    } else if (activeTool === 'eraser') {
      canvas.isDrawingMode          = true;
      canvas.freeDrawingBrush.color = '#ffffff';
      canvas.freeDrawingBrush.width = brushSize * 5;
    } else if (activeTool === 'select') {
      canvas.isDrawingMode = false;
    }

    canvas.renderAll();
  }, [activeTool, activeColor, brushSize]);

  // ── Clear handler ──────────────────────────────────────────────────────────
  const handleClear = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.clear();
    canvas.setBackgroundColor('#ffffff', canvas.renderAll.bind(canvas));
    socket?.emit('whiteboard:clear', { roomId: room?.roomId });
  }, [socket, room]);

  // ── Share canvas as live video stream ─────────────────────────────────────
  // Captures the raw <canvas> element as a MediaStream and passes it up
  // to MeetingRoom so it can be sent via WebRTC like a screen share.
  const handleShareCanvas = useCallback(() => {
    const rawCanvas = canvasRef.current?.getElement?.() ?? canvasRef.current;
    if (!rawCanvas) return;

    if (isSharingCanvas) {
      // Stop sharing
      setIsSharingCanvas(false);
      onStreamReady?.(null); // signal parent to stop
      socket?.emit('webrtc:screen-share-stop', { roomId: room?.roomId });
      return;
    }

    try {
      // captureStream(frameRate) — supported in Chrome/Edge/Firefox
      const stream = rawCanvas.captureStream(30);
      setIsSharingCanvas(true);
      onStreamReady?.(stream); // pass stream to MeetingRoom
      socket?.emit('webrtc:screen-share-start', {
        roomId:   room?.roomId,
        fromUser: { name: 'Whiteboard' },
      });
    } catch (err) {
      console.error('Canvas capture failed:', err.message);
      alert('Your browser does not support canvas stream capture.');
    }
  }, [isSharingCanvas, onStreamReady, socket, room]);

  // ── Resize handler ─────────────────────────────────────────────────────────
  useEffect(() => {
    const handleResize = () => {
      const canvas = fabricRef.current;
      const parent = canvasRef.current?.parentElement;
      if (!canvas || !parent) return;
      canvas.setWidth(parent.offsetWidth);
      canvas.setHeight(parent.offsetHeight);
      canvas.renderAll();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white">
      <Toolbar
        activeTool={activeTool}         setActiveTool={setActiveTool}
        activeColor={activeColor}       setActiveColor={setActiveColor}
        brushSize={brushSize}           setBrushSize={setBrushSize}
        onClear={handleClear}
        onShareCanvas={handleShareCanvas}
        isSharingCanvas={isSharingCanvas}
      />
      <div className="flex-1 relative overflow-hidden cursor-crosshair">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}