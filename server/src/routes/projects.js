import express from 'express';
import Project from '../models/Project.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { createAndEmitNotification } from '../utils/realtime.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { tech, q } = req.query;
    const filter = {};
    if (tech && tech !== 'All') {
      filter.techStack = new RegExp(tech, 'i');
    }
    if (q?.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ title: regex }, { tagline: regex }, { description: regex }, { techStack: regex }];
    }

    const projects = await Project.find(filter)
      .populate('owner', 'name username avatar headline')
      .populate('comments.author', 'name username avatar headline')
      .sort({ featured: -1, createdAt: -1 });

    res.json({ projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, tagline, description, screenshots, techStack, githubUrl, liveUrl } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const parsedStack = Array.isArray(techStack)
      ? techStack
      : typeof techStack === 'string'
        ? techStack.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    const project = await Project.create({
      owner: req.user._id,
      title: title.trim(),
      tagline: tagline?.trim() || '',
      description: description.trim(),
      screenshots: Array.isArray(screenshots) ? screenshots.filter(Boolean) : [],
      techStack: parsedStack,
      githubUrl: githubUrl?.trim() || '',
      liveUrl: liveUrl?.trim() || '',
    });

    const populated = await Project.findById(project._id).populate('owner', 'name username avatar headline');
    res.status(201).json({ project: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const liked = project.likes.some((id) => String(id) === String(req.user._id));
    if (liked) {
      project.likes.pull(req.user._id);
    } else {
      project.likes.addToSet(req.user._id);
      await createAndEmitNotification({
        recipient: project.owner,
        actor: req.user._id,
        type: 'project_like',
        title: `${req.user.name} starred your project ${project.title}`,
        body: project.tagline || project.description.slice(0, 80),
        link: '/projects',
      });
    }
    await project.save();
    res.json({ liked: !liked, likes: project.likes.map(String) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/comment', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'Comment text is required' });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    project.comments.push({ author: req.user._id, text: text.trim() });
    await project.save();

    await createAndEmitNotification({
      recipient: project.owner,
      actor: req.user._id,
      type: 'comment',
      title: `${req.user.name} commented on ${project.title}`,
      body: text.trim().slice(0, 90),
      link: '/projects',
    });

    const populated = await Project.findById(project._id).populate('comments.author', 'name username avatar headline');
    res.status(201).json({ comments: populated.comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
