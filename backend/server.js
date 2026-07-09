const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const computerRoutes = require('./routes/computers');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@db:5432/computer_db'
});

// Make pool accessible in routes
app.set('db', pool);

// Helper function to wait
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Connect with retry logic and initialize database table
async function initDbWithRetry(retries = 10, delay = 5000) {
  while (retries > 0) {
    try {
      console.log('Attempting to connect to PostgreSQL database...');
      // Test database connection
      await pool.query('SELECT 1');
      console.log('Connected to Database successfully.');

      // Initialize the computers table if it doesn't exist
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS computers (
          id SERIAL PRIMARY KEY,
          computer_name VARCHAR(100) NOT NULL,
          brand VARCHAR(100) NOT NULL,
          cpu VARCHAR(100) NOT NULL,
          ram VARCHAR(50) NOT NULL,
          storage VARCHAR(50) NOT NULL,
          status VARCHAR(50) NOT NULL
        );
      `;
      await pool.query(createTableQuery);
      console.log('Table "computers" is verified/initialized.');
      return;
    } catch (err) {
      console.error(`Database connection failed: ${err.message}`);
      retries -= 1;
      if (retries === 0) {
        console.error('All database connection retries exhausted. Exiting.');
        process.exit(1);
      }
      console.log(`Retrying in ${delay / 1000} seconds... (${retries} retries remaining)`);
      await sleep(delay);
    }
  }
}

// Routes
app.use('/computers', computerRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Backend is running' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

// Start server after DB initialization
initDbWithRetry().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
