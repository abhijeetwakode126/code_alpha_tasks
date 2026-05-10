import VideoTile from './VideoTile';
import { useAuth } from '../../context/AuthContext';
import { useRoom } from '../../context/RoomContext';

/**
 * VideoGrid — lays out all participant video tiles in a responsive grid.
 *
 * Grid columns adapt to the number of participants:
 *   1 person  → single centered tile
 *   2 people  → 2 columns
 *   3–4 people → 2 columns
 *   5+ people  → 3 columns
 *
 * Props:
 *   localStream   : MediaStream from the current user's camera
 *   remoteStreams  : { [socketId]: MediaStream }
 *   videoEnabled  : boolean — local camera state
 *   audioEnabled  : boolean — local mic state
 */
export default function VideoGrid({
  localStream,
  remoteStreams,
  videoEnabled,
  audioEnabled,
}) {
  const { user }         = useAuth();
  const { participants } = useRoom();

  const remoteEntries = Object.entries(remoteStreams);
  const total         = 1 + remoteEntries.length;

  const gridClass =
    total === 1 ? 'grid-cols-1 max-w-xl mx-auto'
    : total <= 4 ? 'grid-cols-2'
    : 'grid-cols-3';

  return (
    <div className={`flex-1 grid ${gridClass} gap-3 p-4 auto-rows-fr overflow-hidden`}>

      {/* Local tile — always first */}
      <VideoTile
        stream={localStream}
        user={user}
        muted
        isLocal
        videoEnabled={videoEnabled}
        audioEnabled={audioEnabled}
      />

      {/* Remote tiles */}
      {remoteEntries.map(([socketId, stream]) => {
        const participant = participants.find((p) => p.socketId === socketId);

        return (
          <VideoTile
            key={socketId}
            stream={stream}
            user={participant?.user}
            audioEnabled
            videoEnabled
          />
        );
      })}
    </div>
  );
}