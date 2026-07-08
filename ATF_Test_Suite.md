# ATF Test Suite – Incident Automation

## Test 1 – Critical keyword creates P1

**Given** a new incident with short description: `Production outage on checkout`  
**And** impact = 3, urgency = 3  
**When** the incident is submitted  
**Then** priority becomes `1 - Critical`  
**And** an audit record is created.

## Test 2 – Payment issue routes to Payments Support

**Given** a new incident containing `payment`, `checkout`, or `refund`  
**When** the incident is submitted  
**Then** assignment group is `Payments Support`.

## Test 3 – Closure validation blocks poor resolution notes

**Given** an active incident  
**When** an agent tries to resolve it without close code or with short close notes  
**Then** the update is blocked  
**And** the user sees a clear error message.

## Test 4 – After update creates outbox record

**Given** an existing incident  
**When** priority, state, or assignment group changes  
**Then** one `x_arra_integration_outbox` record is created with status `ready`.

## Test 5 – Scheduled job detects stuck P1/P2

**Given** an active P1 incident opened more than 1 hour ago  
**When** the scheduled job runs  
**Then** a RUN audit record is created  
**And** an escalation event is queued.
