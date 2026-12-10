import express from 'express';
import Snippet from '../models/Snippet.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const snippets = await Snippet.find()
      .populate('author', 'name username avatar headline')
      .sort({ createdAt: -1 });
    res.json({ snippets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, language, code } = req.body;
    if (!title?.trim() || !code?.trim()) {
      return res.status(400).json({ error: 'Title and code are required' });
    }
    const snippet = await Snippet.create({
      author: req.user._id,
      title: title.trim(),
      description: description?.trim() || '',
      language: language || 'javascript',
      code,
    });
    const populated = await Snippet.findById(snippet._id).populate('author', 'name username avatar headline');
    res.status(201).json({ snippet: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id);
    if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
    const liked = snippet.likes.some((id) => String(id) === String(req.user._id));
    if (liked) snippet.likes.pull(req.user._id);
    else snippet.likes.addToSet(req.user._id);
    await snippet.save();
    res.json({ liked: !liked, likes: snippet.likes.map(String) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/fork', requireAuth, async (req, res) => {
  try {
    const original = await Snippet.findByIdAndUpdate(
      req.params.id,
      { $inc: { forks: 1 } },
      { new: true }
    );
    if (!original) return res.status(404).json({ error: 'Snippet not found' });

    const forked = await Snippet.create({
      author: req.user._id,
      title: `${original.title} (Fork)`,
      description: original.description,
      language: original.language,
      code: original.code,
    });
    const populated = await Snippet.findById(forked._id).populate('author', 'name username avatar headline');
    res.status(201).json({ snippet: populated, originalForks: original.forks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
