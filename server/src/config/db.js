import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const persistentDbPath = path.resolve(__dirname, '../../data/mongodb');

let memoryServer = null;

export async function connectDatabase({ ephemeral = false } = {}) {
  const configuredUri = process.env.MONGODB_URI?.trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri);
      console.log('Connected to configured MongoDB');
      return { mode: 'external', uri: configuredUri };
    } catch (error) {
      console.warn('External MongoDB connection failed, falling back to local MongoDB:', error.message);
    }
  }

  if (ephemeral) {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'devconnect' },
    });
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    return { mode: 'memory-ephemeral', uri };
  }

  if (!fs.existsSync(persistentDbPath)) {
    fs.mkdirSync(persistentDbPath, { recursive: true });
  }

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'devconnect',
      dbPath: persistentDbPath,
      storageEngine: 'wiredTiger',
    },
  });
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`Connected to persistent local MongoDB (${persistentDbPath})`);
  return { mode: 'local-persistent', uri, dbPath: persistentDbPath };
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
