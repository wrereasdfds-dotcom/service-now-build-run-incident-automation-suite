/**
 * Scripted REST API: ARRA Incident Diagnostics
 * Resource: GET /api/x_arra/incident_ops/v1/incident/{number}/diagnostics
 * Purpose: lightweight RUN endpoint for support teams to understand triage decisions.
 */
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var number = request.pathParams.number;
    var incidentGR = new GlideRecord('incident');
    incidentGR.addQuery('number', number);
    incidentGR.setLimit(1);
    incidentGR.query();

    if (!incidentGR.next()) {
        response.setStatus(404);
        response.setBody({ error: 'Incident not found', number: number });
        return;
    }

    var utils = new ARRAIncidentOpsUtils();
    response.setStatus(200);
    response.setBody({
        incident: utils.buildIncidentPayload(incidentGR),
        calculated_priority: utils.calculatePriority(incidentGR),
        should_escalate: utils.shouldEscalate(incidentGR),
        closure_validation: utils.validateClosure(incidentGR)
    });
})(request, response);
