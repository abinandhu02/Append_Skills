CREATE TABLE IF NOT EXISTS registrations (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  course      VARCHAR(60)  NOT NULL,
  mobile      VARCHAR(10)  NOT NULL,
  alt_mobile  VARCHAR(10)  NOT NULL,
  email       VARCHAR(150) NOT NULL,
  college     VARCHAR(150) NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_registrations_created ON registrations (created_at DESC);

ALTER TABLE registrations ADD COLUMN IF NOT EXISTS contacted BOOLEAN NOT NULL DEFAULT FALSE;
