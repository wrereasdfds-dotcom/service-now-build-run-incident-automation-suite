# Security Model Proposal

## Roles

| Role | Purpose |
|---|---|
| `x_arra_incident_ops.admin` | Full configuration access |
| `x_arra_incident_ops.run` | Read audit and run diagnostics |
| `x_arra_incident_ops.integration` | Process outbox records |

## ACL Recommendations

- `x_arra_incident_run_audit`: read for admin/run, write only for admin/system.
- `x_arra_integration_outbox`: read for admin/integration, write only for admin/system.
- Scripted REST API: require authenticated user with `x_arra_incident_ops.run`.
- Avoid exposing close notes or sensitive descriptions to external tools unless approved by security.
