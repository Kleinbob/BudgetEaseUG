const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const path = require('path');

// Load environment variables
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'budgetease-ug-secret-key';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : true,
  credentials: true
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from root directory
app.use(express.static(path.join(__dirname)));

// Database setup
const dbPath = process.env.DATABASE_URL || './budgetease.db';
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initDatabase();
  }
});
  } else {
    console.log('Connected to SQLite database.');
    initDatabase();
  }
});

// Initialize database tables
function initDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password TEXT NOT NULL,
      income REAL DEFAULT 2500000,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Expenses table
    db.run(`CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )`);

    // Goals table
    db.run(`CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      target REAL NOT NULL,
      saved REAL DEFAULT 0,
      deadline TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )`);

    // Linked accounts table
    db.run(`CREATE TABLE IF NOT EXISTS linked_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      bankId TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      emoji TEXT NOT NULL,
      accountNumber TEXT NOT NULL,
      isPrimary BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )`);

    // Loans table
    db.run(`CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      months INTEGER NOT NULL,
      purpose TEXT NOT NULL,
      interest REAL NOT NULL,
      total REAL NOT NULL,
      monthlyPayment REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      appliedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
      approvedDate DATETIME,
      nextPaymentDate DATETIME,
      FOREIGN KEY (userId) REFERENCES users (id)
    )`);
  });
}

// Middleware to verify JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

// Routes

// Register
app.post('/api/register', async (req, res) => {
  const { firstName, lastName, email, phone, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ ok: false, msg: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(`INSERT INTO users (firstName, lastName, email, phone, password, income)
            VALUES (?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone, hashedPassword, 2500000],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ ok: false, msg: 'Email already registered' });
          }
          return res.status(500).json({ ok: false, msg: 'Registration failed' });
        }

        const token = jwt.sign({ id: this.lastID, email }, JWT_SECRET);
        res.json({
          ok: true,
          user: { id: this.lastID, firstName, lastName, email, phone, income: 2500000 },
          token
        });
      });
  } catch (error) {
    res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) return res.status(500).json({ ok: false, msg: 'Server error' });
    if (!user) return res.status(400).json({ ok: false, msg: 'Invalid email or password' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ ok: false, msg: 'Invalid email or password' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ ok: true, user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      income: user.income
    }, token });
  });
});

// Get user profile
app.get('/api/user', authenticateToken, (req, res) => {
  db.get(`SELECT id, firstName, lastName, email, phone, income FROM users WHERE id = ?`,
    [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});

// Update user profile
app.put('/api/user', authenticateToken, (req, res) => {
  const { firstName, lastName, email, phone, income } = req.body;

  db.run(`UPDATE users SET firstName = ?, lastName = ?, email = ?, phone = ?, income = ? WHERE id = ?`,
    [firstName, lastName, email, phone, income, req.user.id],
    function(err) {
      if (err) return res.status(500).json({ error: 'Update failed' });
      res.json({ message: 'Profile updated' });
    });
});

// Expenses routes
app.get('/api/expenses', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM expenses WHERE userId = ? ORDER BY date DESC, createdAt DESC`,
    [req.user.id], (err, expenses) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    res.json(expenses);
  });
});

app.post('/api/expenses', authenticateToken, (req, res) => {
  const { name, category, amount, date, notes } = req.body;

  if (!name || !category || !amount || !date) {
    return res.status(400).json({ error: 'Required fields missing' });
  }

  db.run(`INSERT INTO expenses (userId, name, category, amount, date, notes)
          VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, name, category, amount, date, notes || ''],
    function(err) {
      if (err) return res.status(500).json({ error: 'Failed to add expense' });
      res.json({ id: this.lastID, message: 'Expense added' });
    });
});

// Goals routes
app.get('/api/goals', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM goals WHERE userId = ?`, [req.user.id], (err, goals) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    res.json(goals);
  });
});

app.post('/api/goals', authenticateToken, (req, res) => {
  const { name, icon, color, target, saved, deadline } = req.body;

  db.run(`INSERT INTO goals (userId, name, icon, color, target, saved, deadline)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, name, icon, color, target, saved || 0, deadline],
    function(err) {
      if (err) return res.status(500).json({ error: 'Failed to add goal' });
      res.json({ id: this.lastID, message: 'Goal added' });
    });
});

// Linked accounts routes
app.get('/api/linked-accounts', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM linked_accounts WHERE userId = ?`, [req.user.id], (err, accounts) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    res.json(accounts);
  });
});

app.post('/api/linked-accounts', authenticateToken, (req, res) => {
  const { bankId, name, type, emoji, accountNumber, isPrimary } = req.body;

  db.run(`INSERT INTO linked_accounts (userId, bankId, name, type, emoji, accountNumber, isPrimary)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, bankId, name, type, emoji, accountNumber, isPrimary ? 1 : 0],
    function(err) {
      if (err) return res.status(500).json({ error: 'Failed to link account' });
      res.json({ id: this.lastID, message: 'Account linked' });
    });
});

// Loans routes
app.get('/api/loans', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM loans WHERE userId = ?`, [req.user.id], (err, loans) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    res.json(loans);
  });
});

app.post('/api/loans', authenticateToken, (req, res) => {
  const { amount, months, purpose, interest, total, monthlyPayment } = req.body;

  db.run(`INSERT INTO loans (userId, amount, months, purpose, interest, total, monthlyPayment)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, amount, months, purpose, interest, total, monthlyPayment],
    function(err) {
      if (err) return res.status(500).json({ error: 'Failed to apply for loan' });
      res.json({ id: this.lastID, message: 'Loan application submitted' });
    });
});

// Start server
app.listen(PORT, () => {
  console.log(`BudgetEase UG server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});