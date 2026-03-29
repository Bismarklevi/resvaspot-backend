/**
 * resvaspot/backend/src/controllers/messageController.js
 * ─────────────────────────────────────────────────────────────
 * Message controller using MessageService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const messageService = require("../services/messageService");
const { successResponse } = require("../utils/response");

// ── Helper: shape a message document into the frontend format ──────────────────
const toFrontendFormat = (message, userId) => {
  const isOwn = message.sender._id.toString() === userId.toString();
  return {
    id:     message._id,
    sender: isOwn ? "You" : message.sender.name,
    text:   message.text,
    type:   isOwn ? "outgoing" : "incoming",      // maps to CSS class in chat.js
    meta:   new Date(message.createdAt).toLocaleTimeString("en-US", {
      hour: "numeric", minute: "2-digit",
    }),
    fileUrl: message.fileUrl || null,
  };
};

// ── GET /api/messages ─────────────────────────────────────────
exports.getConversations = async (req, res, next) => {
  try {
    const conversations = await messageService.getConversations(req.user._id);
    successResponse(res, conversations, "Conversations retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/messages/:conversationId ────────────────────────
exports.getMessages = async (req, res, next) => {
  try {
    const { messages } = await messageService.getMessages(req.params.conversationId, req.user._id, req.query);
    const shaped = messages.map((m) => toFrontendFormat(m, req.user._id));
    successResponse(res, shaped, "Messages retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/messages ────────────────────────────────────────
exports.sendMessage = async (req, res, next) => {
  try {
    const message = await messageService.sendMessage(req.user._id, req.body);
    successResponse(res, toFrontendFormat(message, req.user._id), "Message sent successfully", 201);
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/messages/:id ──────────────────────────────────
exports.deleteMessage = async (req, res, next) => {
  try {
    await messageService.deleteMessage(req.params.id, req.user._id);
    successResponse(res, null, "Message deleted successfully");
  } catch (err) {
    next(err);
  }
};
