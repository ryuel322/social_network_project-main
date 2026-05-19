require('dotenv').config();
const express = require('express');
const client = require('prom-client');
const { Pool } = require('pg');

const app = express();
app.use(express.json());


const pool = new Pool({
  host: process.env.DB_HOST,
  user: "user",
  password: "pass",
  database: "appdb",
  port: 5432
});


client.collectDefaultMetrics();

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});


app.get('/posts', async (req, res) => {
  const result = await pool.query("SELECT NOW()");
  res.json(result.rows);
});

app.listen(3002, () => console.log('Post service running'));