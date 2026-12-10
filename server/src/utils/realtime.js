import Notification from '../models/Notification.js';

let ioInstance = null;
const onlineUsers = new Map(); // userId -> Set<socketId>

export function setSocketIO(io) {
  ioInstance = io;
}

export function getOnlineUserIds() {
  return Array.from(onlineUsers.keys());
}

export function isUserOnline(userId) {
  return onlineUsers.has(String(userId));
}

export function addUserSocket(userId, socketId) {
  const key = String(userId);
  if (!onlineUsers.has(key)) {
    onlineUsers.set(key, new Set());
  }
  onlineUsers.get(key).add(socketId);
}

export function removeUserSocket(userId, socketId) {
  const key = String(userId);
  const set = onlineUsers.get(key);
  if (!set) return false;
  set.delete(socketId);
  if (set.size === 0) {
    onlineUsers.delete(key);
    return true; // went offline
  }
  return false;
}

export function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${String(userId)}`).emit(event, payload);
}

export async function createAndEmitNotification({ recipient, actor, type, title, body = '', link = '/notifications' }) {
  if (String(recipient) === String(actor)) return null;
  const created = await Notification.create({
    recipient,
    actor,
    type,
    title,
    body,
    link,
  });
  const populated = await Notification.findById(created._id).populate('actor', 'name username avatar headline');
  emitToUser(recipient, 'notification:new', populated);
  return populated;
}
