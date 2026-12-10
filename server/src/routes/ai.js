import express from 'express';
import Project from '../models/Project.js';
import Post from '../models/Post.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const COMPLEMENTARY_SKILLS = {
  React: ['TypeScript', 'Next.js', 'Tailwind CSS', 'Testing Library'],
  TypeScript: ['Node.js', 'React', 'GraphQL', 'Zod'],
  Python: ['FastAPI', 'PyTorch', 'PostgreSQL', 'Docker'],
  Java: ['Spring Boot', 'Kafka', 'Kubernetes', 'PostgreSQL'],
  'Node.js': ['Express.js', 'MongoDB', 'Socket.IO', 'Redis'],
  AI: ['LangGraph', 'Vector DBs', 'Python', 'Eval Pipelines'],
};

router.post('/profile-assistant', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    const [projectsCount, postsCount] = await Promise.all([
      Project.countDocuments({ owner: user._id }),
      Post.countDocuments({ author: user._id }),
    ]);

    let score = 35;
    const suggestions = [];

    if (user.bio && user.bio.length >= 60) {
      score += 15;
    } else {
      suggestions.push({
        category: 'Bio Impact',
        priority: 'High',
        tip: 'Expand your bio to 2-3 crisp sentences stating what systems you build, your core stack, and what kind of problems excite you.',
      });
    }

    if ((user.skills || []).length >= 5) {
      score += 15;
    } else {
      suggestions.push({
        category: 'Skill Discovery',
        priority: 'High',
        tip: 'Add at least 5 specific skills so DevConnect Developer Matching can pair you with higher-signal collaborators.',
      });
    }

    if (user.links?.github || user.githubUsername) {
      score += 12;
    } else {
      suggestions.push({
        category: 'Proof of Work',
        priority: 'Medium',
        tip: 'Connect your GitHub username so visitors can inspect your live repositories and recent push cadence right on your profile.',
      });
    }

    if (user.links?.portfolio || user.links?.linkedin) {
      score += 8;
    } else {
      suggestions.push({
        category: 'External Credibility',
        priority: 'Low',
        tip: 'Link a personal portfolio or LinkedIn profile to improve trust for Collaboration Hub founders and recruiters.',
      });
    }

    if (projectsCount >= 1) {
      score += 10;
    } else {
      suggestions.push({
        category: 'Project Showcase',
        priority: 'High',
        tip: 'Publish at least 1 shipped project with a live link or screenshot to stand out in Explore.',
      });
    }

    if (postsCount >= 1) {
      score += 5;
    } else {
      suggestions.push({
        category: 'Editorial Presence',
        priority: 'Medium',
        tip: 'Share a short engineering note or code snippet in the Home Feed to start conversations.',
      });
    }

    const topSkills = (user.skills || []).slice(0, 3);
    const skillText = topSkills.length ? topSkills.join(', ') : user.primaryLanguage || 'modern web stacks';
    const suggestedHeadline = `${user.experienceLevel || 'Product-Minded'} ${user.primaryLanguage || 'Full-Stack'} Engineer — Crafting resilient systems with ${skillText}`;
    const suggestedBio = `Building thoughtful software at the intersection of ${skillText}. ${
      projectsCount > 0
        ? `Shipped ${projectsCount} showcase ${projectsCount === 1 ? 'project' : 'projects'} on DevConnect. `
        : 'Passionate about shipping clean architectures and developer tooling. '
    }${
      user.lookingForCollaborators
        ? 'Currently open to collaborating on ambitious open-source and early-stage builds.'
        : 'Always happy to exchange architecture notes and code reviews.'
    }`;

    const existingLower = new Set((user.skills || []).map((s) => s.toLowerCase()));
    const recommendedSkills = [];
    for (const s of [user.primaryLanguage, ...(user.skills || [])]) {
      const pool = COMPLEMENTARY_SKILLS[s] || [];
      for (const candidate of pool) {
        if (!existingLower.has(candidate.toLowerCase()) && !recommendedSkills.includes(candidate)) {
          recommendedSkills.push(candidate);
        }
      }
    }

    res.json({
      completenessScore: Math.min(100, score),
      suggestions,
      suggestedHeadline,
      suggestedBio,
      recommendedSkills: recommendedSkills.slice(0, 5),
      stats: { projectsCount, postsCount },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
