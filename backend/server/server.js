require('dotenv').config();
const express = require('express');
const client = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';


const register = new client.Registry();


const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'status'],
  registers: [register]
});


const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1],
  registers: [register]
});


app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestsTotal.inc({ method: req.method, status: res.statusCode });
    httpRequestDuration.observe({ method: req.method }, duration);
  });
  
  next();
});


app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: Date.now() });
});


app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});


app.get('/api/test', (req, res) => {
  res.json({ message: 'ok', time: Date.now() });
});


app.use(express.static('public'));

app.listen(PORT, HOST, () => {
  console.log(`Server: http://${HOST}:${PORT}`);
  console.log(`Metrics: http://${HOST}:${PORT}/metrics`);
});