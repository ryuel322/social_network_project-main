const express = require('express');
const app = express();
const PORT = process.env.PORT || 3006;

let users = [
    { id: 1, name: 'Admin User', email: 'admin@example.com', role: 'admin', created_at: '2024-01-01' },
    { id: 2, name: 'Test User', email: 'test@example.com', role: 'user', created_at: '2024-01-02' }
];

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'user-profile-service',
        timestamp: Date.now(),
        users_count: users.length
    });
});

// Metrics
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP user_requests_total Total user requests
# TYPE user_requests_total counter
user_requests_total 100

# HELP user_service_up Service status
# TYPE user_service_up gauge
user_service_up 1

# HELP users_total Total registered users
# TYPE users_total gauge
users_total ${users.length}
    `);
});

// API endpoints
app.get('/users', (req, res) => {
    res.json({
        success: true,
        count: users.length,
        data: users
    });
});

app.get('/users/:id', (req, res) => {
    const user = users.find(u => u.id === parseInt(req.params.id));
    
    if (user) {
        res.json({ success: true, data: user });
    } else {
        res.status(404).json({ success: false, error: 'User not found' });
    }
});

app.post('/users', (req, res) => {
    const { name, email, role } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email required' });
    }
    
    const newUser = {
        id: users.length + 1,
        name,
        email,
        role: role || 'user',
        created_at: new Date().toISOString().split('T')[0]
    };
    
    users.push(newUser);
    
    res.status(201).json({ success: true, data: newUser });
});

app.put('/users/:id', (req, res) => {
    const user = users.find(u => u.id === parseInt(req.params.id));
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const { name, email, role } = req.body;
    
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    
    res.json({ success: true, data: user });
});

app.listen(PORT, () => {
    console.log(`User Profile Service running on port ${PORT}`);
});