import api from './api';

/**
 * fileService — file upload, listing, and deletion API calls.
 */

/**
 * Upload a file to a room.
 * @param {string}   roomId      - The room's UUID
 * @param {FormData} formData    - Must contain a 'file' field
 * @param {Function} onProgress  - Called with 0–100 upload percentage
 */
export const uploadFile = (roomId, formData, onProgress) =>
  api.post(`/files/upload/${roomId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percent);
      }
    },
  });

// Get all files shared in a room
export const getRoomFiles = (roomId) =>
  api.get(`/files/room/${roomId}`);

// Soft-delete a file (uploader only)
export const deleteFile = (fileId) =>
  api.delete(`/files/${fileId}`);