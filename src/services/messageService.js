/**
 * resvaspot/backend/src/services/messageService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for chat messages and conversations.
 * ─────────────────────────────────────────────────────────────
 */

const { Conversation, Message } = require("../models/Message");
const { NotFoundError, ForbiddenError, BadRequestError } = require("../utils/errors");

class MessageService {
  /**
   * Get all conversations for a user
   */
  async getConversations(userId) {
    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "name role providerProfile.photo")
      .sort({ "lastMessage.sentAt": -1 });

    return conversations.map((c) => {
      const other = c.participants.find(
        (p) => p._id.toString() !== userId.toString()
      );
      return {
        id: c._id,
        otherUser: {
          id: other?._id,
          name: other?.name || "Unknown",
          photo: other?.providerProfile?.photo || null,
          role: other?.role || "student",
        },
        lastMessage: c.lastMessage,
        unreadCount: c.unreadCounts?.get(userId.toString()) || 0,
      };
    });
  }

  /**
   * Get messages for a specific conversation
   */
  async getMessages(conversationId, userId, query = {}) {
    const convo = await Conversation.findById(conversationId);
    if (!convo) {
      throw new NotFoundError("Conversation not found.");
    }

    const isParticipant = convo.participants.some(
      (p) => p.toString() === userId.toString()
    );
    if (!isParticipant) {
      throw new ForbiddenError("You are not part of this conversation.");
    }

    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, parseInt(query.limit) || 30);
    const skip = (page - 1) * limit;

    const messages = await Message.find({ conversation: convo._id })
      .populate("sender", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Mark unread messages as read
    await Message.updateMany(
      { conversation: convo._id, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId } }
    );

    // Reset unread count for this user
    convo.unreadCounts.set(userId.toString(), 0);
    await convo.save();

    return { messages: messages.reverse(), conversation: convo };
  }

  /**
   * Send a new message
   */
  async sendMessage(userId, messageData) {
    const { recipientId, conversationId, text, type, fileUrl } = messageData;

    if (!text && !fileUrl) {
      throw new BadRequestError("Message text or file is required.");
    }

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        throw new NotFoundError("Conversation not found.");
      }
    } else {
      if (!recipientId) {
        throw new BadRequestError("Either conversationId or recipientId is required.");
      }

      // Find or create a direct conversation
      conversation = await Conversation.findOne({
        participants: { $all: [userId, recipientId], $size: 2 },
      });

      if (!conversation) {
        conversation = await Conversation.create({
          participants: [userId, recipientId],
          unreadCounts: new Map([[recipientId.toString(), 0], [userId.toString(), 0]]),
        });
      }
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: userId,
      text: text || "",
      type: type || "text",
      fileUrl: fileUrl || null,
      readBy: [userId],
    });

    // Update conversation summary
    conversation.lastMessage = {
      text: text || "(attachment)",
      sentAt: new Date(),
      senderId: userId,
    };

    // Increment unread for all OTHER participants
    conversation.participants.forEach((pid) => {
      if (pid.toString() !== userId.toString()) {
        const current = conversation.unreadCounts.get(pid.toString()) || 0;
        conversation.unreadCounts.set(pid.toString(), current + 1);
      }
    });

    await conversation.save();
    return await message.populate("sender", "name role");
  }

  /**
   * Delete a message
   */
  async deleteMessage(messageId, userId) {
    const message = await Message.findById(messageId);
    if (!message) {
      throw new NotFoundError("Message not found.");
    }

    if (message.sender.toString() !== userId.toString()) {
      throw new ForbiddenError("Not authorised to delete this message.");
    }

    await message.deleteOne();
    return message;
  }
}

module.exports = new MessageService();
