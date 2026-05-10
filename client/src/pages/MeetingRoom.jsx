import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { RoomProvider, useRoom } from '../context/RoomContext';
import { useSocket } from '../context/SocketContext';
import { useAuth }   from '../context/AuthContext';

import useMedia   from '../hooks/useMedia';
import useWebRTC  from '../hooks/useWebRTC';

import { joinRoom, endRoom } from '../services/roomService';

import MeetingToolbar from '../components/Layout/MeetingToolbar';
import VideoGrid      from '../components/Video/VideoGrid';
import ScreenShare    from '../components/Video/ScreenShare';
import Canvas         from '../components/Whiteboard/Canvas';
import FileList       from '../components/FileShare/FileList';
import ChatPanel      from '../components/Chat/ChatPanel';

function MeetingRoomInner() {
  const { roomId }   = useParams();
  const navigate     = useNavigate();
  const { user }     = useAuth();
  const { socket }   = useSocket();

  const {
    room, setRoom,
    setParticipants, addParticipant, removeParticipant,
    activeTab,
  } = useRoom();

  const {
    localStream, videoEnabled, audioEnabled,
    screenStream, isSharingScreen,
    startMedia, stopMedia,
    toggleVideo, toggleAudio,
    startScreenShare, stopScreenShare,
  } = useMedia();

  const { remoteStreams, destroyAll } = useWebRTC({
    socket,
    localStream,
    roomId,
  });

  const [screenSharerName,   setScreenSharerName]   = useState('');
  const [remoteScreenStream, setRemoteScreenStream] = useState(null);
  const [canvasStream,       setCanvasStream]       = useState(null); // ✅ canvas share
  const [error,              setError]              = useState('');
  const [copied,             setCopied]             = useState(false);

  // ── Init: join room via REST, then start camera ───────────────────────────
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data } = await joinRoom(roomId);
        if (!mounted) return;

        setRoom(data.room);
        setParticipants(
          data.room.participants.map((p) => ({
            socketId: null,
            user:     p.user,
          }))
        );
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Failed to join room.');
        }
        return;
      }

      await startMedia();
    };

    init();

    return () => {
      mounted = false;
      stopMedia();
      destroyAll();
    };
  }, [roomId]);

  // ── Join socket room once room data is ready ──────────────────────────────
  // ✅ This is the ONE place room:join is emitted — Canvas.jsx does NOT emit it
  useEffect(() => {
    if (socket && room) {
      socket.emit('room:join', { roomId: room.roomId });
    }
  }, [socket, room]);

  // ── Socket presence + screen share events ────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handlers = {
      'room:participants': ({ participants }) => {
        setParticipants(participants);
      },
      'room:user-joined': (participant) => {
        addParticipant(participant);
      },
      'room:user-left': ({ socketId }) => {
        removeParticipant(socketId);
      },
      'webrtc:screen-share-start': ({ fromUser }) => {
        setScreenSharerName(fromUser?.name || 'Someone');
      },
      'webrtc:screen-share-stop': () => {
        setScreenSharerName('');
        setRemoteScreenStream(null);
      },
    };

    Object.entries(handlers).forEach(([event, fn]) => socket.on(event, fn));
    return () => {
      Object.entries(handlers).forEach(([event, fn]) => socket.off(event, fn));
    };
  }, [socket]);

  // ── Control handlers ───────────────────────────────────────────────────────
  const handleToggleVideo = () => {
    toggleVideo();
    socket?.emit('webrtc:media-state', {
      roomId, video: !videoEnabled, audio: audioEnabled,
    });
  };

  const handleToggleAudio = () => {
    toggleAudio();
    socket?.emit('webrtc:media-state', {
      roomId, video: videoEnabled, audio: !audioEnabled,
    });
  };

  const handleScreenShare = async () => {
    if (isSharingScreen) {
      stopScreenShare();
      socket?.emit('webrtc:screen-share-stop', { roomId });
    } else {
      try {
        await startScreenShare();
        socket?.emit('webrtc:screen-share-start', {
          roomId,
          fromUser: { name: user?.name },
        });
      } catch {
        // User cancelled or permission denied
      }
    }
  };

  // ✅ Called by Canvas when user clicks "Share canvas"
  // Stream is the live canvas MediaStream — treat it like a screen share
  const handleCanvasStreamReady = useCallback((stream) => {
    if (!stream) {
      // User stopped sharing canvas
      setCanvasStream(null);
      setScreenSharerName('');
      socket?.emit('webrtc:screen-share-stop', { roomId });
      return;
    }
    setCanvasStream(stream);
    setScreenSharerName('Whiteboard');
    // The stream is passed to VideoGrid / ScreenShare for display
  }, [socket, roomId]);

  const handleEndCall = async () => {
    socket?.emit('room:leave', { roomId });
    stopMedia();
    destroyAll();
    if (room?.host?._id === user?._id) {
      await endRoom(roomId).catch(() => {});
    }
    navigate('/dashboard');
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <p className="text-5xl mb-4">😕</p>
          <p className="text-red-500 font-medium mb-2">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-brand-600 underline hover:text-brand-800"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  // ✅ Show screen share area if: actual screen share OR canvas stream is active
  const activeShareStream = isSharingScreen ? screenStream : canvasStream ?? remoteScreenStream;
  const showScreenShare   = isSharingScreen || !!screenSharerName || !!canvasStream;
  const sharerLabel       = isSharingScreen ? 'You' : screenSharerName || 'Whiteboard';

  return (
    <div className="h-screen flex flex-col bg-gray-950 overflow-hidden">

      {/* Top toolbar */}
      <div className="bg-white shrink-0">
        <MeetingToolbar
          videoEnabled={videoEnabled}
          audioEnabled={audioEnabled}
          isSharingScreen={isSharingScreen}
          onToggleVideo={handleToggleVideo}
          onToggleAudio={handleToggleAudio}
          onScreenShare={handleScreenShare}
          onEndCall={handleEndCall}
        />

        {/* Invite link bar */}
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50
                        border-t border-gray-100 text-xs">
          <span className="text-gray-400">Invite link:</span>
          <span className="font-mono text-gray-600 truncate flex-1">
            {`${window.location.origin}/room/${roomId}`}
          </span>
          <button
            onClick={handleCopyLink}
            className="text-brand-600 font-medium hover:text-brand-800
                       transition-colors shrink-0"
          >
            {copied ? '✅ Copied!' : '📋 Copy link'}
          </button>
        </div>
      </div>

      {/* Content row */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex overflow-hidden">

          {/* Screen share or canvas share view */}
          {showScreenShare && (
            <ScreenShare
              stream={activeShareStream}
              sharerName={sharerLabel}
            />
          )}

          {activeTab === 'video' && !showScreenShare && (
            <VideoGrid
              localStream={localStream}
              remoteStreams={remoteStreams}
              videoEnabled={videoEnabled}
              audioEnabled={audioEnabled}
            />
          )}

          {/* ✅ Canvas gets onStreamReady so it can share itself as video */}
          {activeTab === 'whiteboard' && (
            <Canvas onStreamReady={handleCanvasStreamReady} />
          )}

          {activeTab === 'files' && (
            <div className="flex-1 bg-white flex flex-col overflow-hidden">
              <FileList />
            </div>
          )}
        </div>

        <ChatPanel />
      </div>
    </div>
  );
}

export default function MeetingRoom() {
  return (
    <RoomProvider>
      <MeetingRoomInner />
    </RoomProvider>
  );
}