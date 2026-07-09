const express = require('express');
const router = express.Router();

// GET /computers - Get all computers
router.get('/', async (req, res) => {
  try {
    const pool = req.app.get('db');
    const result = await pool.query('SELECT * FROM computers ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error retrieving computer records' });
  }
});

// GET /computers/:id - Get computer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = req.app.get('db');
    const result = await pool.query('SELECT * FROM computers WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Computer not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error retrieving computer record' });
  }
});

// POST /computers - Add new computer
router.post('/', async (req, res) => {
  try {
    const { computer_name, brand, cpu, ram, storage, status } = req.body;
    
    // Simple validation
    if (!computer_name || !brand || !cpu || !ram || !storage || !status) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const pool = req.app.get('db');
    const result = await pool.query(
      'INSERT INTO computers (computer_name, brand, cpu, ram, storage, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [computer_name, brand, cpu, ram, storage, status]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error creating computer record' });
  }
});

// PUT /computers/:id - Update computer by ID
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { computer_name, brand, cpu, ram, storage, status } = req.body;
    
    // Simple validation
    if (!computer_name || !brand || !cpu || !ram || !storage || !status) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const pool = req.app.get('db');
    const checkResult = await pool.query('SELECT * FROM computers WHERE id = $1', [id]);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Computer not found' });
    }
    
    const result = await pool.query(
      'UPDATE computers SET computer_name = $1, brand = $2, cpu = $3, ram = $4, storage = $5, status = $6 WHERE id = $7 RETURNING *',
      [computer_name, brand, cpu, ram, storage, status, id]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error updating computer record' });
  }
});

// DELETE /computers/:id - Delete computer by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = req.app.get('db');
    
    const checkResult = await pool.query('SELECT * FROM computers WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Computer not found' });
    }
    
    await pool.query('DELETE FROM computers WHERE id = $1', [id]);
    res.json({ message: `Computer with ID ${id} deleted successfully` });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error deleting computer record' });
  }
});

module.exports = router;
