/**
 * formatters — shared utility functions used across the UI.
 */

/**
 * formatFileSize — converts bytes to a human-readable string.
 * Examples: 512 → "512 B", 1536 → "1.5 KB", 2097152 → "2 MB"
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k     = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * formatTime — returns a short HH:MM time string from a date value.
 * Used for chat message timestamps.
 */
export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString([], {
    hour:   '2-digit',
    minute: '2-digit',
  });
};

/**
 * formatDate — returns a readable date string.
 * Example: "18 Apr 2026"
 */
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString([], {
    day:   'numeric',
    month: 'short',
    year:  'numeric',
  });
};

/**
 * getInitials — extracts up to 2 initials from a full name.
 * Example: "Arjun Rao" → "AR", "Maya" → "MA"
 */
export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * getFileIcon — returns an emoji icon based on a MIME type.
 * Used in the file list component.
 */
export const getFileIcon = (mimeType = '') => {
  if (mimeType.startsWith('image/'))  return '🖼';
  if (mimeType.startsWith('video/'))  return '🎬';
  if (mimeType.startsWith('audio/'))  return '🎵';
  if (mimeType.includes('pdf'))       return '📄';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📊';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📊';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return '🗜';
  if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
  return '📁';
};

/**
 * truncate — shortens a string to maxLen characters with ellipsis.
 */
export const truncate = (str = '', maxLen = 30) => {
  return str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;
};