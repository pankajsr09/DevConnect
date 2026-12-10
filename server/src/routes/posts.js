import express from 'express';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { createAndEmitNotification } from '../utils/realtime.js';

const router = express.Router();

// Get feed posts (all, following, bookmarked, or by community)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { scope = 'all', tag, communityId } = req.query;
    const filter = {};

    if (scope === 'following' && req.user) {
      const ids = [...(req.user.following || []), req.user._id];
      filter.author = { $in: ids };
    } else if (scope === 'bookmarked' && req.user) {
      filter._id = { $in: req.user.bookmarks || [] };
    }

    if (tag) {
      filter.tags = new RegExp(`^${tag}$`, 'i');
    }
    if (communityId) {
      filter.community = communityId;
    }

    const posts = await Post.find(filter)
      .populate('author', 'name username avatar headline primaryLanguage skills')
      .populate('comments.author', 'name username avatar headline')
      .populate('community', 'name slug accentColor')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a post
router.post('/', requireAuth, async (req, res) => {
  try {
    const { content, image, codeSnippet, tags, community } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ error: 'Post content is required' });
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean)
        : [];

    const post = await Post.create({
      author: req.user._id,
      content: content.trim(),
      image: image || '',
      codeSnippet: codeSnippet?.code
        ? {
            code: codeSnippet.code,
            language: codeSnippet.language || 'javascript',
            filename: codeSnippet.filename || '',
          }
        : { code: '', language: 'javascript', filename: '' },
      tags: parsedTags,
      community: community || null,
    });

    const populated = await Post.findById(post._id)
      .populate('author', 'name username avatar headline primaryLanguage skills')
      .populate('community', 'name slug accentColor');

    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Like / Unlike post
router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const liked = post.likes.some((id) => String(id) === String(req.user._id));
    if (liked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.addToSet(req.user._id);
      await createAndEmitNotification({
        recipient: post.author,
        actor: req.user._id,
        type: 'like',
        title: `${req.user.name} liked your post`,
        body: post.content.slice(0, 80),
        link: '/feed',
      });
    }
    await post.save();
    res.json({ liked: !liked, likes: post.likes.map(String) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Comment on post
router.post('/:id/comment', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'Comment text is required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.comments.push({ author: req.user._id, text: text.trim() });
    await post.save();

    await createAndEmitNotification({
      recipient: post.author,
      actor: req.user._id,
      type: 'comment',
      title: `${req.user.name} commented on your post`,
      body: text.trim().slice(0, 90),
      link: '/feed',
    });

    const updated = await Post.findById(post._id).populate('comments.author', 'name username avatar headline');
    res.status(201).json({ comments: updated.comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Share post
router.post('/:id/share', requireAuth, async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { shares: 1 } }, { new: true });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ shares: post.shares });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bookmark / Unbookmark post
router.post('/:id/bookmark', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const isBookmarked = req.user.bookmarks.some((id) => String(id) === String(post._id));
    if (isBookmarked) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { bookmarks: post._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { bookmarks: post._id } });
    }

    const updatedUser = await User.findById(req.user._id).select('bookmarks');
    res.json({
      bookmarked: !isBookmarked,
      bookmarks: updatedUser.bookmarks.map(String),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete own post
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }
    await post.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
