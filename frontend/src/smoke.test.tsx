/**
 * Phase 1 smoke test.
 * Verifies the test infrastructure itself is wired correctly.
 * Will be replaced by component tests in Phase 2.
 */
import { describe, it, expect } from 'vitest';

describe('Phase 1 smoke', () => {
  it('vitest is configured and running', () => {
    expect(1 + 1).toBe(2);
  });
});
