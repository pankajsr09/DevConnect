import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';

import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import { setupSocketIO } from './socket/index.js';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import postRoutes from './routes/posts.js';
import projectRoutes from './routes/projects.js';
import messageRoutes from './routes/messages.js';
import notificationRoutes from './routes/notifications.js';
import communityRoutes from './routes/communities.js';
import collaborationRoutes from './routes/collaborations.js';
import jobRoutes from './routes/jobs.js';
import snippetRoutes from './routes/snippets.js';
import githubRoutes from './routes/github.js';
import aiRoutes from './routes/ai.js';
import uploadRoutes from './routes/upload.js';
import adminRoutes from './routes/admin.js';
import { recordServerEvent } from './utils/serverDataCollector.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createAppServer() {
  const app = express();
  const server = http.createServer(app);

  const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: [clientOrigin, 'http://127.0.0.1:5173', 'http://localhost:4173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  // Record mutating user actions to the server-side activity ledger (server-only)
  app.use('/api', (req, res, next) => {
    if (process.env.NODE_ENV !== 'test' && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      res.on('finish', () => {
        if (res.statusCode < 400 && !req.originalUrl.startsWith('/api/admin')) {
          recordServerEvent({
            method: req.method,
            path: req.originalUrl,
            userId: req.user?._id || null,
            username: req.user?.username || null,
            statusCode: res.statusCode,
          });
        }
      });
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'devconnect-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/communities', communityRoutes);
  app.use('/api/collaborations', collaborationRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/snippets', snippetRoutes);
  app.use('/api/github', githubRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/admin', adminRoutes);

  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/socket.io') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  const io = new SocketIOServer(server, {
    cors: {
      origin: [clientOrigin, 'http://127.0.0.1:5173', 'http://localhost:4173'],
      credentials: true,
    },
  });
  setupSocketIO(io);

  return { app, server, io };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const PORT = Number(process.env.PORT || 5000);
  connectDatabase()
    .then(async () => {
      await seedDatabaseIfEmpty();
      const { server } = await createAppServer();
      server.listen(PORT, () => {
        console.log(`DevConnect API + Socket.IO running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start DevConnect server:', err);
      process.exit(1);
    });
}
