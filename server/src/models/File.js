const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName:       { type: String, required: true },
    mimeType:           { type: String, required: true },
    size:               { type: Number, required: true }, // bytes
    cloudinaryUrl:      { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    resourceType:       { type: String, default: 'raw' }, // image | video | raw
    downloadCount:      { type: Number, default: 0 },
    isDeleted:          { type: Boolean, default: false },
  },
  { timestamps: true }
);

fileSchema.index({ room: 1, createdAt: -1 });

module.exports = mongoose.model('File', fileSchema);