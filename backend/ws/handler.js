const crypto = require('crypto');
const db = require('../db');
const { presence, typing } = require('../db/redis');

const rooms = new Map(); // roomId -> Set<ws>

module.exports = function wsHandler(ws, req, wss) {
  const { id: userId, username, role } = req.user;
  const roomId = req.roomId;

  // Register in room map + Redis presence
  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);
  ws.userId = userId;
  ws.username = username;
  ws.role = role;
  ws.roomId = roomId;
  ws.isAlive = true;

  presence.join(roomId, userId);

  broadcast(roomId, {
    type: 'user_joined',
    user: { userId, username, role }
  }, ws);

  console.log(`${username} joined room ${roomId}`);

  ws.on('message', async (raw) => {
    let data;
    try { data = JSON.parse(raw); }
    catch { return ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON' })); }

    switch (data.type) {
      case 'send_message': {
        const text = data.text?.trim();
        if (!text) break;
        const id = crypto.randomUUID();
        try {
          await db.messages.save({ id, roomId, senderId: userId, text });
        } catch (e) {
          ws.send(JSON.stringify({ type: 'error', message: 'Failed to save message' }));
          break;
        }
        broadcast(roomId, {
          type: 'new_message',
          message: {
            id, roomId, text,
            type: 'text',
            createdAt: new Date().toISOString(),
            sender: { userId, username, role }
          }
        });

        await typing.stop(roomId, userId);
        broadcast(roomId, { type: 'typing_indicator', username, isTyping: false }, ws);
        break;
      }

      case 'typing_start': {
        await typing.start(roomId, userId);
        broadcast(roomId, { type: 'typing_indicator', username, isTyping: true }, ws);
        break;
      }

      case 'typing_stop': {
        await typing.stop(roomId, userId);
        broadcast(roomId, { type: 'typing_indicator', username, isTyping: false }, ws);
        break;
      }

      case 'mark_read': {
        await db.rooms.updateLastRead(roomId, userId, data.lastReadId);
        ws.send(JSON.stringify({ type: 'read_confirmed', lastReadId: data.lastReadId }));
        break;
      }

      case 'ping': {
        ws.send(JSON.stringify({ type: 'pong' }));
        break;
      }

      default:
        ws.send(JSON.stringify({ type: 'error', message: 'Unknown event type' }));
    }
  });

  // Heartbeat pong — refresh Redis TTL
  ws.on('pong', async () => {
    ws.isAlive = true;
    await presence.refresh(roomId, userId);
  });

  ws.on('close', async () => {
    rooms.get(roomId)?.delete(ws);
    await presence.leave(roomId, userId);
    await typing.stop(roomId, userId);
    broadcast(roomId, {
      type: 'user_left',
      user: { userId, username }
    });
    console.log(`${username} left room ${roomId}`);
  });

  ws.on('error', (err) => {
    console.error(`WS error for ${username}:`, err.message);
  });
};

function broadcast(roomId, payload, excludeWs = null) {
  const clients = rooms.get(roomId);
  if (!clients) return;
  const json = JSON.stringify(payload);
  clients.forEach(c => {
    if (c !== excludeWs && c.readyState === 1) c.send(json);
  });
}

// Heartbeat — ping all sockets every 25s
setInterval(() => {
  rooms.forEach(clients => clients.forEach(ws => {
    if (!ws.isAlive) { ws.terminate(); return; }
    ws.isAlive = false;
    ws.ping();
  }));
}, 25000);
