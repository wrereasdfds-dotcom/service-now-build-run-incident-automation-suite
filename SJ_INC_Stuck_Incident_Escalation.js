/**
 * Scheduled Script Execution: ARRA - Stuck Incident Escalation
 * Recommended schedule: every 30 minutes during business hours or according to client RUN policy.
 * Purpose: identify active P1/P2 incidents that are not moving and create an audit trail.
 */
(function executeScheduledJob() {
    var utils = new ARRAIncidentOpsUtils();
    var incidentGR = new GlideRecord('incident');
    incidentGR.addActiveQuery();
    incidentGR.addQuery('priority', 'IN', '1,2');
    incidentGR.query();

    while (incidentGR.next()) {
        if (!utils.shouldEscalate(incidentGR)) {
            continue;
        }

        utils.createRunAudit(incidentGR, 'stuck_incident_escalation_candidate', {
            priority: incidentGR.getValue('priority'),
            state: incidentGR.getDisplayValue('state'),
            assignment_group: incidentGR.getDisplayValue('assignment_group'),
            opened_at: incidentGR.getValue('opened_at')
        });

        gs.eventQueue('x_arra.incident.escalation_required', incidentGR, incidentGR.getValue('number'), incidentGR.getDisplayValue('assignment_group'));
    }
})();
