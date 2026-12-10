import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import { getJwtSecret } from '../middleware/auth.js';
import {
  setSocketIO,
  addUserSocket,
  removeUserSocket,
  getOnlineUserIds,
  emitToUser,
  createAndEmitNotification,
} from '../utils/realtime.js';

export function setupSocketIO(io) {
  setSocketIO(io);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.userId).select('name username avatar preferences');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    socket.join(`user:${userId}`);
    addUserSocket(userId, socket.id);

    io.emit('presence:update', { onlineUserIds: getOnlineUserIds() });

    socket.on('typing:start', ({ recipientId, conversationId }) => {
      if (!recipientId) return;
      emitToUser(recipientId, 'typing:update', {
        conversationId,
        userId,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ recipientId, conversationId }) => {
      if (!recipientId) return;
      emitToUser(recipientId, 'typing:update', {
        conversationId,
        userId,
        isTyping: false,
      });
    });

    socket.on('message:send', async ({ recipientId, text, codeBlock }, callback) => {
      try {
        if (!recipientId || !text?.trim()) {
          return callback?.({ error: 'Recipient and message text are required' });
        }

        let conversation = await Conversation.findOne({
          participants: { $all: [userId, recipientId], $size: 2 },
        });
        if (!conversation) {
          conversation = await Conversation.create({
            participants: [userId, recipientId],
          });
        }

        const msg = await Message.create({
          conversation: conversation._id,
          sender: userId,
          recipient: recipientId,
          text: text.trim(),
          codeBlock: codeBlock || { code: '', language: '' },
          readBy: [userId],
        });

        conversation.lastMessage = msg._id;
        conversation.lastMessageAt = new Date();
        await conversation.save();

        const populated = await Message.findById(msg._id)
          .populate('sender', 'name username avatar headline')
          .populate('recipient', 'name username avatar headline');

        emitToUser(recipientId, 'message:new', {
          conversationId: String(conversation._id),
          message: populated,
        });
        emitToUser(userId, 'message:new', {
          conversationId: String(conversation._id),
          message: populated,
        });

        await createAndEmitNotification({
          recipient: recipientId,
          actor: userId,
          type: 'message',
          title: `${socket.user.name} sent you a message`,
          body: text.trim().slice(0, 90),
          link: `/messages?user=${userId}`,
        });

        callback?.({ ok: true, message: populated, conversationId: String(conversation._id) });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    socket.on('message:read', async ({ conversationId, senderId }) => {
      try {
        if (!conversationId) return;
        const now = new Date();
        await Message.updateMany(
          {
            conversation: conversationId,
            recipient: userId,
            readBy: { $ne: userId },
          },
          {
            $addToSet: { readBy: userId },
            $set: { readAt: now },
          }
        );

        if (senderId) {
          emitToUser(senderId, 'message:read_receipt', {
            conversationId,
            readerId: userId,
            readAt: now.toISOString(),
          });
        }
      } catch {
        // Ignore non-fatal read receipt error
      }
    });

    socket.on('disconnect', async () => {
      const wentOffline = removeUserSocket(userId, socket.id);
      if (wentOffline) {
        await User.findByIdAndUpdate(userId, { lastSeen: new Date() }).catch(() => {});
        io.emit('presence:update', { onlineUserIds: getOnlineUserIds() });
      }
    });
  });
}
