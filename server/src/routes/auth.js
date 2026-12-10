import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  return obj;
}

router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, headline, skills, primaryLanguage, githubUsername } = req.body;
    if (!name || !username || !email || !password) {
      return res.status(400).json({ error: 'Name, username, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!cleanUsername) {
      return res.status(400).json({ error: 'Username must contain alphanumeric characters' });
    }

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { username: cleanUsername }],
    });
    if (existing) {
      return res.status(409).json({ error: 'Email or username is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : ['JavaScript', 'React'];

    const user = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: email.toLowerCase().trim(),
      passwordHash,
      headline: headline?.trim() || 'Full-Stack Developer',
      skills: parsedSkills.length ? parsedSkills : ['JavaScript', 'React'],
      primaryLanguage: primaryLanguage || 'TypeScript',
      githubUsername: githubUsername?.trim() || '',
      avatar: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(cleanUsername)}&backgroundColor=c8f63a`,
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, email, password } = req.body;
    const identifier = (emailOrUsername || email || '').toLowerCase().trim();
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Credentials are required' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('followers', 'name username avatar headline skills primaryLanguage')
    .populate('following', 'name username avatar headline skills primaryLanguage');
  res.json({ user: sanitizeUser(user) });
});

router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Valid current and new password (6+ chars) required' });
    }
    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ ok: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
