/**
 * Business Rule: ARRA - Incident Before Triage And Closure Validation
 * Table: incident
 * When: before insert/update
 * Advanced: true
 * Condition: current.operation() == 'insert' || current.operation() == 'update'
 */
(function executeRule(current, previous /* null when async */) {
    var utils = new ARRAIncidentOpsUtils();

    var validation = utils.validateClosure(current);
    if (!validation.valid) {
        for (var i = 0; i < validation.errors.length; i++) {
            gs.addErrorMessage(validation.errors[i]);
        }
        current.setAbortAction(true);
        return;
    }

    if (current.operation() == 'insert' || current.short_description.changes() || current.description.changes() || current.impact.changes() || current.urgency.changes()) {
        var calculatedPriority = utils.calculatePriority(current);
        current.setValue('priority', calculatedPriority);

        if (gs.nil(current.getValue('assignment_group'))) {
            var groupSysId = utils.resolveAssignmentGroupSysId(current);
            if (!gs.nil(groupSysId)) {
                current.setValue('assignment_group', groupSysId);
            }
        }
    }
})(current, previous);
