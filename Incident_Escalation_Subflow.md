# Flow Designer – Incident Escalation Subflow

## Subflow name

`ARRA - Incident Escalation Notification`

## Trigger

Event: `x_arra.incident.escalation_required`

## Inputs

| Input | Type | Example |
|---|---|---|
| `incident_number` | String | INC0010023 |
| `assignment_group` | String | Payments Support |
| `priority` | String | 1 |

## Steps

1. Look up incident by number.
2. Validate that incident is still active.
3. Send notification to assignment group manager.
4. Create work note: `Escalation candidate detected by ARRA RUN automation`.
5. Create or update audit record.

## Why Flow Designer here

The scheduled job decides if escalation is needed. The subflow handles communication and operational actions. This separates decision logic from notification orchestration.
