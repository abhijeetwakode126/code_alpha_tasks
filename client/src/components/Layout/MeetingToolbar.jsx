import { useRoom } from '../../context/RoomContext';

const TABS = [
  { id: 'video',      label: 'Video' },
  { id: 'whiteboard', label: 'Whiteboard' },
  { id: 'files',      label: 'Files' },
];

/**
 * MeetingToolbar — top bar inside the meeting room.
 *
 * Left side  : tab switcher (Video / Whiteboard / Files)
 * Right side : media controls (mute, camera, screen share, end call)
 *
 * Props:
 *   videoEnabled     : boolean
 *   audioEnabled     : boolean
 *   isSharingScreen  : boolean
 *   onToggleVideo()
 *   onToggleAudio()
 *   onScreenShare()
 *   onEndCall()
 */
export default function MeetingToolbar({
  videoEnabled,
  audioEnabled,
  isSharingScreen,
  onToggleVideo,
  onToggleAudio,
  onScreenShare,
  onEndCall,
}) {
  const { activeTab, setActiveTab } = useRoom();

  return (
    <div className="h-12 bg-white border-b border-gray-100 flex items-center
                    px-4 gap-3 shrink-0">

      {/* Tab switcher */}
      <div className="flex gap-0.5 bg-gray-100 rounded-xl p-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all
                        ${activeTab === tab.id
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Media controls — pushed to the right */}
      <div className="ml-auto flex items-center gap-2">

        {/* Microphone toggle */}
        <button
          onClick={onToggleAudio}
          title={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
          className={`w-8 h-8 rounded-xl border text-xs flex items-center
                      justify-center transition-all
                      ${audioEnabled
                        ? 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        : 'border-red-200 bg-red-50 text-red-500'}`}
        >
          {audioEnabled ? '🎙' : '🔇'}
        </button>

        {/* Camera toggle */}
        <button
          onClick={onToggleVideo}
          title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
          className={`w-8 h-8 rounded-xl border text-xs flex items-center
                      justify-center transition-all
                      ${videoEnabled
                        ? 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        : 'border-red-200 bg-red-50 text-red-500'}`}
        >
          {videoEnabled ? '📹' : '🚫'}
        </button>

        {/* Screen share toggle */}
        <button
          onClick={onScreenShare}
          title={isSharingScreen ? 'Stop sharing' : 'Share screen'}
          className={`w-8 h-8 rounded-xl border text-xs flex items-center
                      justify-center transition-all
                      ${isSharingScreen
                        ? 'border-brand-400 bg-brand-50 text-brand-600'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          🖥
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* End call */}
        <button
          onClick={onEndCall}
          className="px-3 h-8 bg-red-500 hover:bg-red-600 text-white text-xs
                     font-medium rounded-xl transition-colors"
        >
          End call
        </button>
      </div>
    </div>
  );
}