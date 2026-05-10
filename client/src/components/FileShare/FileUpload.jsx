import { useRef, useState } from 'react';
import { uploadFile }  from '../../services/fileService';
import { useSocket }   from '../../context/SocketContext';
import { useRoom }     from '../../context/RoomContext';

/**
 * FileUpload — drag-and-drop + click-to-browse file uploader.
 *
 * Flow:
 *   1. User drops or selects a file
 *   2. File is uploaded to Cloudinary via the REST API
 *   3. Server returns the file metadata
 *   4. We emit file:shared via socket so other participants see it instantly
 *   5. onUploaded() callback is called to update the parent file list
 *
 * Props:
 *   onUploaded : (file) => void — called with the new file object on success
 */
export default function FileUpload({ onUploaded }) {
  const { socket }   = useSocket();
  const { room }     = useRoom();
  const inputRef     = useRef(null);

  const [uploading,  setUploading]  = useState(false);
  const [progress,   setProgress]   = useState(0);
  const [error,      setError]      = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file || !room) return;

    setUploading(true);
    setError('');
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await uploadFile(room.roomId, formData, setProgress);

      // Notify all other participants in real-time
      socket?.emit('file:shared', {
        roomId: room.roomId,
        file:   data.file,
      });

      onUploaded(data.file);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true);  };
  const handleDragLeave = ()  => setIsDragging(false);

  return (
    <div>
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center
                    transition-all cursor-pointer
                    ${isDragging
                      ? 'border-brand-400 bg-brand-50'
                      : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'}
                    ${uploading ? 'pointer-events-none opacity-60' : ''}`}
      >
        <p className="text-2xl mb-2">📎</p>
        <p className="text-sm font-medium text-gray-600">
          {uploading
            ? `Uploading… ${progress}%`
            : isDragging
            ? 'Drop to upload'
            : 'Drop a file or click to browse'}
        </p>
        <p className="text-xs text-gray-400 mt-1">Max 50 MB</p>
      </div>

      {/* Progress bar */}
      {uploading && (
        <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-400 transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-500 mt-2 px-1">{error}</p>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}