import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Project from '../models/Project.js';
import Snippet from '../models/Snippet.js';
import Community from '../models/Community.js';
import Collaboration from '../models/Collaboration.js';
import Job from '../models/Job.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataRootDir = path.resolve(__dirname, '../../data');
const snapshotsDir = path.join(dataRootDir, 'snapshots');
const ledgerFile = path.join(dataRootDir, 'activity-ledger.jsonl');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function recordServerEvent({ method, path: reqPath, userId = null, username = null, statusCode }) {
  try {
    ensureDir(dataRootDir);
    const entry = {
      timestamp: new Date().toISOString(),
      method,
      path: reqPath,
      userId: userId ? String(userId) : null,
      username: username || null,
      statusCode,
    };
    fs.appendFileSync(ledgerFile, `${JSON.stringify(entry)}\n`, 'utf8');
  } catch {
    // Non-blocking audit log write
  }
}

export async function collectAllPlatformData() {
  const [
    users,
    posts,
    projects,
    snippets,
    communities,
    collaborations,
    jobs,
    conversations,
    messages,
    notifications,
  ] = await Promise.all([
    User.find().select('-passwordHash').sort({ createdAt: -1 }),
    Post.find().populate('author', 'name username email').sort({ createdAt: -1 }),
    Project.find().populate('owner', 'name username email').sort({ createdAt: -1 }),
    Snippet.find().populate('author', 'name username email').sort({ createdAt: -1 }),
    Community.find().populate('creator', 'name username email').sort({ createdAt: -1 }),
    Collaboration.find().populate('creator', 'name username email').sort({ createdAt: -1 }),
    Job.find().populate('postedBy', 'name username email').sort({ createdAt: -1 }),
    Conversation.find().populate('participants', 'name username email').sort({ lastMessageAt: -1 }),
    Message.find()
      .populate('sender', 'name username email')
      .populate('recipient', 'name username email')
      .sort({ createdAt: 1 }),
    Notification.find()
      .populate('recipient', 'name username')
      .populate('actor', 'name username')
      .sort({ createdAt: -1 }),
  ]);

  return {
    collectedAt: new Date().toISOString(),
    summary: {
      users: users.length,
      posts: posts.length,
      projects: projects.length,
      snippets: snippets.length,
      communities: communities.length,
      collaborations: collaborations.length,
      jobs: jobs.length,
      conversations: conversations.length,
      messages: messages.length,
      notifications: notifications.length,
    },
    collections: {
      users,
      posts,
      projects,
      snippets,
      communities,
      collaborations,
      jobs,
      conversations,
      messages,
      notifications,
    },
  };
}

export async function collectUserData(usernameOrId) {
  const query = /^[0-9a-fA-F]{24}$/.test(usernameOrId)
    ? { _id: usernameOrId }
    : { username: String(usernameOrId).toLowerCase() };

  const user = await User.findOne(query)
    .select('-passwordHash')
    .populate('followers', 'name username email')
    .populate('following', 'name username email');

  if (!user) return null;
  const userId = user._id;

  const [
    posts,
    projects,
    snippets,
    communities,
    collaborationsCreated,
    collaborationApplications,
    jobsPosted,
    jobsApplied,
    messages,
    notifications,
  ] = await Promise.all([
    Post.find({ author: userId }).sort({ createdAt: -1 }),
    Project.find({ owner: userId }).sort({ createdAt: -1 }),
    Snippet.find({ author: userId }).sort({ createdAt: -1 }),
    Community.find({ $or: [{ creator: userId }, { members: userId }] }),
    Collaboration.find({ creator: userId }).sort({ createdAt: -1 }),
    Collaboration.find({ 'applications.applicant': userId }),
    Job.find({ postedBy: userId }).sort({ createdAt: -1 }),
    Job.find({ applicants: userId }),
    Message.find({ $or: [{ sender: userId }, { recipient: userId }] })
      .populate('sender', 'name username')
      .populate('recipient', 'name username')
      .sort({ createdAt: 1 }),
    Notification.find({ $or: [{ recipient: userId }, { actor: userId }] }).sort({ createdAt: -1 }),
  ]);

  return {
    collectedAt: new Date().toISOString(),
    user,
    summary: {
      posts: posts.length,
      projects: projects.length,
      snippets: snippets.length,
      communities: communities.length,
      collaborationsCreated: collaborationsCreated.length,
      collaborationApplications: collaborationApplications.length,
      jobsPosted: jobsPosted.length,
      jobsApplied: jobsApplied.length,
      messages: messages.length,
      notifications: notifications.length,
    },
    data: {
      posts,
      projects,
      snippets,
      communities,
      collaborationsCreated,
      collaborationApplications,
      jobsPosted,
      jobsApplied,
      messages,
      notifications,
    },
  };
}

export async function saveServerSnapshot() {
  ensureDir(snapshotsDir);
  const snapshot = await collectAllPlatformData();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const latestPath = path.join(snapshotsDir, 'latest-snapshot.json');
  const archivePath = path.join(snapshotsDir, `snapshot-${stamp}.json`);
  const serialized = JSON.stringify(snapshot, null, 2);

  fs.writeFileSync(latestPath, serialized, 'utf8');
  fs.writeFileSync(archivePath, serialized, 'utf8');

  return {
    latestPath,
    archivePath,
    summary: snapshot.summary,
    collectedAt: snapshot.collectedAt,
  };
}
