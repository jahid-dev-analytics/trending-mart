-- Orders placed from the website. Items are stored as a JSON snapshot so an
-- order keeps its original price even if products.json changes later.
CREATE TABLE IF NOT EXISTS orders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no    TEXT UNIQUE,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT,
  status      TEXT NOT NULL DEFAULT 'new',  -- new | confirmed | shipped | delivered | cancelled | returned
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  address     TEXT NOT NULL,
  area        TEXT NOT NULL,
  note        TEXT,
  items_json  TEXT NOT NULL,
  subtotal    INTEGER NOT NULL,
  delivery    INTEGER NOT NULL,
  total       INTEGER NOT NULL,
  source      TEXT,
  campaign    TEXT,
  admin_note  TEXT,
  ip          TEXT,
  user_agent  TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_status  ON orders(status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_phone   ON orders(phone, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_ip      ON orders(ip, created_at);
