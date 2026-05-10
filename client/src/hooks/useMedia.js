import { useState, useRef, useCallback } from 'react';

/**
 * useMedia — manages the local user's camera, microphone, and screen share.
 *
 * Gracefully handles cases where camera/mic are unavailable (e.g. already
 * in use by another tab) — user still joins the room with avatar tile shown.
 */
export default function useMedia() {
  const [localStream,     setLocalStream]     = useState(null);
  const [videoEnabled,    setVideoEnabled]    = useState(false);
  const [audioEnabled,    setAudioEnabled]    = useState(false);
  const [screenStream,    setScreenStream]    = useState(null);
  const [isSharingScreen, setIsSharingScreen] = useState(false);

  const streamRef       = useRef(null);
  const screenStreamRef = useRef(null);

  // ── startMedia ─────────────────────────────────────────────────────────────
  // Tries video+audio first, then falls back to audio only, then no media.
  // Never throws — so the room always loads even if camera is unavailable.
  const startMedia = useCallback(async (video = true, audio = true) => {
    // 1. Try video + audio
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video, audio });
      streamRef.current = stream;
      setLocalStream(stream);
      setVideoEnabled(true);
      setAudioEnabled(true);
      return stream;
    } catch (err) {
      console.warn('Camera + mic failed:', err.message);
    }

    // 2. Try audio only (camera may be in use)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
      streamRef.current = stream;
      setLocalStream(stream);
      setVideoEnabled(false);
      setAudioEnabled(true);
      console.warn('Joined with audio only — camera unavailable');
      return stream;
    } catch (err) {
      console.warn('Audio also failed:', err.message);
    }

    // 3. No media available — join anyway with null stream
    // User will see their avatar tile, others will see avatar for this user
    console.warn('Joined without camera or mic');
    setLocalStream(null);
    setVideoEnabled(false);
    setAudioEnabled(false);
    return null;
  }, []);

  // ── stopMedia ──────────────────────────────────────────────────────────────
  const stopMedia = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setLocalStream(null);
  }, []);

  // ── toggleVideo ────────────────────────────────────────────────────────────
  const toggleVideo = useCallback(() => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setVideoEnabled(track.enabled);
    }
  }, []);

  // ── toggleAudio ────────────────────────────────────────────────────────────
  const toggleAudio = useCallback(() => {
    if (!streamRef.current) return;
    const track = streamRef.current.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setAudioEnabled(track.enabled);
    }
  }, []);

  // ── startScreenShare ───────────────────────────────────────────────────────
  const startScreenShare = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: false,
      });
      screenStreamRef.current = stream;
      setScreenStream(stream);
      setIsSharingScreen(true);
      stream.getVideoTracks()[0].onended = () => stopScreenShare();
      return stream;
    } catch (err) {
      console.error('Screen share error:', err);
      throw err;
    }
  }, []);

  // ── stopScreenShare ────────────────────────────────────────────────────────
  const stopScreenShare = useCallback(() => {
    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current = null;
    setScreenStream(null);
    setIsSharingScreen(false);
  }, []);

  return {
    localStream,
    videoEnabled,
    audioEnabled,
    screenStream,
    isSharingScreen,
    startMedia,
    stopMedia,
    toggleVideo,
    toggleAudio,
    startScreenShare,
    stopScreenShare,
  };
}