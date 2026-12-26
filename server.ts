import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  ServerStore,
  SessionManager,
  getAuthStatus,
  getEnvCredential,
  validatePassword,
  validateUsername,
  verifyLogin,
  verifyPassword,
} from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const store = new ServerStore();
const sessions = new SessionManager();

// Lightweight in-memory rate limiter for auth mutations
const authAttempts = new Map<string, { count: number; resetAt: number }>();
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 25;

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || 'unknown';
  return ip;
}

function checkRateLimit(req: Request, res: Response): boolean {
  const key = getClientKey(req);
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(key, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return true;
  }
  if (entry.count >= AUTH_MAX_ATTEMPTS) {
    res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
    return false;
  }
  entry.count += 1;
  return true;
}

function clearRateLimit(req: Request): void {
  authAttempts.delete(getClientKey(req));
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = sessions.verify(token);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  res.locals.sessionUsername = session.username;
  res.locals.sessionToken = token;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Baseline response hardening headers (no X-Frame-Options to preserve iframe preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public auth status check
  app.get('/api/auth/status', (req, res) => {
    const status = getAuthStatus(store);
    const token = extractBearerToken(req);
    const session = sessions.verify(token);
    res.json({
      setupRequired: status.setupRequired,
      authSource: status.authSource,
      authenticated: Boolean(session),
      username: session ? session.username : null,
    });
  });

  // One-time first-run credential setup (locked once claimed or when env credentials exist)
  app.post('/api/auth/setup', (req, res) => {
    if (!checkRateLimit(req, res)) return;
    if (getEnvCredential()) {
      res.status(409).json({
        error: 'Credentials are configured via environment secrets. Please sign in instead.',
      });
      return;
    }
    if (store.getCredential()) {
      res.status(409).json({ error: 'Owner account has already been set up. Please sign in.' });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const userErr = validateUsername(username);
    if (userErr) {
      res.status(400).json({ error: userErr });
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      res.status(400).json({ error: passErr });
      return;
    }

    const created = store.setCredential(username, password);
    sessions.revokeAll();
    const token = sessions.create(created.username);
    clearRateLimit(req);

    res.status(201).json({
      token,
      username: created.username,
      authSource: 'local',
      ...store.getDefaultPrompt(),
    });
  });

  // Standard sign in
  app.post('/api/auth/login', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username.trim() || !password) {
      res.status(400).json({ error: 'Please enter both username and password.' });
      return;
    }

    const result = verifyLogin(store, username, password);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }

    const token = sessions.create(result.username);
    clearRateLimit(req);

    res.json({
      token,
      username: result.username,
      authSource: result.authSource,
      ...store.getDefaultPrompt(),
    });
  });

  // Sign out
  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    sessions.revoke(token);
    res.json({ ok: true });
  });

  // Update owner username and/or password (protected)
  app.put('/api/auth/credentials', requireAuth, (req, res) => {
    if (getEnvCredential()) {
      res.status(409).json({
        error:
          'Credentials are managed through environment secrets (SEO_WRITER_USERNAME and SEO_WRITER_PASSWORD). Update them in Settings → Secrets.',
      });
      return;
    }

    const saved = store.getCredential();
    if (!saved) {
      res.status(409).json({ error: 'No account exists yet. Please complete setup first.' });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername = typeof req.body?.newUsername === 'string' ? req.body.newUsername : saved.username;
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !verifyPassword(currentPassword, saved.salt, saved.hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const userErr = validateUsername(newUsername);
    if (userErr) {
      res.status(400).json({ error: userErr });
      return;
    }

    const passwordToStore = newPassword || currentPassword;
    if (newPassword) {
      const passErr = validatePassword(newPassword);
      if (passErr) {
        res.status(400).json({ error: passErr });
        return;
      }
    }

    const updated = store.setCredential(newUsername, passwordToStore);
    sessions.revokeAll();
    const token = sessions.create(updated.username);

    res.json({
      token,
      username: updated.username,
      authSource: 'local',
    });
  });

  // Custom default prompt routes (protected)
  app.get('/api/settings/default-prompt', requireAuth, (_req, res) => {
    res.json(store.getDefaultPrompt());
  });

  app.put('/api/settings/default-prompt', requireAuth, (req, res) => {
    const template = typeof req.body?.template === 'string' ? req.body.template : '';
    const trimmed = template.trim();
    if (trimmed.length < 10) {
      res.status(400).json({ error: 'Default prompt template must be at least 10 characters.' });
      return;
    }
    if (template.length > 50000) {
      res.status(400).json({ error: 'Default prompt template cannot exceed 50,000 characters.' });
      return;
    }

    const saved = store.setDefaultPrompt(template);
    res.json(saved);
  });

  app.delete('/api/settings/default-prompt', requireAuth, (_req, res) => {
    const cleared = store.setDefaultPrompt(null);
    res.json(cleared);
  });

  // Catch-all for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Seo Writer server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Seo Writer server:', err);
  process.exit(1);
});
