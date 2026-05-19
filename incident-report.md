# INCIDENT REPORT

## Incident Summary
Backend service became unavailable for 2 minutes

## Severity: MEDIUM
- Impact: API unavailable
- Detection time: 30 seconds

## Timeline
| Time | Event |
|------|-------|
| 23:00 | Container stopped |
| 23:01 | Prometheus detected DOWN |
| 23:02 | Logs analyzed |
| 23:03 | Container restarted |
| 23:04 | Service UP again |

## Root Cause
Manual container stop (simulated incident)

## Mitigation Steps
- `docker start social_backend`

## Resolution Confirmation
- Prometheus shows UP
- API responds on port 3000