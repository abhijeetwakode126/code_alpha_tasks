const Room    = require('../models/Room');
const Message = require('../models/Message');
const { AppError }           = require('../middleware/errorHandler');
const { decrypt }            = require('../services/encryptionService');
const { encrypt }            = require('../services/encryptionService');

// ── GET /api/rooms ─────────────────────────────────────────────────────────────
// Returns all active rooms the user hosts or participates in
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({
      $or: [
        { host: req.user._id },
        { 'participants.user': req.user._id },
      ],
      isActive: true,
    })
      .populate('host', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({ success: true, rooms });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/rooms ────────────────────────────────────────────────────────────
// Create a new room; the creator is automatically the host
const createRoom = async (req, res, next) => {
  try {
    const { name, isLocked, maxParticipants } = req.body;

    const room = await Room.create({
      name,
      host:            req.user._id,
      isLocked:        isLocked || false,
      maxParticipants: maxParticipants || 20,
      participants: [{ user: req.user._id, role: 'host' }],
    });

    await room.populate('host', 'name email avatar');

    res.status(201).json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/rooms/:roomId ─────────────────────────────────────────────────────
// Fetch a single room with full participant info
const getRoom = async (req, res, next) => {
  try {
    const room = await Room.findOne({
      roomId:   req.params.roomId,
      isActive: true,
    })
      .populate('host', 'name email avatar')
      .populate('participants.user', 'name email avatar status');

    if (!room) return next(new AppError('Room not found', 404));

    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/rooms/:roomId/join ───────────────────────────────────────────────
// Add the requesting user to the participants list if not already present
const joinRoom = async (req, res, next) => {
  try {
    const room = await Room.findOne({
      roomId:   req.params.roomId,
      isActive: true,
    });

    if (!room) return next(new AppError('Room not found', 404));

    if (room.participants.length >= room.maxParticipants) {
      return next(new AppError('Room is full', 403));
    }

    const alreadyIn = room.participants.some(
      (p) => p.user.toString() === req.user._id.toString()
    );

    if (!alreadyIn) {
      room.participants.push({ user: req.user._id, role: 'participant' });
      await room.save();
    }

    await room.populate('host', 'name email avatar');
    await room.populate('participants.user', 'name email avatar status');

    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/rooms/:roomId ──────────────────────────────────────────────────
// Only the host can end (deactivate) the room
const endRoom = async (req, res, next) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) return next(new AppError('Room not found', 404));

    if (room.host.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the host can end this room', 403));
    }

    room.isActive = false;
    room.endedAt  = new Date();
    await room.save();

    res.json({ success: true, message: 'Room ended successfully' });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/rooms/:roomId/messages ───────────────────────────────────────────
// Paginated chat history — decrypts content before sending to client
const getMessages = async (req, res, next) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return next(new AppError('Room not found', 404));

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);

    const messages = await Message.find({
      room:      room._id,
      deletedAt: null,
    })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // Decrypt text messages before sending
    const decrypted = messages.map((m) => ({
      ...m,
      content: m.type === 'text' ? decrypt(m.content) : m.content,
    }));

    res.json({
      success:  true,
      messages: decrypted.reverse(), // oldest → newest
      page,
    });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/rooms/:roomId/whiteboard ───────────────────────────────────────
// Persist the current Fabric.js canvas JSON state
const saveWhiteboard = async (req, res, next) => {
  try {
    const { data } = req.body;

    const room = await Room.findOneAndUpdate(
      { roomId: req.params.roomId },
      { whiteboardData: data },
      { new: true }
    );

    if (!room) return next(new AppError('Room not found', 404));

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRooms,
  createRoom,
  getRoom,
  joinRoom,
  endRoom,
  getMessages,
  saveWhiteboard,
};