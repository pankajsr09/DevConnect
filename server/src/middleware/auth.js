import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'devconnect_editorial_super_secret_key';
}

export function signToken(userId) {
  return jwt.sign({ userId: String(userId) }, getJwtSecret(), { expiresIn: '7d' });
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ error: 'Invalid session user' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (token) {
      const payload = jwt.verify(token, getJwtSecret());
      const user = await User.findById(payload.userId);
      if (user) req.user = user;
    }
  } catch {
    // Proceed unauthenticated
  }
  next();
}
