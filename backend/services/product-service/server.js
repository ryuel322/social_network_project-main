const express = require('express');
const app = express();
const PORT = process.env.PORT || 3002;

// In-memory product database
let products = [
    { id: 1, name: 'Laptop', price: 999.99, stock: 10, category: 'electronics' },
    { id: 2, name: 'Mouse', price: 29.99, stock: 50, category: 'accessories' },
    { id: 3, name: 'Keyboard', price: 79.99, stock: 30, category: 'accessories' },
    { id: 4, name: 'Monitor', price: 299.99, stock: 15, category: 'electronics' },
    { id: 5, name: 'Headphones', price: 49.99, stock: 40, category: 'audio' }
];

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'product-service',
        timestamp: Date.now(),
        products_count: products.length
    });
});

// Metrics
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`
# HELP product_requests_total Total product requests
# TYPE product_requests_total counter
product_requests_total 100

# HELP product_service_up Service status
# TYPE product_service_up gauge
product_service_up 1

# HELP products_in_stock Number of products in stock
# TYPE products_in_stock gauge
products_in_stock ${products.length}
    `);
});

// API endpoints
app.get('/products', (req, res) => {
    const { category, limit = 50, offset = 0 } = req.query;
    
    let result = [...products];
    
    if (category) {
        result = result.filter(p => p.category === category);
    }
    
    const paginated = result.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
    
    res.json({
        success: true,
        count: paginated.length,
        total: result.length,
        data: paginated
    });
});

app.get('/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (product) {
        res.json({ success: true, data: product });
    } else {
        res.status(404).json({ success: false, error: 'Product not found' });
    }
});

app.post('/products', (req, res) => {
    const { name, price, stock, category } = req.body;
    
    if (!name || !price) {
        return res.status(400).json({ error: 'Name and price required' });
    }
    
    const newProduct = {
        id: products.length + 1,
        name,
        price,
        stock: stock || 0,
        category: category || 'general'
    };
    
    products.push(newProduct);
    
    res.status(201).json({ success: true, data: newProduct });
});

app.listen(PORT, () => {
    console.log(`Product Service running on port ${PORT}`);
});