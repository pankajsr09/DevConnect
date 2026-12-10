import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Project from '../models/Project.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { createAndEmitNotification, getOnlineUserIds } from '../utils/realtime.js';

const router = express.Router();

function computeMatchScore(currentUser, candidate) {
  const mySkills = new Set((currentUser.skills || []).map((s) => s.toLowerCase()));
  const theirSkills = (candidate.skills || []).map((s) => s.toLowerCase());
  const shared = theirSkills.filter((s) => mySkills.has(s));
  const complementary = theirSkills.filter((s) => !mySkills.has(s));

  let score = 48;
  score += Math.min(shared.length * 14, 34);
  if (candidate.primaryLanguage && currentUser.primaryLanguage &&
      candidate.primaryLanguage.toLowerCase() === currentUser.primaryLanguage.toLowerCase()) {
    score += 8;
  }
  if (candidate.lookingForCollaborators) score += 6;
  if (complementary.length > 0) score += Math.min(complementary.length * 2, 4);

  return {
    score: Math.min(99, score),
    sharedSkills: candidate.skills.filter((s) => mySkills.has(s.toLowerCase())),
    complementarySkills: candidate.skills.filter((s) => !mySkills.has(s.toLowerCase())).slice(0, 3),
  };
}

// Discover & filter developers
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { q, language, skill, collaboratorsOnly } = req.query;
    const filter = {};

    if (q?.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { username: regex }, { headline: regex }, { skills: regex }];
    }
    if (language && language !== 'All') {
      filter.primaryLanguage = new RegExp(`^${language.trim()}$`, 'i');
    }
    if (skill?.trim()) {
      filter.skills = new RegExp(skill.trim(), 'i');
    }
    if (collaboratorsOnly === 'true') {
      filter.lookingForCollaborators = true;
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .limit(60);

    const onlineSet = new Set(getOnlineUserIds());
    const enriched = users.map((u) => ({
      ...u.toObject(),
      isOnline: onlineSet.has(String(u._id)),
    }));

    res.json({ developers: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Developer Matching
router.get('/matches/recommended', requireAuth, async (req, res) => {
  try {
    const candidates = await User.find({ _id: { $ne: req.user._id } }).select('-passwordHash');
    const onlineSet = new Set(getOnlineUserIds());

    const scored = candidates
      .map((c) => {
        const match = computeMatchScore(req.user, c);
        return {
          developer: { ...c.toObject(), isOnline: onlineSet.has(String(c._id)) },
          ...match,
          isFollowing: req.user.following.some((id) => String(id) === String(c._id)),
        };
      })
      .sort((a, b) => b.score - a.score);

    res.json({ matches: scored });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Network overview
router.get('/network/me', requireAuth, async (req, res) => {
  try {
    const me = await User.findById(req.user._id)
      .populate('followers', '-passwordHash')
      .populate('following', '-passwordHash');
    const onlineSet = new Set(getOnlineUserIds());

    const withStatus = (list) =>
      (list || []).map((u) => ({
        ...u.toObject(),
        isOnline: onlineSet.has(String(u._id)),
      }));

    res.json({
      followers: withStatus(me.followers),
      following: withStatus(me.following),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update current user's profile
router.put('/me', requireAuth, async (req, res) => {
  try {
    const allowed = [
      'name',
      'headline',
      'bio',
      'location',
      'avatar',
      'coverImage',
      'skills',
      'primaryLanguage',
      'experienceLevel',
      'lookingForCollaborators',
      'collaboratorNote',
      'links',
      'githubUsername',
      'preferences',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }
    if (typeof updates.skills === 'string') {
      updates.skills = updates.skills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const updated = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true }).select(
      '-passwordHash'
    );
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get developer profile by username
router.get('/:username', optionalAuth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() })
      .select('-passwordHash')
      .populate('followers', 'name username avatar headline')
      .populate('following', 'name username avatar headline');

    if (!user) {
      return res.status(404).json({ error: 'Developer not found' });
    }

    const [posts, projects] = await Promise.all([
      Post.find({ author: user._id })
        .populate('author', 'name username avatar headline primaryLanguage')
        .populate('comments.author', 'name username avatar')
        .sort({ createdAt: -1 }),
      Project.find({ owner: user._id })
        .populate('owner', 'name username avatar headline')
        .sort({ createdAt: -1 }),
    ]);

    const onlineSet = new Set(getOnlineUserIds());
    res.json({
      developer: {
        ...user.toObject(),
        isOnline: onlineSet.has(String(user._id)),
      },
      posts,
      projects,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Follow / Unfollow toggle
router.post('/:id/follow', requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (String(targetId) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot follow yourself' });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });

    const alreadyFollowing = req.user.following.some((id) => String(id) === String(targetId));

    if (alreadyFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: targetId } });
      await User.findByIdAndUpdate(targetId, { $pull: { followers: req.user._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: targetId } });
      await User.findByIdAndUpdate(targetId, { $addToSet: { followers: req.user._id } });

      await createAndEmitNotification({
        recipient: targetId,
        actor: req.user._id,
        type: 'follow',
        title: `${req.user.name} started following you`,
        body: req.user.headline || 'Developer on DevConnect',
        link: `/profile/${req.user.username}`,
      });
    }

    const updatedMe = await User.findById(req.user._id).select('following');
    res.json({
      following: !alreadyFollowing,
      followingIds: updatedMe.following.map(String),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
