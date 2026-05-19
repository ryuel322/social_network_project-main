const express = require('express');
const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'payment-service',
        timestamp: Date.now()
    });
});

// Metrics
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP payment_requests_total Total payment requests
# TYPE payment_requests_total counter
payment_requests_total 100

# HELP payment_service_up Service status
# TYPE payment_service_up gauge
payment_service_up 1
    `);
});

// Payment processing
app.post('/payments/process', async (req, res) => {
    const { order_id, amount, payment_method } = req.body;
    
    if (!order_id || !amount) {
        return res.status(400).json({ error: 'Order ID and amount required' });
    }
    
    // Simulate payment processing
    const success = Math.random() > 0.05; // 95% success rate
    
    if (success) {
        res.json({
            success: true,
            payment_id: `pay_${Date.now()}`,
            order_id,
            amount,
            status: 'completed',
            timestamp: new Date().toISOString()
        });
    } else {
        res.status(402).json({
            success: false,
            error: 'Payment failed',
            order_id
        });
    }
});

app.get('/payments/:id', (req, res) => {
    res.json({
        success: true,
        payment_id: req.params.id,
        status: 'completed',
        amount: 100.00
    });
});

app.listen(PORT, () => {
    console.log(`Payment Service running on port ${PORT}`);
});