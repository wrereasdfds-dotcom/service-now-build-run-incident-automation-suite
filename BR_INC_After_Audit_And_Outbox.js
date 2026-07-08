/**
 * Business Rule: ARRA - Incident After Audit And Outbox
 * Table: incident
 * When: after insert/update
 * Advanced: true
 */
(function executeRule(current, previous /* null when async */) {
    var utils = new ARRAIncidentOpsUtils();

    if (current.operation() == 'insert') {
        utils.createRunAudit(current, 'incident_created', {
            priority: current.getValue('priority'),
            assignment_group: current.getDisplayValue('assignment_group')
        });
        utils.enqueueIntegrationEvent(current, 'incident.created');
        return;
    }

    if (current.priority.changes() || current.state.changes() || current.assignment_group.changes()) {
        utils.createRunAudit(current, 'incident_updated', {
            previous_priority: previous.getValue('priority'),
            new_priority: current.getValue('priority'),
            previous_state: previous.getDisplayValue('state'),
            new_state: current.getDisplayValue('state'),
            assignment_group: current.getDisplayValue('assignment_group')
        });
        utils.enqueueIntegrationEvent(current, 'incident.updated');
    }
})(current, previous);
