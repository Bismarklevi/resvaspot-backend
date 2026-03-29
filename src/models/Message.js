/**
 * resvaspot/backend/src/models/Message.js
 *
 * Covers the chat page (chat.html + chat.js).
 * The frontend shows:
 *   - sender name ("You" vs "John (Barber)")
 *   - message text
 *   - timestamp
 *   - incoming vs outgoing styling
 */

const mongoose = require("mongoose");

// ── Conversation (thread between two users) ────────────────────────────────────
const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    lastMessage: {
      text:     { type: String, default: "" },
      sentAt:   { type: Date,   default: Date.now },
      senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    // Track unread counts per participant: { "userId": count }
    unreadCounts: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

// ── Message ────────────────────────────────────────────────────────────────────
const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: [true, "Conversation reference is required"],
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender is required"],
    },
    text: {
      type: String,
      required: [true, "Message text is required"],
      maxlength: [2000, "Message too long"],
      trim: true,
    },
    // Future extension: support file/image attachments
    type: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },
    fileUrl: {
      type: String,
      default: null,
    },
    // Array of user IDs who have read this message
    readBy: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    ],
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: -1 });

const Conversation = mongoose.model("Conversation", conversationSchema);
const Message      = mongoose.model("Message",      messageSchema);

module.exports = { Conversation, Message };
