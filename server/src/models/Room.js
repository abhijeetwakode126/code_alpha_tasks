const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['host', 'participant'],
      default: 'participant',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    // Unique short ID shared in meeting links
    roomId: {
      type: String,
      unique: true,
      default: () => uuidv4(),
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants:    [participantSchema],
    isLocked:        { type: Boolean, default: false },
    maxParticipants: { type: Number, default: 20, min: 2, max: 50 },
    isActive:        { type: Boolean, default: true },
    whiteboardData:  { type: String, default: '' }, // JSON canvas state
    endedAt:         { type: Date },
  },
  { timestamps: true }
);

roomSchema.index({ roomId: 1 });
roomSchema.index({ host: 1, isActive: 1 });

module.exports = mongoose.model('Room', roomSchema);