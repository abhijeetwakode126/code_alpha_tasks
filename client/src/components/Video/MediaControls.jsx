/**
 * MediaControls — floating control bar rendered inside the dark video area.
 *
 * Used as a secondary control set within the video panel itself
 * (distinct from the top MeetingToolbar which controls tabs too).
 *
 * Props:
 *   videoEnabled     : boolean
 *   audioEnabled     : boolean
 *   isSharingScreen  : boolean
 *   onToggleVideo()
 *   onToggleAudio()
 *   onScreenShare()
 */
export default function MediaControls({
  videoEnabled,
  audioEnabled,
  isSharingScreen,
  onToggleVideo,
  onToggleAudio,
  onScreenShare,
}) {
  const btnBase = `w-11 h-11 rounded-full flex items-center justify-center
                   text-sm transition-all duration-150 focus:outline-none
                   focus:ring-2 focus:ring-white/30`;

  return (
    <div className="flex items-center justify-center gap-4 py-3
                    bg-gray-900/80 backdrop-blur-sm border-t border-gray-800">

      {/* Microphone */}
      <button
        onClick={onToggleAudio}
        title={audioEnabled ? 'Mute' : 'Unmute'}
        className={`${btnBase} ${
          audioEnabled
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
      >
        {audioEnabled ? '🎙' : '🔇'}
      </button>

      {/* Camera */}
      <button
        onClick={onToggleVideo}
        title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
        className={`${btnBase} ${
          videoEnabled
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
      >
        {videoEnabled ? '📹' : '🚫'}
      </button>

      {/* Screen share */}
      <button
        onClick={onScreenShare}
        title={isSharingScreen ? 'Stop sharing' : 'Share screen'}
        className={`${btnBase} ${
          isSharingScreen
            ? 'bg-brand-400 hover:bg-brand-600 text-white'
            : 'bg-gray-700 hover:bg-gray-600 text-white'
        }`}
      >
        🖥
      </button>
    </div>
  );
}