const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: 'username and password required' });

    const hash = await bcrypt.hash(password, 10);

    const { rows } = await db.users.create({
      username, email, passwordHash: hash
    });
    const user = rows[0];

    // Auto-join the General channel
    const { rows: generalRows } = await db.query(
      "SELECT id FROM rooms WHERE name = 'General' LIMIT 1"
    );
    if (generalRows[0])
      await db.rooms.addMember(generalRows[0].id, user.id);

    res.status(201).json({ token: signToken(user), user: safe(user) });

  } catch (err) {
    if (err.code === '23505')
      return res.status(409).json({ error: 'Username already taken' });
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const { rows } = await db.users.findByUsername(username);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Invalid credentials' });

    res.json({ token: signToken(user), user: safe(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
  const { rows } = await db.users.findById(req.user.id);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json({ user: safe(rows[0]) });
});

function signToken(u) {
  return jwt.sign(
    { id: u.id, username: u.username, role: u.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function safe(u) {
  const { password_hash, ...rest } = u;
  return rest;
}

module.exports = router;
