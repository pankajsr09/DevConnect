import express from 'express';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { requireAuth } from '../middleware/auth.js';
import { getOnlineUserIds } from '../utils/realtime.js';

const router = express.Router();

// List conversations for current user
router.get('/conversations', requireAuth, async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name username avatar headline lastSeen')
      .populate({
        path: 'lastMessage',
        populate: { path: 'sender', select: 'name username' },
      })
      .sort({ lastMessageAt: -1 });

    const onlineSet = new Set(getOnlineUserIds());
    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          recipient: req.user._id,
          readBy: { $ne: req.user._id },
        });
        const obj = conv.toObject();
        obj.participants = obj.participants.map((p) => ({
          ...p,
          isOnline: onlineSet.has(String(p._id)),
        }));
        obj.unreadCount = unreadCount;
        return obj;
      })
    );

    res.json({ conversations: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get or create a 1-to-1 conversation with another user
router.post('/conversations/with/:userId', requireAuth, async (req, res) => {
  try {
    const targetId = req.params.userId;
    if (String(targetId) === String(req.user._id)) {
      return res.status(400).json({ error: 'Cannot message yourself' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, targetId], $size: 2 },
    })
      .populate('participants', 'name username avatar headline lastSeen')
      .populate('lastMessage');

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, targetId],
      });
      conversation = await Conversation.findById(conversation._id)
        .populate('participants', 'name username avatar headline lastSeen')
        .populate('lastMessage');
    }

    const onlineSet = new Set(getOnlineUserIds());
    const obj = conversation.toObject();
    obj.participants = obj.participants.map((p) => ({
      ...p,
      isOnline: onlineSet.has(String(p._id)),
    }));

    res.json({ conversation: obj });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get messages in a conversation
router.get('/:conversationId', requireAuth, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.conversationId);
    if (!conv || !conv.participants.some((p) => String(p) === String(req.user._id))) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const messages = await Message.find({ conversation: conv._id })
      .populate('sender', 'name username avatar headline')
      .populate('recipient', 'name username avatar headline')
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
