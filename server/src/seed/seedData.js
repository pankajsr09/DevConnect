import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Project from '../models/Project.js';
import Community from '../models/Community.js';
import Collaboration from '../models/Collaboration.js';
import Job from '../models/Job.js';
import Snippet from '../models/Snippet.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';

export async function seedDatabaseIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const passwordHash = await bcrypt.hash('devconnect123', 10);

  const users = await User.insertMany([
    {
      name: 'Elena Vance',
      username: 'elenavance',
      email: 'elena@devconnect.dev',
      passwordHash,
      headline: 'Staff Systems & Frontend Architect • Building high-craft dev tools',
      bio: 'Designing low-latency developer interfaces, editorial design systems, and distributed WebSocket runtimes. Previously led UI infrastructure at two developer-tool startups.',
      location: 'San Francisco, CA',
      avatar: 'https://api.dicebear.com/9.x/notionists/svg?seed=elenavance&backgroundColor=c8f63a',
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      skills: ['React', 'TypeScript', 'Node.js', 'Socket.IO', 'Tailwind CSS', 'Framer Motion'],
      primaryLanguage: 'TypeScript',
      experienceLevel: 'Staff',
      lookingForCollaborators: true,
      collaboratorNote: 'Looking for a Rust/Go backend engineer to co-build an open-source edge telemetry inspector.',
      links: {
        github: 'https://github.com/vercel',
        linkedin: 'https://linkedin.com',
        portfolio: 'https://elenavance.dev',
      },
      githubUsername: 'vercel',
    },
    {
      name: 'Marcus Chen',
      username: 'marcuschen',
      email: 'marcus@devconnect.dev',
      passwordHash,
      headline: 'AI & Python Infrastructure Engineer • Agents, RAG & Eval Harnesses',
      bio: 'Shipping deterministic evaluation pipelines for LLM agents. Obsessed with FastAPI, PyTorch, and clean observability.',
      location: 'Seattle, WA',
      avatar: 'https://api.dicebear.com/9.x/notionists/svg?seed=marcuschen&backgroundColor=e4e1d8',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      skills: ['Python', 'AI', 'FastAPI', 'PyTorch', 'Docker', 'PostgreSQL'],
      primaryLanguage: 'Python',
      experienceLevel: 'Senior',
      lookingForCollaborators: true,
      collaboratorNote: 'Seeking a React + D3 engineer to visualize real-time agent trace trees.',
      links: {
        github: 'https://github.com/langchain-ai',
        linkedin: 'https://linkedin.com',
        portfolio: 'https://marcuschen.io',
      },
      githubUsername: 'fastapi',
    },
    {
      name: 'Aria Patel',
      username: 'ariapatel',
      email: 'aria@devconnect.dev',
      passwordHash,
      headline: 'Distributed Backend & Java Engineer • Event-driven architectures',
      bio: 'Designing high-throughput Kafka pipelines, Spring Boot microservices, and resilient MongoDB schemas for fintech platforms.',
      location: 'London, UK',
      avatar: 'https://api.dicebear.com/9.x/notionists/svg?seed=ariapatel&backgroundColor=d8f3dc',
      coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
      skills: ['Java', 'Spring Boot', 'Kafka', 'MongoDB', 'Kubernetes', 'Redis'],
      primaryLanguage: 'Java',
      experienceLevel: 'Senior',
      lookingForCollaborators: false,
      links: {
        github: 'https://github.com/spring-projects',
        linkedin: 'https://linkedin.com',
        portfolio: 'https://ariapatel.codes',
      },
      githubUsername: 'spring-projects',
    },
    {
      name: 'Soren Lindqvist',
      username: 'soren',
      email: 'soren@devconnect.dev',
      passwordHash,
      headline: 'Creative Technologist & Full-Stack Builder • WebGL + React',
      bio: 'Bridging editorial typography with interactive web graphics. Building open-source motion primitives and micro-SaaS products.',
      location: 'Stockholm, SE',
      avatar: 'https://api.dicebear.com/9.x/notionists/svg?seed=soren&backgroundColor=fde68a',
      coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      skills: ['React', 'JavaScript', 'Framer Motion', 'Three.js', 'Node.js', 'CSS'],
      primaryLanguage: 'JavaScript',
      experienceLevel: 'Mid-Level',
      lookingForCollaborators: true,
      collaboratorNote: 'Open to teaming up on design-heavy developer products and hackathons.',
      links: {
        github: 'https://github.com/pmndrs',
        linkedin: 'https://linkedin.com',
        portfolio: 'https://soren.studio',
      },
      githubUsername: 'pmndrs',
    },
  ]);

  const [elena, marcus, aria, soren] = users;

  // Wire follow relationships
  elena.following = [marcus._id, aria._id, soren._id];
  elena.followers = [marcus._id, soren._id];
  marcus.following = [elena._id, aria._id];
  marcus.followers = [elena._id];
  aria.following = [elena._id];
  aria.followers = [elena._id, marcus._id];
  soren.following = [elena._id];
  soren.followers = [elena._id];
  await Promise.all(users.map((u) => u.save()));

  const communities = await Community.insertMany([
    {
      name: 'React & UI Craft',
      slug: 'react',
      description: 'Deep dives into React 19 concurrent rendering, accessible component primitives, Framer Motion choreography, and editorial web design.',
      category: 'Frontend',
      accentColor: '#C8F63A',
      tags: ['React', 'TypeScript', 'Motion', 'Design Systems'],
      creator: elena._id,
      members: [elena._id, soren._id],
    },
    {
      name: 'Python Systems',
      slug: 'python',
      description: 'Asyncio internals, FastAPI production patterns, typing discipline, and high-performance data tooling in modern Python.',
      category: 'Backend',
      accentColor: '#38BDF8',
      tags: ['Python', 'FastAPI', 'Asyncio', 'Data'],
      creator: marcus._id,
      members: [marcus._id, elena._id],
    },
    {
      name: 'Java & JVM Architecture',
      slug: 'java',
      description: 'Virtual threads in Java 21+, Spring Boot 3, Kafka event streaming, and zero-downtime distributed deployments.',
      category: 'Systems',
      accentColor: '#FB923C',
      tags: ['Java', 'Spring Boot', 'Kafka', 'JVM'],
      creator: aria._id,
      members: [aria._id, marcus._id],
    },
    {
      name: 'AI Engineering Guild',
      slug: 'ai',
      description: 'Practical LLM agents, retrieval evaluation, local inference, and shipping AI features that feel fast and deterministic.',
      category: 'AI / ML',
      accentColor: '#A78BFA',
      tags: ['AI', 'Agents', 'Evals', 'RAG'],
      creator: marcus._id,
      members: [marcus._id, elena._id, aria._id, soren._id],
    },
  ]);

  const posts = await Post.insertMany([
    {
      author: elena._id,
      content:
        'We rebuilt our Socket.IO presence layer to batch typing & heartbeat updates every 150ms instead of emitting per keystroke. Dropped p99 socket CPU by 62% while making chat feel instantaneous.\n\nHere is the lightweight throttle helper we shipped:',
      codeSnippet: {
        filename: 'presenceThrottle.ts',
        language: 'typescript',
        code: `export function createTypingEmitter(emit: (active: boolean) => void, delay = 1400) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let active = false;

  return () => {
    if (!active) {
      active = true;
      emit(true);
    }
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      active = false;
      emit(false);
    }, delay);
  };
}`,
      },
      tags: ['TypeScript', 'SocketIO', 'Architecture'],
      community: communities[0]._id,
      likes: [marcus._id, aria._id, soren._id],
      shares: 14,
      comments: [
        {
          author: marcus._id,
          text: 'Clean pattern. Guarding the initial emit with `active` prevents flooding the socket on fast typers.',
        },
        {
          author: soren._id,
          text: 'Stealing this for our collaborative canvas cursor presence!',
        },
      ],
    },
    {
      author: marcus._id,
      content:
        'Hot take: 80% of "AI agent failures" in production are actually missing structured validation at tool boundaries. Before adding another prompt rule, add a strict schema check and deterministic retry.',
      image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1000&q=80',
      tags: ['AI', 'Python', 'Reliability'],
      community: communities[3]._id,
      likes: [elena._id, aria._id],
      shares: 9,
      comments: [
        {
          author: aria._id,
          text: '100%. Same lesson as event-driven microservices—validate contracts at the edge.',
        },
      ],
    },
    {
      author: aria._id,
      content:
        'Benchmarked Java 21 Virtual Threads against a tuned reactive WebFlux pipeline on 10k concurrent MongoDB + Redis lookups. Throughput was within 4%—and our debugging stack traces became readable again.',
      codeSnippet: {
        filename: 'VirtualExecutorConfig.java',
        language: 'java',
        code: `@Bean
Executor taskExecutor() {
    return Executors.newVirtualThreadPerTaskExecutor();
}`,
      },
      tags: ['Java', 'Performance', 'Backend'],
      community: communities[2]._id,
      likes: [elena._id, marcus._id],
      shares: 21,
      comments: [],
    },
    {
      author: soren._id,
      content:
        'Editorial typography + warm ivory surfaces beat generic dark-blue SaaS gradients every single time. When developers read code all day, calm contrast and crisp hierarchy are a feature.',
      tags: ['DesignSystems', 'React', 'Frontend'],
      community: communities[0]._id,
      likes: [elena._id],
      shares: 6,
      comments: [],
    },
  ]);

  elena.bookmarks = [posts[1]._id];
  await elena.save();

  await Project.insertMany([
    {
      owner: elena._id,
      title: 'PulseGrid — Distributed Socket Telemetry',
      tagline: 'Real-time WebSocket & Socket.IO frame inspector with flamegraph latency heatmaps.',
      description:
        'Built to debug multi-room real-time apps without grepping logs. Captures socket events, room fan-out timings, and memory pressure in a minimalist editorial dashboard.',
      screenshots: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80'],
      techStack: ['React', 'TypeScript', 'Socket.IO', 'Node.js', 'Tailwind CSS'],
      githubUrl: 'https://github.com/vercel/next.js',
      liveUrl: 'https://pulsegrid.example.dev',
      featured: true,
      likes: [marcus._id, aria._id, soren._id],
      comments: [{ author: marcus._id, text: 'The latency heatmap view is super crisp!' }],
    },
    {
      owner: marcus._id,
      title: 'EvalBench — Deterministic Agent Test Runner',
      tagline: 'Pytest-inspired evaluation suite for multi-step tool-calling agents.',
      description:
        'Run 200+ regression scenarios against local or cloud LLMs with diffable trace snapshots, token cost budgets, and CI exit codes.',
      screenshots: ['https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1000&q=80'],
      techStack: ['Python', 'FastAPI', 'PyTorch', 'React', 'Docker'],
      githubUrl: 'https://github.com/fastapi/fastapi',
      liveUrl: 'https://evalbench.example.dev',
      featured: true,
      likes: [elena._id, soren._id],
      comments: [],
    },
    {
      owner: aria._id,
      title: 'LedgerStream — Idempotent Kafka Outbox',
      tagline: 'Zero-loss transactional outbox starter for Java 21 + MongoDB.',
      description:
        'Eliminates dual-write race conditions between MongoDB change streams and Kafka topics with built-in dead-letter replay.',
      screenshots: ['https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80'],
      techStack: ['Java', 'Spring Boot', 'Kafka', 'MongoDB'],
      githubUrl: 'https://github.com/spring-projects/spring-boot',
      liveUrl: 'https://ledgerstream.example.dev',
      featured: false,
      likes: [elena._id, marcus._id],
      comments: [],
    },
  ]);

  await Collaboration.insertMany([
    {
      creator: elena._id,
      title: 'EdgeTrace — Open-Source Distributed Request Visualizer',
      summary:
        'Building a lightweight alternative to heavy APM dashboards. We already have the React editorial canvas and WebSocket ingestion prototype—looking for systems and visualization collaborators.',
      rolesNeeded: ['Go / Rust Ingestion Engineer', 'Data Visualization Engineer'],
      techStack: ['TypeScript', 'React', 'Go', 'ClickHouse'],
      commitment: '8-10 hrs / week',
      stage: 'Prototype',
      repoUrl: 'https://github.com/vercel',
      applications: [
        {
          applicant: soren._id,
          role: 'Data Visualization Engineer',
          message: 'I have built custom canvas timeline charts with 60fps zoom/pan in React—would love to own the trace waterfall.',
          status: 'pending',
        },
      ],
    },
    {
      creator: marcus._id,
      title: 'PromptDiff — Git-Native Prompt & Eval Versioning',
      summary:
        'A CLI + web workbench that treats prompts and eval datasets like migrations. Looking for a frontend partner to polish the diff viewer.',
      rolesNeeded: ['Frontend Engineer (React)', 'Developer Advocate'],
      techStack: ['Python', 'FastAPI', 'React', 'Tailwind CSS'],
      commitment: 'Weekends',
      stage: 'MVP',
      repoUrl: 'https://github.com/fastapi',
      applications: [],
    },
  ]);

  await Job.insertMany([
    {
      postedBy: elena._id,
      title: 'Senior Frontend Systems Engineer',
      company: 'LinearCraft Labs',
      location: 'Remote (US / EU)',
      remote: true,
      type: 'Full-time',
      salaryRange: '$165k - $205k + Equity',
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
      description:
        'Own our multiplayer workspace canvas, keyboard-first command palette, and design system tokens. We ship weekly and value craft.',
      applyUrl: 'https://devconnect.dev/jobs/linearcraft',
    },
    {
      postedBy: marcus._id,
      title: 'AI Infrastructure Engineer',
      company: 'SynthFlow',
      location: 'San Francisco or Remote',
      remote: true,
      type: 'Full-time',
      salaryRange: '$175k - $220k',
      techStack: ['Python', 'FastAPI', 'PyTorch', 'Kubernetes'],
      description:
        'Scale low-latency model routing, evaluation pipelines, and observability tooling for enterprise developer workflows.',
      applyUrl: 'https://devconnect.dev/jobs/synthflow',
    },
    {
      postedBy: aria._id,
      title: 'Staff Distributed Systems Engineer',
      company: 'VaultScale',
      location: 'London / Hybrid',
      remote: false,
      type: 'Full-time',
      salaryRange: '£130k - £160k',
      techStack: ['Java', 'Spring Boot', 'Kafka', 'MongoDB'],
      description:
        'Architect high-reliability settlement pipelines processing 40k+ events per second with strict idempotency guarantees.',
      applyUrl: 'https://devconnect.dev/jobs/vaultscale',
    },
  ]);

  await Snippet.insertMany([
    {
      author: elena._id,
      title: 'Zero-Dependency Event Bus (Typed)',
      description: 'Type-safe pub/sub micro-bus in 22 lines of TypeScript.',
      language: 'javascript',
      code: `function createBus() {
  const listeners = new Map();
  return {
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
      return () => listeners.get(event)?.delete(fn);
    },
    emit(event, data) {
      listeners.get(event)?.forEach((fn) => fn(data));
    }
  };
}

const bus = createBus();
bus.on('deploy', (env) => console.log('Shipped to:', env));
bus.emit('deploy', 'production-eu-1');`,
      likes: [marcus._id, soren._id],
      forks: 7,
    },
    {
      author: soren._id,
      title: 'Editorial Gradient & Grid Badge Demo',
      description: 'Interactive HTML/CSS card preview you can run directly in the Code Playground.',
      language: 'html',
      code: `<div style="font-family: system-ui; padding: 24px; background: #141413; color: #f4f2ec; border-radius: 12px; border: 1px solid #2c2e28;">
  <span style="background: #c8f63a; color: #141413; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;">LIVE BUILD</span>
  <h2 style="margin: 14px 0 6px;">DevConnect Playground</h2>
  <p style="margin: 0; color: #9c9a92;">Edit HTML or JavaScript and execute in a sandboxed frame.</p>
</div>`,
      likes: [elena._id],
      forks: 4,
    },
  ]);

  // Seed initial 1-to-1 conversation for Elena & Marcus
  const conv = await Conversation.create({
    participants: [elena._id, marcus._id],
  });
  const msg1 = await Message.create({
    conversation: conv._id,
    sender: marcus._id,
    recipient: elena._id,
    text: 'Hey Elena! Saw your typing throttle snippet on the feed—super clean. Want to test it with our EvalBench live trace stream?',
    readBy: [marcus._id, elena._id],
    readAt: new Date(),
  });
  const msg2 = await Message.create({
    conversation: conv._id,
    sender: elena._id,
    recipient: marcus._id,
    text: 'Absolutely! Let us wire it up on a feature branch this week.',
    readBy: [elena._id, marcus._id],
    readAt: new Date(),
  });
  conv.lastMessage = msg2._id;
  conv.lastMessageAt = new Date();
  await conv.save();

  await Notification.insertMany([
    {
      recipient: elena._id,
      actor: marcus._id,
      type: 'comment',
      title: 'Marcus Chen commented on your post',
      body: 'Clean pattern. Guarding the initial emit with `active` prevents flooding...',
      link: '/feed',
      read: false,
    },
    {
      recipient: elena._id,
      actor: soren._id,
      type: 'collaboration',
      title: 'Soren Lindqvist applied as Data Visualization Engineer',
      body: 'Project: EdgeTrace — Open-Source Distributed Request Visualizer',
      link: '/collaborate',
      read: false,
    },
    {
      recipient: elena._id,
      actor: aria._id,
      type: 'project_like',
      title: 'Aria Patel starred your project PulseGrid',
      body: 'Real-time WebSocket & Socket.IO frame inspector',
      link: '/projects',
      read: true,
    },
  ]);

  console.log('Seeded DevConnect editorial sample dataset (demo user: elena@devconnect.dev / devconnect123)');
}
