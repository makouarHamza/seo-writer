import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ServerStore,
  SessionManager,
  getAuthStatus,
  hashPassword,
  timingSafeEqualText,
  validatePassword,
  validateUsername,
  verifyLogin,
  verifyPassword,
} from './store';

function withTempStore(fn: (store: ServerStore) => void) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-writer-test-'));
  try {
    const store = new ServerStore(dir);
    fn(store);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('hashPassword produces unique salts and verifies accurately', () => {
  const first = hashPassword('StrongPass123!');
  const second = hashPassword('StrongPass123!');
  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.hash, second.hash);
  assert.equal(verifyPassword('StrongPass123!', first.salt, first.hash), true);
  assert.equal(verifyPassword('WrongPass123!', first.salt, first.hash), false);
});

test('timingSafeEqualText compares strings securely', () => {
  assert.equal(timingSafeEqualText('admin', 'admin'), true);
  assert.equal(timingSafeEqualText('admin', 'admin2'), false);
  assert.equal(timingSafeEqualText('abc', 'def'), false);
});

test('validateUsername and validatePassword enforce bounds', () => {
  assert.equal(validateUsername('seo_owner'), null);
  assert.ok(validateUsername('ab') !== null);
  assert.ok(validateUsername('bad user!') !== null);
  assert.equal(validatePassword('12345678'), null);
  assert.ok(validatePassword('short') !== null);
});

test('ServerStore handles first-run setup, login, credential rotation, and prompt storage', () => {
  delete process.env.SEO_WRITER_USERNAME;
  delete process.env.SEO_WRITER_PASSWORD;

  withTempStore((store) => {
    const initial = getAuthStatus(store);
    assert.equal(initial.setupRequired, true);
    assert.equal(initial.authSource, 'local');

    store.setCredential('writer', 'InitialPass!9');
    const afterSetup = getAuthStatus(store);
    assert.equal(afterSetup.setupRequired, false);
    assert.equal(afterSetup.activeUsername, 'writer');

    const okLogin = verifyLogin(store, 'writer', 'InitialPass!9');
    assert.equal(okLogin.ok, true);

    const badLogin = verifyLogin(store, 'writer', 'WrongPass!9');
    assert.equal(badLogin.ok, false);

    store.setCredential('new_writer', 'UpdatedPass!9');
    assert.equal(verifyLogin(store, 'writer', 'InitialPass!9').ok, false);
    assert.equal(verifyLogin(store, 'new_writer', 'UpdatedPass!9').ok, true);

    assert.equal(store.getDefaultPrompt().defaultPromptTemplate, null);
    const saved = store.setDefaultPrompt('Custom template for {{main_keyword}}');
    assert.equal(saved.defaultPromptTemplate, 'Custom template for {{main_keyword}}');
    assert.ok(typeof saved.defaultPromptUpdatedAt === 'number');

    const cleared = store.setDefaultPrompt(null);
    assert.equal(cleared.defaultPromptTemplate, null);
  });
});

test('environment credentials override saved local credential', () => {
  withTempStore((store) => {
    store.setCredential('localuser', 'LocalPassword1!');
    process.env.SEO_WRITER_USERNAME = 'envowner';
    process.env.SEO_WRITER_PASSWORD = 'EnvPassword123!';
    try {
      const status = getAuthStatus(store);
      assert.equal(status.authSource, 'env');
      assert.equal(status.setupRequired, false);
      assert.equal(verifyLogin(store, 'localuser', 'LocalPassword1!').ok, false);
      assert.equal(verifyLogin(store, 'envowner', 'EnvPassword123!').ok, true);
    } finally {
      delete process.env.SEO_WRITER_USERNAME;
      delete process.env.SEO_WRITER_PASSWORD;
    }
  });
});

test('SessionManager creates, verifies, and revokes bearer tokens', () => {
  const manager = new SessionManager(1000);
  const token = manager.create('editor');
  const session = manager.verify(token);
  assert.equal(session?.username, 'editor');
  manager.revoke(token);
  assert.equal(manager.verify(token), null);
});
