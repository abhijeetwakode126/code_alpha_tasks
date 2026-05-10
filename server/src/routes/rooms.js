const express = require('express');
const router  = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getRooms,
  createRoom,
  getRoom,
  joinRoom,
  endRoom,
  getMessages,
  saveWhiteboard,
} = require('../controllers/roomController');

// All room routes require authentication
router.use(protect);

router.get('/',                        getRooms);
router.post('/',                       createRoom);
router.get('/:roomId',                 getRoom);
router.post('/:roomId/join',           joinRoom);
router.delete('/:roomId',              endRoom);
router.get('/:roomId/messages',        getMessages);
router.patch('/:roomId/whiteboard',    saveWhiteboard);

module.exports = router;