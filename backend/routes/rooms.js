const router = require('express').Router();
const db = require('../db');
const { presence } = require('../db/redis');
const { verifyToken } = require('../middleware/auth');

// GET /api/rooms
router.get('/', verifyToken, async (req, res) => {
  try {
    const { rows } = await db.rooms.list();
    // Check membership for current user
    const enriched = await Promise.all(rows.map(async (r) => {
      const { rows: memberCheck } = await db.rooms.isMember(r.id, req.user.id);
      return {
        id: r.id,
        name: r.name,
        description: r.description,
        isPrivate: r.is_private,
        createdBy: r.created_by,
        createdAt: r.created_at,
        memberCount: r.member_count,
        isMember: memberCheck.length > 0,
      };
    }));
    res.json(enriched);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/rooms
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });

    const room = await db.transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO rooms (name, description, is_private, created_by)
         VALUES ($1,$2,$3,$4) RETURNING *`,
        [name, description || '', !!isPrivate, req.user.id]
      );
      await client.query(
        `INSERT INTO room_members (room_id, user_id, role)
         VALUES ($1, $2, 'admin')`,
        [rows[0].id, req.user.id]
      );
      return rows[0];
    });

    res.status(201).json({
      id: room.id,
      name: room.name,
      description: room.description,
      isPrivate: room.is_private,
      createdBy: room.created_by,
      createdAt: room.created_at,
      memberCount: 1,
      isMember: true,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/rooms/:id/join
router.post('/:id/join', verifyToken, async (req, res) => {
  try {
    await db.rooms.addMember(req.params.id, req.user.id);
    res.json({ message: 'Joined' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/rooms/:id/members
router.get('/:id/members', verifyToken, async (req, res) => {
  try {
    const { rows } = await db.rooms.getMembers(req.params.id);

    const onlineIds = await presence.getOnline(req.params.id);
    const onlineSet = new Set(onlineIds);

    res.json(rows.map(m => ({
      id: m.id,
      username: m.username,
      role: m.role,
      joinedAt: m.joined_at,
      isOnline: onlineSet.has(m.id),
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/rooms/:id/online
router.get('/:id/online', verifyToken, async (req, res) => {
  try {
    const online = await presence.getOnline(req.params.id);
    res.json({ online, count: online.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
