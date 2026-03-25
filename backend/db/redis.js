const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 100, 3000),
});

redis.on('connect', () => console.log('Redis connected'));
redis.on('error', (e) => console.error('Redis error:', e.message));

const PRESENCE_TTL = 35;
const TYPING_TTL = 4;

const presence = {
  async join(roomId, userId) {
    const key = `presence:room:${roomId}:${userId}`;
    await redis.setex(key, PRESENCE_TTL, '1');
  },

  async refresh(roomId, userId) {
    const key = `presence:room:${roomId}:${userId}`;
    await redis.expire(key, PRESENCE_TTL);
  },

  async leave(roomId, userId) {
    await redis.del(`presence:room:${roomId}:${userId}`);
  },

  async getOnline(roomId) {
    const keys = await redis.keys(`presence:room:${roomId}:*`);
    return keys.map(k => k.split(':').slice(-1)[0]);
  },

  async isOnline(roomId, userId) {
    const ttl = await redis.ttl(`presence:room:${roomId}:${userId}`);
    return ttl > 0;
  },
};

const typing = {
  async start(roomId, userId) {
    await redis.setex(`typing:${roomId}:${userId}`, TYPING_TTL, '1');
  },

  async stop(roomId, userId) {
    await redis.del(`typing:${roomId}:${userId}`);
  },

  async getTyping(roomId) {
    const keys = await redis.keys(`typing:${roomId}:*`);
    return keys.map(k => k.split(':').slice(-1)[0]);
  },
};

module.exports = { redis, presence, typing };
