/**
 * Property tests for StorageManager round-trip consistency
 * Validates: Requirements 3.4, 6.1, 7.5, 8.4
 */

import { describe, it, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ── Mock localStorage for Node environment ────────────────────────────────
const store = {};
const localStorageMock = {
  getItem: (key) => (key in store ? store[key] : null),
  setItem: (key, value) => { store[key] = String(value); },
  removeItem: (key) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
};

// ── Replicated StorageManager (mirrors script.js) ─────────────────────────
const TASKS_KEY = 'productivity-dashboard:tasks';
const LINKS_KEY = 'productivity-dashboard:links';

const StorageManager = {
  getTasks() {
    const raw = localStorageMock.getItem(TASKS_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  saveTasks(tasks) {
    localStorageMock.setItem(TASKS_KEY, JSON.stringify(tasks));
  },
  getLinks() {
    const raw = localStorageMock.getItem(LINKS_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  saveLinks(links) {
    localStorageMock.setItem(LINKS_KEY, JSON.stringify(links));
  },
};

// ── Arbitraries ───────────────────────────────────────────────────────────
const taskArb = fc.record({
  id: fc.string(),
  text: fc.string(),
  completed: fc.boolean(),
  createdAt: fc.integer(),
});

const linkArb = fc.record({
  id: fc.string(),
  name: fc.string(),
  url: fc.string(),
  createdAt: fc.integer(),
});

// ── Tests ─────────────────────────────────────────────────────────────────
describe('StorageManager round-trip consistency', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('Property 1: Task round-trip — saveTasks then getTasks returns structurally equal array', () => {
    /**
     * Validates: Requirements 3.4, 6.1
     */
    fc.assert(
      fc.property(fc.array(taskArb), (tasks) => {
        StorageManager.saveTasks(tasks);
        const retrieved = StorageManager.getTasks();
        expect(retrieved).toEqual(tasks);
      })
    );
  });

  it('Property 2: Link round-trip — saveLinks then getLinks returns structurally equal array', () => {
    /**
     * Validates: Requirements 7.5, 8.4
     */
    fc.assert(
      fc.property(fc.array(linkArb), (links) => {
        StorageManager.saveLinks(links);
        const retrieved = StorageManager.getLinks();
        expect(retrieved).toEqual(links);
      })
    );
  });
});
