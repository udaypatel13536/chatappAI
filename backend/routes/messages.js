const router = require('express').Router();
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

// GET /api/rooms/:id/messages?limit=20&before=msgId
router.get('/:id/messages', verifyToken, async (req, res) => {
  try {
    const { before, after, limit = '20' } = req.query;
    const pageSize = Math.min(parseInt(limit) || 20, 100);

    const messages = await db.messages.getPage({
      roomId: req.params.id,
      before, after,
      limit: pageSize + 1
    });

    const hasMore = messages.length > pageSize;
    if (hasMore) messages.shift();

    res.json({
      messages: messages.map(formatMsg),
      hasMore,
      nextCursor: hasMore ? messages[0]?.id : null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/rooms/:id/messages/:msgId
router.delete('/:id/messages/:msgId', verifyToken, async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM messages WHERE id = $1 AND room_id = $2',
      [req.params.msgId, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });

    const msg = rows[0];
    const isSender = msg.sender_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isSender && !isAdmin)
      return res.status(403).json({ error: 'Forbidden' });

    await db.messages.delete(req.params.msgId);
    res.json({ message: 'Deleted', id: req.params.msgId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function formatMsg(row) {
  return {
    id: row.id,
    roomId: row.room_id,
    text: row.text,
    type: row.type,
    createdAt: row.created_at,
    sender: {
      userId: row.sender_id,
      username: row.username,
      role: row.sender_role
    }
  };
}

module.exports = router;
