const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

app.use('/auth', createProxyMiddleware({ target: 'http://auth:3001', changeOrigin: true }));
app.use('/posts', createProxyMiddleware({ target: 'http://posts:3002', changeOrigin: true }));
app.use('/users', createProxyMiddleware({ target: 'http://users:3003', changeOrigin: true }));

app.listen(3000, () => console.log('Gateway running'));