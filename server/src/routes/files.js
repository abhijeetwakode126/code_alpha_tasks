const express = require('express');
const router  = express.Router();

const { protect } = require('../middleware/authMiddleware');
const upload   = require('../middleware/upload');
const {
  uploadFile,
  getRoomFiles,
  deleteFile,
} = require('../controllers/fileController');

// All file routes require authentication
router.use(protect);

// Upload a single file to a room (field name must be 'file')
router.post('/upload/:roomId', upload.single('file'), uploadFile);

// List all files shared in a room
router.get('/room/:roomId', getRoomFiles);

// Delete a specific file (soft delete + Cloudinary removal)
router.delete('/:fileId', deleteFile);

module.exports = router;