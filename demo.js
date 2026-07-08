import { calculatePriority, routeAssignmentGroup, shouldEscalate, validateClosure, buildAuditEvent } from './triageEngine.js';

const incident = {
  number: 'INC0010023',
  impact: 2,
  urgency: 2,
  state: 'In Progress',
  openedHoursAgo: 5,
  shortDescription: 'Checkout down for several customers',
  description: 'Payment API is timing out during checkout.',
  closeCode: '',
  closeNotes: ''
};

const priority = calculatePriority(incident);
const assignmentGroup = routeAssignmentGroup(incident);
const escalationRequired = shouldEscalate({ ...incident, priority });
const closureValidation = validateClosure(incident);
const audit = buildAuditEvent(incident, 'triage', { priority, assignmentGroup, escalationRequired });

console.log(JSON.stringify({ priority, assignmentGroup, escalationRequired, closureValidation, audit }, null, 2));
