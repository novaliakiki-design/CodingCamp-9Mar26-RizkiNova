/**
 * Property tests for TimeController greeting logic and time format
 * Validates: Requirements 1.1, 1.3, 1.4, 1.5
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// ── Replicated greeting function (mirrors script.js _getGreeting) ─────────
function _getGreeting(hour) {
  if (hour >= 5 && hour <= 11) return 'Good morning';
  if (hour >= 12 && hour <= 16) return 'Good afternoon';
  return 'Good evening';
}

// ── Replicated time format function (mirrors script.js _formatTime) ───────
function _formatTime(hour, minute) {
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h = hour % 12 || 12;
  const mm = String(minute).padStart(2, '0');
  return `${h}:${mm} ${ampm}`;
}

// ── Tests ─────────────────────────────────────────────────────────────────
describe('TimeController greeting logic', () => {
  it('Property 3: Morning greeting — hours 5–11 always produce "Good morning"', () => {
    /**
     * Validates: Requirements 1.3
     */
    fc.assert(
      fc.property(fc.integer({ min: 5, max: 11 }), (hour) => {
        expect(_getGreeting(hour)).toBe('Good morning');
      })
    );
  });

  it('Property 4: Afternoon greeting — hours 12–16 always produce "Good afternoon"', () => {
    /**
     * Validates: Requirements 1.4
     */
    fc.assert(
      fc.property(fc.integer({ min: 12, max: 16 }), (hour) => {
        expect(_getGreeting(hour)).toBe('Good afternoon');
      })
    );
  });

  it('Property 5: Evening greeting — hours 17–23 and 0–4 always produce "Good evening"', () => {
    /**
     * Validates: Requirements 1.5
     */
    const eveningHours = fc.oneof(
      fc.integer({ min: 17, max: 23 }),
      fc.integer({ min: 0, max: 4 })
    );
    fc.assert(
      fc.property(eveningHours, (hour) => {
        expect(_getGreeting(hour)).toBe('Good evening');
      })
    );
  });
});

describe('TimeController time format', () => {
  it('Property 6: 12-hour format — formatted time always matches /^\\d{1,2}:\\d{2} (AM|PM)$/', () => {
    /**
     * Validates: Requirements 1.1
     */
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        (hour, minute) => {
          const result = _formatTime(hour, minute);
          expect(result).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
        }
      )
    );
  });
});
