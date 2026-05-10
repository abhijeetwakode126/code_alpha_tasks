import { useRef, useEffect } from 'react';

/**
 * ScreenShare — displays a screen share stream in full panel mode.
 *
 * Shown when either:
 *   - The local user is sharing their screen (isSharingScreen = true)
 *   - A remote participant is sharing their screen (remoteScreenStream exists)
 *
 * Props:
 *   stream      : MediaStream from getDisplayMedia() or a remote screen track
 *   sharerName  : display name of who is sharing ("You" or the remote user's name)
 */
export default function ScreenShare({ stream, sharerName }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="flex-1 flex flex-col bg-gray-950 gap-2 p-3 overflow-hidden">

      {/* Header bar */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          <span className="text-xs text-gray-400 font-medium">
            {sharerName} is sharing their screen
          </span>
        </span>
      </div>

      {/* Screen video */}
      <div className="flex-1 rounded-xl overflow-hidden bg-black border border-gray-800">
        {stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-sm text-gray-500">Waiting for screen share…</p>
          </div>
        )}
      </div>
    </div>
  );
}