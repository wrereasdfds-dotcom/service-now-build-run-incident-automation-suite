/**
 * Name: ARRAIncidentOpsUtils
 * Type: Script Include
 * Accessible from: Server-side scripts
 * Scope recommendation: x_arra_incident_ops
 *
 * Purpose:
 * Reusable Build & Run helper for incident triage, assignment routing,
 * escalation, audit logging and integration payload generation.
 */
var ARRAIncidentOpsUtils = Class.create();
ARRAIncidentOpsUtils.prototype = {
    initialize: function () {
        this.CRITICAL_KEYWORDS = [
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
    },

    calculatePriority: function (incidentGR) {
        var impact = parseInt(incidentGR.getValue('impact'), 10) || 3;
        var urgency = parseInt(incidentGR.getValue('urgency'), 10) || 3;
        var text = this._normalize(incidentGR.getValue('short_description') + ' ' + incidentGR.getValue('description'));

        if (this._containsAny(text, this.CRITICAL_KEYWORDS) || impact === 1 || urgency === 1) {
            return 1;
        }

        if (impact === 2 && urgency <= 2) {
            return 2;
        }

        if (impact <= 2 || urgency <= 2) {
            return 3;
        }

        return 4;
    },

    resolveAssignmentGroupSysId: function (incidentGR) {
        var text = this._normalize(incidentGR.getValue('short_description') + ' ' + incidentGR.getValue('description'));
        var groupName = 'Service Desk Level 1';

        if (this._containsAny(text, ['security', 'breach', 'phishing', 'malware'])) {
            groupName = 'Security Operations';
        } else if (this._containsAny(text, ['payment', 'checkout', 'invoice', 'refund'])) {
            groupName = 'Payments Support';
        } else if (this._containsAny(text, ['login', 'password', 'mfa', 'access'])) {
            groupName = 'Identity & Access';
        } else if (this._containsAny(text, ['outage', 'slow', 'performance', 'api', 'database'])) {
            groupName = 'Platform Operations';
        }

        var groupGR = new GlideRecord('sys_user_group');
        groupGR.addQuery('name', groupName);
        groupGR.setLimit(1);
        groupGR.query();

        if (groupGR.next()) {
            return groupGR.getUniqueValue();
        }

        gs.warn('[ARRAIncidentOpsUtils] Assignment group not found: ' + groupName);
        return '';
    },

    validateClosure: function (incidentGR) {
        var state = incidentGR.getValue('state');
        var isResolving = state == '6' || state == '7'; // Resolved or Closed in common Incident state model.

        if (!isResolving) {
            return { valid: true, errors: [] };
        }

        var errors = [];
        var closeCode = incidentGR.getValue('close_code');
        var closeNotes = incidentGR.getValue('close_notes');

        if (gs.nil(closeCode)) {
            errors.push('Close code is required before resolving or closing an incident.');
        }

        if (gs.nil(closeNotes) || closeNotes.length < 20) {
            errors.push('Close notes must explain the resolution with at least 20 characters.');
        }

        return { valid: errors.length === 0, errors: errors };
    },

    shouldEscalate: function (incidentGR) {
        var priority = parseInt(incidentGR.getValue('priority'), 10) || 4;
        var state = incidentGR.getValue('state');
        var openedAt = new GlideDateTime(incidentGR.getValue('opened_at'));
        var now = new GlideDateTime();
        var ageMs = now.getNumericValue() - openedAt.getNumericValue();
        var ageHours = ageMs / 1000 / 60 / 60;
        var activeStates = ['1', '2', '3']; // New, In Progress, On Hold in common Incident state model.

        if (activeStates.indexOf(String(state)) === -1) {
            return false;
        }

        if (priority === 1 && ageHours >= 1) {
            return true;
        }

        if (priority === 2 && ageHours >= 4) {
            return true;
        }

        return false;
    },

    createRunAudit: function (incidentGR, action, details) {
        var auditGR = new GlideRecord('x_arra_incident_run_audit');
        auditGR.initialize();
        auditGR.setValue('u_incident', incidentGR.getUniqueValue());
        auditGR.setValue('u_incident_number', incidentGR.getValue('number'));
        auditGR.setValue('u_action', action);
        auditGR.setValue('u_details', JSON.stringify(details || {}));
        auditGR.setValue('u_executed_by', gs.getUserID());
        auditGR.insert();
    },

    enqueueIntegrationEvent: function (incidentGR, eventType) {
        var outboxGR = new GlideRecord('x_arra_integration_outbox');
        outboxGR.initialize();
        outboxGR.setValue('u_source_table', incidentGR.getTableName());
        outboxGR.setValue('u_source_record', incidentGR.getUniqueValue());
        outboxGR.setValue('u_event_type', eventType);
        outboxGR.setValue('u_payload', JSON.stringify(this.buildIncidentPayload(incidentGR)));
        outboxGR.setValue('u_status', 'ready');
        outboxGR.insert();
    },

    buildIncidentPayload: function (incidentGR) {
        return {
            number: incidentGR.getValue('number'),
            sys_id: incidentGR.getUniqueValue(),
            priority: incidentGR.getValue('priority'),
            impact: incidentGR.getValue('impact'),
            urgency: incidentGR.getValue('urgency'),
            state: incidentGR.getDisplayValue('state'),
            assignment_group: incidentGR.getDisplayValue('assignment_group'),
            short_description: incidentGR.getValue('short_description'),
            updated_on: incidentGR.getValue('sys_updated_on')
        };
    },

    _containsAny: function (text, keywords) {
        for (var i = 0; i < keywords.length; i++) {
            if (text.indexOf(keywords[i]) > -1) {
                return true;
            }
        }
        return false;
    },

    _normalize: function (value) {
        return String(value || '').toLowerCase().trim();
    },

    type: 'ARRAIncidentOpsUtils'
};
