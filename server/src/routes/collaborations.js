import express from 'express';
import Collaboration from '../models/Collaboration.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { createAndEmitNotification } from '../utils/realtime.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const collaborations = await Collaboration.find()
      .populate('creator', 'name username avatar headline primaryLanguage')
      .populate('applications.applicant', 'name username avatar headline skills')
      .sort({ createdAt: -1 });
    res.json({ collaborations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, summary, rolesNeeded, techStack, commitment, stage, repoUrl } = req.body;
    if (!title?.trim() || !summary?.trim()) {
      return res.status(400).json({ error: 'Title and summary are required' });
    }

    const toArr = (val) =>
      Array.isArray(val)
        ? val
        : typeof val === 'string'
          ? val.split(',').map((s) => s.trim()).filter(Boolean)
          : [];

    const collab = await Collaboration.create({
      creator: req.user._id,
      title: title.trim(),
      summary: summary.trim(),
      rolesNeeded: toArr(rolesNeeded),
      techStack: toArr(techStack),
      commitment: commitment || 'Part-time / Nights & Weekends',
      stage: stage || 'Prototype',
      repoUrl: repoUrl?.trim() || '',
    });

    const populated = await Collaboration.findById(collab._id).populate(
      'creator',
      'name username avatar headline primaryLanguage'
    );
    res.status(201).json({ collaboration: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/apply', requireAuth, async (req, res) => {
  try {
    const { role, message } = req.body;
    if (!role?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Role and application message are required' });
    }

    const collab = await Collaboration.findById(req.params.id);
    if (!collab) return res.status(404).json({ error: 'Collaboration not found' });

    const already = collab.applications.some((a) => String(a.applicant) === String(req.user._id));
    if (already) {
      return res.status(400).json({ error: 'You have already requested to collaborate on this project' });
    }

    collab.applications.push({
      applicant: req.user._id,
      role: role.trim(),
      message: message.trim(),
    });
    await collab.save();

    await createAndEmitNotification({
      recipient: collab.creator,
      actor: req.user._id,
      type: 'collaboration',
      title: `${req.user.name} applied as ${role.trim()}`,
      body: `Project: ${collab.title}`,
      link: '/collaborate',
    });

    const populated = await Collaboration.findById(collab._id)
      .populate('creator', 'name username avatar headline primaryLanguage')
      .populate('applications.applicant', 'name username avatar headline skills');

    res.status(201).json({ collaboration: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/applications/:appId', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'declined', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const collab = await Collaboration.findById(req.params.id);
    if (!collab) return res.status(404).json({ error: 'Collaboration not found' });
    if (String(collab.creator) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only project creator can review applications' });
    }

    const app = collab.applications.id(req.params.appId);
    if (!app) return res.status(404).json({ error: 'Application not found' });

    app.status = status;
    await collab.save();

    await createAndEmitNotification({
      recipient: app.applicant,
      actor: req.user._id,
      type: 'collaboration',
      title: `Collaboration request ${status}`,
      body: `${collab.title} (${app.role})`,
      link: '/collaborate',
    });

    const populated = await Collaboration.findById(collab._id)
      .populate('creator', 'name username avatar headline primaryLanguage')
      .populate('applications.applicant', 'name username avatar headline skills');
    res.json({ collaboration: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
