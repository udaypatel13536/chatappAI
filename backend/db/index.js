const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => console.log('PostgreSQL connected'));
pool.on('error', (err) => console.error('PostgreSQL error:', err.message));

const db = {
  query: (text, params) => pool.query(text, params),

  async transaction(callback) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  users: {
    create({ username, email, passwordHash }) {
      return pool.query(
        `INSERT INTO users (username, email, password_hash)
         VALUES ($1, $2, $3) RETURNING *`,
        [username, email || null, passwordHash]
      );
    },
    findByUsername(username) {
      return pool.query('SELECT * FROM users WHERE username = $1', [username]);
    },
    findById(id) {
      return pool.query('SELECT * FROM users WHERE id = $1', [id]);
    },
  },

  rooms: {
    list() {
      return pool.query(
        `SELECT r.*, COUNT(rm.user_id)::int AS member_count
         FROM rooms r
         LEFT JOIN room_members rm ON rm.room_id = r.id
         GROUP BY r.id
         ORDER BY r.created_at`
      );
    },
    create({ name, description, isPrivate, createdBy }) {
      return pool.query(
        `INSERT INTO rooms (name, description, is_private, created_by)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [name, description || '', !!isPrivate, createdBy]
      );
    },
    addMember(roomId, userId, role = 'member') {
      return pool.query(
        `INSERT INTO room_members (room_id, user_id, role)
         VALUES ($1, $2, $3)
         ON CONFLICT (room_id, user_id) DO NOTHING`,
        [roomId, userId, role]
      );
    },
    getMembers(roomId) {
      return pool.query(
        `SELECT u.id, u.username, rm.role, rm.joined_at
         FROM room_members rm
         JOIN users u ON u.id = rm.user_id
         WHERE rm.room_id = $1
         ORDER BY rm.joined_at`,
        [roomId]
      );
    },
    updateLastRead(roomId, userId, messageId) {
      return pool.query(
        `UPDATE room_members SET last_read_id = $3
         WHERE room_id = $1 AND user_id = $2`,
        [roomId, userId, messageId]
      );
    },
    isMember(roomId, userId) {
      return pool.query(
        `SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2`,
        [roomId, userId]
      );
    },
  },

  messages: {
    save({ id, roomId, senderId, text, type = 'text' }) {
      return pool.query(
        `INSERT INTO messages (id, room_id, sender_id, text, type)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [id, roomId, senderId, text, type]
      );
    },

    async getPage({ roomId, before, after, limit = 20 }) {
      let query, params;

      if (before) {
        query = `
          SELECT m.*, u.username, u.role as sender_role
          FROM messages m
          LEFT JOIN users u ON u.id = m.sender_id
          WHERE m.room_id = $1
            AND m.created_at < (SELECT created_at FROM messages WHERE id = $2)
          ORDER BY m.created_at DESC
          LIMIT $3`;
        params = [roomId, before, limit];
      } else if (after) {
        query = `
          SELECT m.*, u.username, u.role as sender_role
          FROM messages m
          LEFT JOIN users u ON u.id = m.sender_id
          WHERE m.room_id = $1
            AND m.created_at > (SELECT created_at FROM messages WHERE id = $2)
          ORDER BY m.created_at ASC
          LIMIT $3`;
        params = [roomId, after, limit];
      } else {
        query = `
          SELECT m.*, u.username, u.role as sender_role
          FROM messages m
          LEFT JOIN users u ON u.id = m.sender_id
          WHERE m.room_id = $1
          ORDER BY m.created_at DESC
          LIMIT $2`;
        params = [roomId, limit];
      }

      const { rows } = await pool.query(query, params);
      return rows.reverse();
    },

    delete(id) {
      return pool.query('DELETE FROM messages WHERE id = $1 RETURNING *', [id]);
    },
  },
};

module.exports = db;
