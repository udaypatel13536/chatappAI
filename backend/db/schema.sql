CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username   VARCHAR(50) UNIQUE NOT NULL,
  email      VARCHAR(255),
  password_hash TEXT NOT NULL,
  role       VARCHAR(20) DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rooms (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  description TEXT DEFAULT '',
  is_private  BOOLEAN DEFAULT FALSE,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS room_members (
  room_id    UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  role       VARCHAR(20) DEFAULT 'member',
  joined_at  TIMESTAMPTZ DEFAULT NOW(),
  last_read_id UUID,
  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id    UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
  sender_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  text       TEXT NOT NULL,
  type       VARCHAR(20) DEFAULT 'text',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_room_time
  ON messages (room_id, created_at DESC);

-- Seed the default General room
INSERT INTO rooms (name, description) VALUES ('General', 'General chat room for everyone')
ON CONFLICT DO NOTHING;
