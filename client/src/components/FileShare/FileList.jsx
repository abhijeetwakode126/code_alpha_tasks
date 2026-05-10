import { useState, useEffect } from 'react';
import { useSocket }     from '../../context/SocketContext';
import { useRoom }       from '../../context/RoomContext';
import { getRoomFiles }  from '../../services/fileService';
import FileItem          from './FileItem';
import FileUpload        from './FileUpload';

/**
 * FileList — full file sharing panel shown in the Files tab.
 *
 * Responsibilities:
 *   - Load existing files from the REST API on mount
 *   - Listen for new file:shared socket events from other participants
 *   - Render the FileUpload drop zone at the top
 *   - Render each shared file as a FileItem row
 */
export default function FileList() {
  const { socket }  = useSocket();
  const { room }    = useRoom();

  const [files,   setFiles]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  // ── Load existing files on mount ───────────────────────────────────────────
  useEffect(() => {
    if (!room) return;

    getRoomFiles(room.roomId)
      .then(({ data }) => setFiles(data.files))
      .catch(() => setError('Could not load files.'))
      .finally(() => setLoading(false));
  }, [room]);

  // ── Real-time: new file shared by another participant ──────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleNewFile = ({ file }) => {
      setFiles((prev) => {
        // Avoid duplicates (uploader already added via onUploaded)
        const exists = prev.find((f) => f._id === file._id);
        if (exists) return prev;
        return [file, ...prev];
      });
    };

    socket.on('file:shared', handleNewFile);
    return () => socket.off('file:shared', handleNewFile);
  }, [socket]);

  // ── Called after a successful upload ──────────────────────────────────────
  const handleUploaded = (file) => {
    setFiles((prev) => [file, ...prev]);
  };

  // ── Called after a file is deleted ────────────────────────────────────────
  const handleDeleted = (fileId) => {
    setFiles((prev) => prev.filter((f) => f._id !== fileId));
  };

  return (
    <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto scrollbar-thin">

      {/* Upload area */}
      <FileUpload onUploaded={handleUploaded} />

      {/* Divider */}
      {files.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-[11px] text-gray-400 font-medium">
            {files.length} file{files.length !== 1 ? 's' : ''} shared
          </span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>
      )}

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-brand-400 border-t-transparent
                          rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <p className="text-xs text-red-400 text-center py-4">{error}</p>
      )}

      {!loading && !error && files.length === 0 && (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">📂</p>
          <p className="text-sm text-gray-400">No files shared yet</p>
          <p className="text-xs text-gray-300 mt-1">
            Upload a file above to share it with everyone
          </p>
        </div>
      )}

      {/* File list */}
      {!loading && files.length > 0 && (
        <div className="space-y-2">
          {files.map((file) => (
            <FileItem
              key={file._id}
              file={file}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}