import express from 'express';
import Community from '../models/Community.js';
import Post from '../models/Post.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const communities = await Community.find()
      .populate('creator', 'name username avatar')
      .sort({ createdAt: 1 });
    res.json({ communities });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { name, description, category, accentColor, tags } = req.body;
    if (!name?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Name and description are required' });
    }
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const existing = await Community.findOne({ $or: [{ slug }, { name: name.trim() }] });
    if (existing) {
      return res.status(409).json({ error: 'Community with this name already exists' });
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    const community = await Community.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      category: category || 'Engineering',
      accentColor: accentColor || '#C8F63A',
      tags: parsedTags,
      creator: req.user._id,
      members: [req.user._id],
    });

    const populated = await Community.findById(community._id).populate('creator', 'name username avatar');
    res.status(201).json({ community: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/join', requireAuth, async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ error: 'Community not found' });

    const isMember = community.members.some((m) => String(m) === String(req.user._id));
    if (isMember) {
      community.members.pull(req.user._id);
    } else {
      community.members.addToSet(req.user._id);
    }
    await community.save();
    res.json({ joined: !isMember, members: community.members.map(String) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/posts', optionalAuth, async (req, res) => {
  try {
    const posts = await Post.find({ community: req.params.id })
      .populate('author', 'name username avatar headline primaryLanguage')
      .populate('comments.author', 'name username avatar')
      .sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
