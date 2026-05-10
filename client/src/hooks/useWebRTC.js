import { useRef, useState, useCallback, useEffect } from 'react';
import SimplePeer from 'simple-peer';
import { getIceServers } from '../utils/peerConfig';

export default function useWebRTC({ socket, localStream, roomId }) {
  const peersRef                         = useRef({});
  const [remoteStreams, setRemoteStreams] = useState({});
  const [iceServers,    setIceServers]   = useState(null);

  // ── Fetch ICE servers once ─────────────────────────────────────────────────
  useEffect(() => {
    getIceServers()
      .then(setIceServers)
      .catch(() => {
        setIceServers([
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ]);
      });
  }, []);

  // ── removePeer ─────────────────────────────────────────────────────────────
  const removePeer = useCallback((socketId) => {
    if (peersRef.current[socketId]) {
      try { peersRef.current[socketId].destroy(); } catch (_) {}
      delete peersRef.current[socketId];
    }
    setRemoteStreams((prev) => {
      const next = { ...prev };
      delete next[socketId];
      return next;
    });
  }, []);

  // ── createPeer ─────────────────────────────────────────────────────────────
  const createPeer = useCallback(
    (targetSocketId, initiator, stream) => {
      // Destroy existing peer before recreating
      if (peersRef.current[targetSocketId]) {
        try { peersRef.current[targetSocketId].destroy(); } catch (_) {}
        delete peersRef.current[targetSocketId];
      }

      const peer = new SimplePeer({
        initiator,
        stream,
        trickle: true,
        config: {
          iceServers: iceServers || [{ urls: 'stun:stun.l.google.com:19302' }],
        },
      });

      peer.on('signal', (signalData) => {
        if (!socket) return;

        if (signalData.type === 'offer') {
          socket.emit('webrtc:offer', {
            targetSocketId,
            offer: signalData,
            roomId,
          });
        } else if (signalData.type === 'answer') {
          socket.emit('webrtc:answer', {
            targetSocketId,
            answer: signalData,
          });
        } else {
          socket.emit('webrtc:ice-candidate', {
            targetSocketId,
            candidate: signalData,
          });
        }
      });

      peer.on('stream', (remoteStream) => {
        setRemoteStreams((prev) => ({
          ...prev,
          [targetSocketId]: remoteStream,
        }));
      });

      peer.on('close', () => removePeer(targetSocketId));

      peer.on('error', (err) => {
        console.warn(`Peer error (${targetSocketId}):`, err.message);
        removePeer(targetSocketId);
      });

      peersRef.current[targetSocketId] = peer;
      return peer;
    },
    [socket, roomId, iceServers, removePeer]
  );

  // ── destroyAll ─────────────────────────────────────────────────────────────
  const destroyAll = useCallback(() => {
    Object.values(peersRef.current).forEach((peer) => {
      try { peer.destroy(); } catch (_) {}
    });
    peersRef.current = {};
    setRemoteStreams({});
  }, []);

  // ── Socket event listeners ─────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || !localStream || !iceServers) return;

    // When we first join, server sends us the list of existing participants
    // We initiate connections TO each of them
    const handleParticipants = ({ participants }) => {
      participants.forEach(({ socketId }) => {
        if (socketId && socketId !== socket.id) {
          createPeer(socketId, true, localStream);
        }
      });
    };

    // A new user joined AFTER us — they will initiate, we wait for their offer
    // (nothing needed here — handleOffer below handles it)
    const handleUserJoined = ({ socketId }) => {
      if (!socketId || socketId === socket.id) return;
      // We are the existing user, new user will send us an offer
      // Just ensure we don't have a stale peer
      if (peersRef.current[socketId]) {
        removePeer(socketId);
      }
    };

    // Incoming offer from a new user who just joined
    const handleOffer = ({ offer, fromSocketId }) => {
      if (!fromSocketId) return;
      const peer = createPeer(fromSocketId, false, localStream);
      peer.signal(offer);
    };

    const handleAnswer = ({ answer, fromSocketId }) => {
      peersRef.current[fromSocketId]?.signal(answer);
    };

    const handleICE = ({ candidate, fromSocketId }) => {
      peersRef.current[fromSocketId]?.signal(candidate);
    };

    const handleUserLeft = ({ socketId }) => removePeer(socketId);

    socket.on('room:participants',    handleParticipants);
    socket.on('room:user-joined',     handleUserJoined);
    socket.on('webrtc:offer',         handleOffer);
    socket.on('webrtc:answer',        handleAnswer);
    socket.on('webrtc:ice-candidate', handleICE);
    socket.on('room:user-left',       handleUserLeft);

    return () => {
      socket.off('room:participants',    handleParticipants);
      socket.off('room:user-joined',     handleUserJoined);
      socket.off('webrtc:offer',         handleOffer);
      socket.off('webrtc:answer',        handleAnswer);
      socket.off('webrtc:ice-candidate', handleICE);
      socket.off('room:user-left',       handleUserLeft);
    };
  }, [socket, localStream, iceServers, createPeer, removePeer]);

  return { remoteStreams, createPeer, removePeer, destroyAll };
}