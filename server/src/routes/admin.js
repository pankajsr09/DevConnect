import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  collectAllPlatformData,
  collectUserData,
  saveServerSnapshot,
} from '../utils/serverDataCollector.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ledgerFile = path.resolve(__dirname, '../../data/activity-ledger.jsonl');

const router = express.Router();

export function getAdminSecret() {
  return process.env.ADMIN_SECRET || 'devconnect_server_admin_only';
}

function requireAdminSecret(req, res, next) {
  const provided = req.headers['x-admin-secret'];
  if (!provided || provided !== getAdminSecret()) {
    return res.status(403).json({
      error: 'Forbidden: server-side database manager credentials required',
    });
  }
  next();
}

router.use(requireAdminSecret);

router.get('/data', async (_req, res) => {
  try {
    const data = await collectAllPlatformData();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/users/:identifier/data', async (req, res) => {
  try {
    const result = await collectUserData(req.params.identifier);
    if (!result) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/snapshot', async (_req, res) => {
  try {
    const saved = await saveServerSnapshot();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/ledger', (_req, res) => {
  try {
    if (!fs.existsSync(ledgerFile)) {
      return res.json({ events: [] });
    }
    const lines = fs
      .readFileSync(ledgerFile, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .slice(-200)
      .map((line) => JSON.parse(line));
    res.json({ events: lines });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
