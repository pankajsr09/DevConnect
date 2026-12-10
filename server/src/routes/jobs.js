import express from 'express';
import Job from '../models/Job.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { type, remote, q } = req.query;
    const filter = {};
    if (type && type !== 'All') filter.type = type;
    if (remote === 'true') filter.remote = true;
    if (q?.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ title: regex }, { company: regex }, { techStack: regex }, { description: regex }];
    }

    const jobs = await Job.find(filter)
      .populate('postedBy', 'name username avatar headline')
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, company, location, remote, type, salaryRange, techStack, description, applyUrl } = req.body;
    if (!title?.trim() || !company?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title, company, and description are required' });
    }

    const parsedStack = Array.isArray(techStack)
      ? techStack
      : typeof techStack === 'string'
        ? techStack.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    const job = await Job.create({
      postedBy: req.user._id,
      title: title.trim(),
      company: company.trim(),
      location: location?.trim() || 'Remote',
      remote: remote !== false,
      type: type || 'Full-time',
      salaryRange: salaryRange?.trim() || 'Competitive',
      techStack: parsedStack,
      description: description.trim(),
      applyUrl: applyUrl?.trim() || '',
    });

    const populated = await Job.findById(job._id).populate('postedBy', 'name username avatar headline');
    res.status(201).json({ job: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/apply', requireAuth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    job.applicants.addToSet(req.user._id);
    await job.save();
    res.json({ applied: true, applicants: job.applicants.map(String) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
