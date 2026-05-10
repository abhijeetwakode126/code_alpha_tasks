const File = require('../models/File');
const Room = require('../models/Room');
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require('../services/cloudinaryService');
const { AppError } = require('../middleware/errorHandler');

// Helper — map MIME type to Cloudinary resource_type
const getResourceType = (mimetype) => {
  if (mimetype.startsWith('image/'))  return 'image';
  if (mimetype.startsWith('video/'))  return 'video';
  if (mimetype === 'application/pdf') return 'image'; // Cloudinary processes PDFs as image
  return 'raw';
};

// ── POST /api/files/upload/:roomId ─────────────────────────────────────────────
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) return next(new AppError('No file provided', 400));

    const room = await Room.findOne({
      roomId:   req.params.roomId,
      isActive: true,
    });
    if (!room) return next(new AppError('Room not found', 404));

    const resourceType = getResourceType(req.file.mimetype);

    const result = await uploadToCloudinary(req.file.buffer, {
      folder:       `syncspace/rooms/${req.params.roomId}`,
      resourceType,
      public_id:    `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`,
      pages:        req.file.mimetype === 'application/pdf', // process PDF pages
    });

    const file = await File.create({
      room:               room._id,
      uploader:           req.user._id,
      originalName:       req.file.originalname,
      mimeType:           req.file.mimetype,
      size:               req.file.size,
      cloudinaryUrl:      result.secure_url,
      cloudinaryPublicId: result.public_id,
      resourceType,
    });

    await file.populate('uploader', 'name avatar');

    res.status(201).json({ success: true, file });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/files/room/:roomId ────────────────────────────────────────────────
const getRoomFiles = async (req, res, next) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return next(new AppError('Room not found', 404));

    const files = await File.find({ room: room._id, isDeleted: false })
      .populate('uploader', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, files });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/files/:fileId ──────────────────────────────────────────────────
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.fileId);

    if (!file || file.isDeleted) {
      return next(new AppError('File not found', 404));
    }

    if (file.uploader.toString() !== req.user._id.toString()) {
      return next(new AppError('You can only delete your own files', 403));
    }

    await deleteFromCloudinary(
      file.cloudinaryPublicId,
      file.resourceType
    ).catch((e) => console.warn('Cloudinary delete failed:', e.message));

    file.isDeleted = true;
    await file.save();

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, getRoomFiles, deleteFile };