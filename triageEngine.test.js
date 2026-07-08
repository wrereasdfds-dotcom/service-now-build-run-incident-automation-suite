import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePriority, routeAssignmentGroup, shouldEscalate, validateClosure } from '../src/triageEngine.js';

test('critical incident becomes P1 when outage keyword is present', () => {
  const priority = calculatePriority({
    impact: 3,
    urgency: 3,
    shortDescription: 'Production outage on checkout',
    description: 'All users impacted by payment down issue.'
  });

  assert.equal(priority, 1);
});

test('payment incident routes to Payments Support', () => {
  const group = routeAssignmentGroup({
    shortDescription: 'Refund failed',
    description: 'Customer cannot get refund after payment error.'
  });

  assert.equal(group, 'Payments Support');
});

test('P2 active incident older than four hours should escalate', () => {
  const escalation = shouldEscalate({ priority: 2, state: 'In Progress', openedHoursAgo: 5 });
  assert.equal(escalation, true);
});

test('closed incident requires close code and meaningful close notes', () => {
  const result = validateClosure({ state: 'Resolved', closeCode: '', closeNotes: 'fixed' });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 2);
});

test('default routing sends unknown issues to Service Desk Level 1', () => {
  const group = routeAssignmentGroup({ shortDescription: 'General question', description: 'Need help with portal navigation.' });
  assert.equal(group, 'Service Desk Level 1');
});
