# Data Model – ARRA Incident Operations

## Table: `x_arra_incident_run_audit`

Purpose: audit trail for automatic decisions and RUN events.

| Field | Type | Notes |
|---|---|---|
| `u_incident` | Reference → Incident | Source incident |
| `u_incident_number` | String | Human-readable number |
| `u_action` | String / Choice | Action name |
| `u_details` | JSON / String | Decision payload |
| `u_executed_by` | Reference → User | User/script context |
| `sys_created_on` | Date/Time | Native field |

## Table: `x_arra_integration_outbox`

Purpose: integration queue to decouple incident updates from external systems.

| Field | Type | Notes |
|---|---|---|
| `u_source_table` | String | Example: incident |
| `u_source_record` | Document ID / String | Source sys_id |
| `u_event_type` | String / Choice | incident.created, incident.updated |
| `u_payload` | JSON / String | Payload sent to external system |
| `u_status` | Choice | ready, processing, sent, failed |
| `u_retry_count` | Integer | Retry policy |
| `u_last_error` | String | Last integration error |

## Existing table touched

### `incident`

Fields used:

- `number`
- `short_description`
- `description`
- `impact`
- `urgency`
- `priority`
- `state`
- `assignment_group`
- `opened_at`
- `close_code`
- `close_notes`
