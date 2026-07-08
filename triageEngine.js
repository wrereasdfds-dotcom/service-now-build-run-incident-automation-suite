const CRITICAL_KEYWORDS = [
  'payment down',
  'checkout down',
  'data breach',
  'security incident',
  'production outage',
  'major incident',
  'vip customer',
  'cannot login',
  'all users impacted'
];

const ROUTING_RULES = [
  { group: 'Security Operations', keywords: ['security', 'breach', 'phishing', 'malware'] },
  { group: 'Payments Support', keywords: ['payment', 'checkout', 'invoice', 'refund'] },
  { group: 'Identity & Access', keywords: ['login', 'password', 'mfa', 'access'] },
  { group: 'Platform Operations', keywords: ['outage', 'slow', 'performance', 'api', 'database'] }
];

function normalize(value = '') {
  return String(value).trim().toLowerCase();
}

export function calculatePriority({ impact = 3, urgency = 3, shortDescription = '', description = '' }) {
  const text = normalize(`${shortDescription} ${description}`);
  const keywordHit = CRITICAL_KEYWORDS.some((keyword) => text.includes(keyword));

  if (keywordHit || Number(impact) === 1 || Number(urgency) === 1) {
    return 1;
  }

  if (Number(impact) === 2 && Number(urgency) <= 2) {
    return 2;
  }

  if (Number(impact) <= 2 || Number(urgency) <= 2) {
    return 3;
  }

  return 4;
}

export function routeAssignmentGroup({ shortDescription = '', description = '' }) {
  const text = normalize(`${shortDescription} ${description}`);
  const rule = ROUTING_RULES.find((item) => item.keywords.some((keyword) => text.includes(keyword)));
  return rule ? rule.group : 'Service Desk Level 1';
}

export function shouldEscalate({ priority, state, openedHoursAgo }) {
  const activeStates = ['new', 'in progress', 'on hold'];

  if (!activeStates.includes(normalize(state))) {
    return false;
  }

  if (Number(priority) === 1 && Number(openedHoursAgo) >= 1) {
    return true;
  }

  if (Number(priority) === 2 && Number(openedHoursAgo) >= 4) {
    return true;
  }

  return false;
}

export function validateClosure({ state, closeCode, closeNotes }) {
  if (normalize(state) !== 'closed' && normalize(state) !== 'resolved') {
    return { valid: true, errors: [] };
  }

  const errors = [];

  if (!closeCode) {
    errors.push('Close code is required before resolving or closing an incident.');
  }

  if (!closeNotes || String(closeNotes).trim().length < 20) {
    errors.push('Close notes must explain the resolution with at least 20 characters.');
  }

  return { valid: errors.length === 0, errors };
}

export function buildAuditEvent(record, action, decision) {
  return {
    source: 'ARRA Incident Automation Suite',
    number: record.number,
    action,
    decision,
    generatedAt: new Date().toISOString()
  };
}
