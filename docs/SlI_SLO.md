# SLI/SLO for Social Network Microservices

## Service Level Indicators (SLIs)

### SLI #1: API Availability
- **Definition**: Percentage of successful HTTP requests (2xx, 3xx status codes)
- **Formula**: `(Successful requests / Total requests) × 100%`
- **Target SLO**: ≥ 99%
- **Measurement**: Prometheus query
```promql
sum(rate(http_requests_total{status=~"2..|3.."}[5m])) / sum(rate(http_requests_total[5m])) * 100

SLI	Target	Measurement Period
API Availability	≥ 99%	Monthly
Request Latency	≤ 200ms (p95)	5-minute rolling
Error Rate	≤ 1%	5-minute rolling
Service Uptime	100%	Real-time

Error Budget Table
Period	Total Time	Allowed Downtime	Error Budget
Daily	1,440 min	14.4 min	1%
Weekly	10,080 min	100.8 min	1%
Monthly	43,200 min	432 min	1%
Quarterly	129,600 min	1,296 min	1%
Multi-Service SLO Targets
Service	Availability	Latency (p95)	Error Rate
Auth Service	99.5%	≤200ms	≤0.5%
Product Service	99%	≤300ms	≤1%
Order Service	99.5%	≤500ms	≤0.5%
Payment Service	99%	≤400ms	≤1%
Notification Service	98%	≤500ms	≤2%
User Profile Service	99%	≤200ms	≤1%
Alerting Based on SLOs
Warning Alert (75% of error budget consumed)

    Condition: Error rate > 0.75% for 5 minutes

    Action: Investigate before SLO breach

Critical Alert (SLO breach)

    Condition: Service down for 1 minute OR Availability < 99%

    Action: Immediate incident response

yaml

groups:
  - name: slo_alerts
    interval: 30s
    rules:
      - alert: SLOBreachWarning
        expr: (sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) * 100 > 0.75
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "SLO warning - 75% of error budget consumed"
      - alert: SLOBreachCritical
        expr: up{job="auth-service"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "SLO critical - Service unavailable"

Current SLO Compliance Status
Metric	Target	Current	Status
API Availability	99%	99.9%	 Healthy
P95 Latency	≤200ms	150ms	 Healthy
Error Rate	≤1%	0.2%	 Healthy
Service Uptime	100%	100%	 Healthy



