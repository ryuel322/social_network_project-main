const express = require('express');
const app = express();
const PORT = process.env.PORT || 3005;

let notifications = [];
let notificationIdCounter = 1;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'notification-service',
        timestamp: Date.now()
    });
});

// Metrics
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP notification_requests_total Total notification requests
# TYPE notification_requests_total counter
notification_requests_total 100

# HELP notification_service_up Service status
# TYPE notification_service_up gauge
notification_service_up 1

# HELP notifications_sent_total Total notifications sent
# TYPE notifications_sent_total counter
notifications_sent_total ${notifications.length}
    `);
});

// Send notification
app.post('/notifications/send', (req, res) => {
    const { user_id, type, subject, message, email } = req.body;
    
    if (!user_id || !message) {
        return res.status(400).json({ error: 'User ID and message required' });
    }
    
    const notification = {
        id: notificationIdCounter++,
        user_id,
        type: type || 'email',
        subject: subject || 'Notification',
        message,
        email: email || 'user@example.com',
        status: 'sent',
        created_at: new Date().toISOString()
    };
    
    notifications.push(notification);
    
    console.log(`Notification sent to user ${user_id}: ${message}`);
    
    res.status(201).json({
        success: true,
        notification_id: notification.id,
        status: 'sent'
    });
});

app.get('/notifications/user/:user_id', (req, res) => {
    const userNotifications = notifications.filter(n => n.user_id === parseInt(req.params.user_id));
    
    res.json({
        success: true,
        count: userNotifications.length,
        data: userNotifications
    });
});

app.listen(PORT, () => {
    console.log(`Notification Service running on port ${PORT}`);
});