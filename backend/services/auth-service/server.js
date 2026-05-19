const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'auth-service',
        timestamp: Date.now(),
        uptime: process.uptime()
    });
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP auth_requests_total Total auth requests
# TYPE auth_requests_total counter
auth_requests_total 100

# HELP auth_service_up Service status
# TYPE auth_service_up gauge
auth_service_up 1

# HELP auth_latency_seconds Auth request latency
# TYPE auth_latency_seconds histogram
auth_latency_seconds_bucket{le="0.1"} 50
auth_latency_seconds_bucket{le="0.5"} 95
auth_latency_seconds_bucket{le="1"} 100
auth_latency_seconds_sum 25.5
auth_latency_seconds_count 100
    `);
});

// API endpoints
app.post('/auth/register', async (req, res) => {
    const { email, password, name } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }
    
    res.status(201).json({
        message: 'User registered successfully',
        user_id: Math.floor(Math.random() * 10000),
        email
    });
});

app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }
    
    res.json({
        message: 'Login successful',
        token: `jwt-token-${Date.now()}`,
        user: { email, name: email.split('@')[0] }
    });
});

app.get('/auth/verify', async (req, res) => {
    const token = req.headers.authorization;
    
    if (!token) {
        return res.status(401).json({ error: 'Token required' });
    }
    
    res.json({ valid: true, user_id: 123 });
});

app.listen(PORT, () => {
    console.log(`Auth Service running on port ${PORT}`);
});