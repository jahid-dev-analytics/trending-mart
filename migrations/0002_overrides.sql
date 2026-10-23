-- Edits made in the admin panel (/admin/products). Each row sits on top of
-- data/*.json:  key "product:<slug>" → {"price","compare_at","in_stock"}
--               key "shipping"       → {"inside_dhaka": 70, "outside_dhaka": 130}
CREATE TABLE IF NOT EXISTS overrides (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
