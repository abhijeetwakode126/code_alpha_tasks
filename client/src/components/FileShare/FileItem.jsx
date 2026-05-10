import { formatFileSize, formatDate, getFileIcon } from '../../utils/formatters';
import { useAuth }    from '../../context/AuthContext';
import { deleteFile } from '../../services/fileService';

/**
 * FileItem — renders a single shared file row.
 *
 * Features:
 *   - Shows file icon, name, size, uploader name, and date
 *   - Download button opens the Cloudinary URL in a new tab
 *   - Delete button (uploader only) — soft-deletes and calls onDeleted()
 *
 * Props:
 *   file       : file object from the API
 *   onDeleted  : (fileId: string) => void — called after successful delete
 */
export default function FileItem({ file, onDeleted }) {
  const { user }  = useAuth();
  const isOwner   = file.uploader?._id === user?._id;

  const handleDownload = () => {
    window.open(file.cloudinaryUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${file.originalName}"? This cannot be undone.`)) return;

    try {
      await deleteFile(file._id);
      onDeleted(file._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed. Please try again.');
    }
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-100
                    hover:bg-gray-50 transition-colors group">

      {/* File type icon */}
      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center
                      justify-center text-base shrink-0">
        {getFileIcon(file.mimeType)}
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">
          {file.originalName}
        </p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          {formatFileSize(file.size)} · {file.uploader?.name} · {formatDate(file.createdAt)}
        </p>
      </div>

      {/* Action buttons — revealed on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100
                      transition-opacity shrink-0">
        <button
          onClick={handleDownload}
          className="text-xs text-brand-600 hover:text-brand-800 font-medium
                     px-2 py-1 rounded-lg hover:bg-brand-50 transition-colors"
        >
          Download
        </button>

        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-xs text-red-400 hover:text-red-600 font-medium
                       px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}