const express = require('express');
const app = express();
const PORT = process.env.PORT || 3003;

let orders = [];
let orderIdCounter = 1;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'order-service',
        timestamp: Date.now(),
        orders_count: orders.length
    });
});

// Metrics
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP order_requests_total Total order requests
# TYPE order_requests_total counter
order_requests_total 100

# HELP order_service_up Service status
# TYPE order_service_up gauge
order_service_up 1

# HELP orders_total Total orders created
# TYPE orders_total gauge
orders_total ${orders.length}
    `);
});

// Simulate CPU-intensive operation for capacity testing
function simulateWork(duration) {
    const start = Date.now();
    while (Date.now() - start < duration) {
        // Busy wait
    }
}

// API endpoints
app.post('/orders', async (req, res) => {
    const { product_id, quantity, user_id } = req.body;
    
    if (!product_id || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity required' });
    }
    
    // Simulate work (for capacity testing)
    simulateWork(50);
    
    const order = {
        id: orderIdCounter++,
        product_id,
        quantity,
        user_id: user_id || 1,
        status: 'created',
        total_amount: quantity * 100,
        created_at: new Date().toISOString()
    };
    
    orders.push(order);
    res.status(201).json({ success: true, data: order });
});

app.get('/orders', (req, res) => {
    const { user_id } = req.query;
    
    let result = [...orders];
    
    if (user_id) {
        result = result.filter(o => o.user_id === parseInt(user_id));
    }
    
    res.json({
        success: true,
        count: result.length,
        data: result
    });
});

app.get('/orders/:id', (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    
    if (order) {
        res.json({ success: true, data: order });
    } else {
        res.status(404).json({ success: false, error: 'Order not found' });
    }
});

app.put('/orders/:id/cancel', (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    
    order.status = 'cancelled';
    res.json({ success: true, data: order });
});

app.listen(PORT, () => {
    console.log(`Order Service running on port ${PORT}`);
});