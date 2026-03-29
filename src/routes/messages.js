/**
 * resvaspot/backend/src/routes/messages.js
 */

const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/auth");
const {
  getConversations,
  getMessages,
  sendMessage,
  deleteMessage,
} = require("../controllers/messageController");

// All message routes require login
router.use(protect);

router.get  ("/",                   getConversations);
router.post ("/",                   sendMessage);
router.get  ("/:conversationId",    getMessages);
router.delete("/:id",               deleteMessage);

module.exports = router;
