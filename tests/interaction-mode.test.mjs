import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveInitialMode } from '../src/lib/interaction-mode.js';

// BuildingPlan mobile round 2026-11-13, issue 3 (a): a new record opened in view mode hid its
// schema defaults; new records start in edit mode, as Reform opens them.
test('a new record starts in edit mode whatever the configured default', () => {
  for (const defaultMode of ['view', 'readonly', 'edit', undefined])
    assert.equal(resolveInitialMode({ recordKind: 'new', defaultMode }), 'edit');
});

test('an existing record opens in the configured default mode', () => {
  assert.equal(resolveInitialMode({ recordKind: 'existing', defaultMode: 'view' }), 'readonly');
  assert.equal(resolveInitialMode({ recordKind: 'existing', defaultMode: 'edit' }), 'edit');
  assert.equal(resolveInitialMode({ defaultMode: 'readonly' }), 'readonly');
  assert.equal(resolveInitialMode({}), 'edit');
});

test('an explicit mode wins', () => {
  assert.equal(resolveInitialMode({ mode: 'view', recordKind: 'new' }), 'readonly');
  assert.equal(resolveInitialMode({ mode: 'edit', defaultMode: 'view' }), 'edit');
});
