import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface StoredCredential {
  username: string;
  salt: string;
  hash: string;
  updatedAt: number;
}

export interface PersistedData {
  credential: StoredCredential | null;
  defaultPromptTemplate: string | null;
  defaultPromptUpdatedAt: number | null;
}

export interface SessionRecord {
  username: string;
  expiresAt: number;
}

export type AuthSource = 'env' | 'local';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,40}$/;

export function validateUsername(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) return 'Username is required.';
  if (!USERNAME_PATTERN.test(trimmed)) {
    return 'Username must be 3–40 characters using letters, numbers, dots, underscores, or hyphens.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (password.length > 128) return 'Password must be 128 characters or fewer.';
  return null;
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  if (!password || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeEqualText(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function getEnvCredential(): { username: string; password: string } | null {
  const username = process.env.SEO_WRITER_USERNAME?.trim() || '';
  const password = process.env.SEO_WRITER_PASSWORD || '';
  if (!username || !password) return null;
  return { username, password };
}

export class SessionManager {
  private sessions = new Map<string, SessionRecord>();
  private ttlMs: number;

  constructor(ttlMs: number = SESSION_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  create(username: string): string {
    this.prune();
    const token = crypto.randomBytes(32).toString('base64url');
    this.sessions.set(token, {
      username,
      expiresAt: Date.now() + this.ttlMs,
    });
    return token;
  }

  verify(token: string | null | undefined): SessionRecord | null {
    if (!token) return null;
    const record = this.sessions.get(token);
    if (!record) return null;
    if (Date.now() > record.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    return record;
  }

  revoke(token: string | null | undefined): void {
    if (token) this.sessions.delete(token);
  }

  revokeAll(): void {
    this.sessions.clear();
  }

  private prune(): void {
    const now = Date.now();
    for (const [token, record] of this.sessions.entries()) {
      if (now > record.expiresAt) {
        this.sessions.delete(token);
      }
    }
  }
}

function emptyData(): PersistedData {
  return {
    credential: null,
    defaultPromptTemplate: null,
    defaultPromptUpdatedAt: null,
  };
}

export class ServerStore {
  private baseDir: string;
  private filePath: string;
  private cache: PersistedData;

  constructor(baseDir: string = path.resolve(process.cwd(), '.data')) {
    this.baseDir = path.resolve(baseDir);
    const resolved = path.resolve(this.baseDir, 'seo-writer-store.json');
    if (!resolved.startsWith(this.baseDir + path.sep)) {
      throw new Error('Invalid store path');
    }
    this.filePath = resolved;
    this.cache = this.loadFromDisk();
  }

  private loadFromDisk(): PersistedData {
    try {
      if (!fs.existsSync(this.filePath)) {
        return emptyData();
      }
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      const credential =
        parsed.credential &&
        typeof parsed.credential.username === 'string' &&
        typeof parsed.credential.salt === 'string' &&
        typeof parsed.credential.hash === 'string'
          ? {
              username: parsed.credential.username,
              salt: parsed.credential.salt,
              hash: parsed.credential.hash,
              updatedAt: typeof parsed.credential.updatedAt === 'number' ? parsed.credential.updatedAt : Date.now(),
            }
          : null;

      return {
        credential,
        defaultPromptTemplate:
          typeof parsed.defaultPromptTemplate === 'string' ? parsed.defaultPromptTemplate : null,
        defaultPromptUpdatedAt:
          typeof parsed.defaultPromptUpdatedAt === 'number' ? parsed.defaultPromptUpdatedAt : null,
      };
    } catch {
      return emptyData();
    }
  }

  private saveToDisk(): void {
    fs.mkdirSync(this.baseDir, { recursive: true, mode: 0o700 });
    const tempPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(this.cache, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tempPath, this.filePath);
  }

  getCredential(): StoredCredential | null {
    return this.cache.credential;
  }

  setCredential(username: string, password: string): StoredCredential {
    const { salt, hash } = hashPassword(password);
    const record: StoredCredential = {
      username: username.trim(),
      salt,
      hash,
      updatedAt: Date.now(),
    };
    this.cache.credential = record;
    this.saveToDisk();
    return record;
  }

  getDefaultPrompt(): { defaultPromptTemplate: string | null; defaultPromptUpdatedAt: number | null } {
    return {
      defaultPromptTemplate: this.cache.defaultPromptTemplate,
      defaultPromptUpdatedAt: this.cache.defaultPromptUpdatedAt,
    };
  }

  setDefaultPrompt(template: string | null): {
    defaultPromptTemplate: string | null;
    defaultPromptUpdatedAt: number | null;
  } {
    this.cache.defaultPromptTemplate = template;
    this.cache.defaultPromptUpdatedAt = template === null ? null : Date.now();
    this.saveToDisk();
    return this.getDefaultPrompt();
  }
}

export function getAuthStatus(store: ServerStore): {
  setupRequired: boolean;
  authSource: AuthSource;
  activeUsername: string | null;
} {
  const envCred = getEnvCredential();
  if (envCred) {
    return {
      setupRequired: false,
      authSource: 'env',
      activeUsername: envCred.username,
    };
  }
  const saved = store.getCredential();
  if (!saved) {
    return {
      setupRequired: true,
      authSource: 'local',
      activeUsername: null,
    };
  }
  return {
    setupRequired: false,
    authSource: 'local',
    activeUsername: saved.username,
  };
}

export function verifyLogin(
  store: ServerStore,
  username: string,
  password: string
): { ok: true; username: string; authSource: AuthSource } | { ok: false; error: string } {
  const cleanUser = username.trim();
  const envCred = getEnvCredential();
  if (envCred) {
    const userMatch = timingSafeEqualText(cleanUser, envCred.username);
    const passMatch = timingSafeEqualText(password, envCred.password);
    if (userMatch && passMatch) {
      return { ok: true, username: envCred.username, authSource: 'env' };
    }
    return { ok: false, error: 'Invalid username or password.' };
  }

  const saved = store.getCredential();
  if (!saved) {
    return { ok: false, error: 'Account setup is required before signing in.' };
  }

  const userMatch = timingSafeEqualText(cleanUser, saved.username);
  const passMatch = verifyPassword(password, saved.salt, saved.hash);
  if (userMatch && passMatch) {
    return { ok: true, username: saved.username, authSource: 'local' };
  }
  return { ok: false, error: 'Invalid username or password.' };
}
