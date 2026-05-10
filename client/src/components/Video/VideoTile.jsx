import { useRef, useEffect } from 'react';
import { getInitials } from '../../utils/formatters';

/**
 * VideoTile — renders a single participant's video feed.
 *
 * Props:
 *   stream        : MediaStream (local or remote)
 *   user          : { name, avatar }
 *   muted         : mute the audio element (always true for local to prevent echo)
 *   isLocal       : true if this tile belongs to the current user
 *   audioEnabled  : whether the participant's mic is on
 *   videoEnabled  : whether the participant's camera is on
 */
export default function VideoTile({
  stream,
  user,
  muted       = false,
  isLocal     = false,
  audioEnabled = true,
  videoEnabled = true,
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative bg-gray-900 rounded-2xl overflow-hidden
                    aspect-video flex items-center justify-center">

      {/* Video element — shown when stream exists and camera is on */}
      {stream && videoEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted || isLocal}   // always mute local to prevent echo
          className="w-full h-full object-cover"
        />
      ) : (
        /* Avatar fallback when no stream or camera is off */
        <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center
                        justify-center text-white text-lg font-medium overflow-hidden">
          {user?.avatar
            ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            : getInitials(user?.name || 'User')}
        </div>
      )}

      {/* Name tag — bottom left */}
      <div className="absolute bottom-2 left-2.5 bg-black/60 backdrop-blur-sm
                      text-white text-[11px] font-medium px-2 py-0.5 rounded-lg">
        {isLocal ? 'You' : user?.name || 'Participant'}
      </div>

      {/* Mute indicator — bottom right */}
      {!audioEnabled && (
        <div className="absolute bottom-2 right-2.5 w-6 h-6 bg-red-500
                        rounded-full flex items-center justify-center text-[11px]">
          🔇
        </div>
      )}

      {/* "You" badge — top left for local tile */}
      {isLocal && (
        <div className="absolute top-2 left-2.5 bg-brand-400/80 text-white
                        text-[10px] font-medium px-2 py-0.5 rounded-lg">
          You
        </div>
      )}
    </div>
  );
}