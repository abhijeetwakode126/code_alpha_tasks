import api from './api';

/**
 * roomService — all room-related API calls.
 */

// Get all rooms the user hosts or participates in
export const getRooms = () =>
  api.get('/rooms');

// Create a new room
export const createRoom = (data) =>
  api.post('/rooms', data);

// Get a single room by its roomId (UUID)
export const getRoom = (roomId) =>
  api.get(`/rooms/${roomId}`);

// Join a room (adds user to participants list)
export const joinRoom = (roomId) =>
  api.post(`/rooms/${roomId}/join`);

// End a room — host only
export const endRoom = (roomId) =>
  api.delete(`/rooms/${roomId}`);

// Get paginated chat history for a room
export const getMessages = (roomId, page = 1) =>
  api.get(`/rooms/${roomId}/messages?page=${page}`);

// Persist whiteboard canvas JSON state
export const saveWhiteboard = (roomId, data) =>
  api.patch(`/rooms/${roomId}/whiteboard`, { data });