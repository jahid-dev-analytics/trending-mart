-- Products, categories and uploaded images now live in D1 so the admin panel
-- (/admin/products) can add and edit everything. Rows below are the products
-- that used to be in data/products.json.
CREATE TABLE IF NOT EXISTS categories (
  slug       TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  sort       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  slug        TEXT PRIMARY KEY,
  category    TEXT NOT NULL,
  sku         TEXT NOT NULL,
  name        TEXT NOT NULL,
  name_en     TEXT NOT NULL DEFAULT '',
  short       TEXT NOT NULL DEFAULT '',
  price       INTEGER NOT NULL,
  compare_at  INTEGER NOT NULL DEFAULT 0,
  in_stock    INTEGER NOT NULL DEFAULT 1,
  active      INTEGER NOT NULL DEFAULT 1,   -- 0 = hidden from the shop
  images      TEXT NOT NULL DEFAULT '[]',
  og_image    TEXT NOT NULL DEFAULT '',
  video       TEXT NOT NULL DEFAULT '',
  features    TEXT NOT NULL DEFAULT '[]',
  steps       TEXT NOT NULL DEFAULT '[]',
  specs       TEXT NOT NULL DEFAULT '[]',
  in_box      TEXT NOT NULL DEFAULT '[]',
  faq         TEXT NOT NULL DEFAULT '[]',
  reviews     TEXT NOT NULL DEFAULT '[]',
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Photos uploaded from the admin panel, stored base64 (served at /img/u/<id>.jpg).
CREATE TABLE IF NOT EXISTS images (
  id          TEXT PRIMARY KEY,
  mime        TEXT NOT NULL,
  data        TEXT NOT NULL,
  size        INTEGER NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO categories (slug, name, sort) VALUES ('toys', 'খেলনা', 0);
INSERT OR IGNORE INTO products (slug, category, sku, name, name_en, short, price, compare_at, in_stock, images, og_image, video, features, steps, specs, in_box, faq, reviews, sort)
VALUES ('flying-orb', 'toys', 'TM-ORB-01', 'ফ্লাইং অর্ব বল', 'Flying Orb Ball', 'হাতের ইশারায় উড়ে, ঘুরে আবার হাতে ফিরে আসে। রঙিন LED আলোয় রাতে আরও জমজমাট।', 1290, 1890, 1, '["/img/flying-orb/orb-1.webp", "/img/flying-orb/orb-2.webp"]', '/img/flying-orb/og.jpg', '', '[{"icon": "hand", "title": "হাতের ইশারায় কন্ট্রোল", "text": "নিচে হাত রাখলে উপরে ওঠে, হাত সরালে নেমে আসে। কোনো রিমোট লাগে না।"}, {"icon": "orbit", "title": "৩৬০° বুমেরাং উড়ান", "text": "ছুঁড়ে দিলে ঘুরে ঘুরে আবার আপনার কাছেই ফিরে আসে।"}, {"icon": "light", "title": "রঙিন LED লাইট", "text": "উড়ার সময় ঝলমলে আলো, অন্ধকার ঘরে দেখতে দারুণ লাগে।"}, {"icon": "battery", "title": "USB রিচার্জেবল", "text": "আলাদা ব্যাটারি কিনতে হয় না, মোবাইলের চার্জারেই চার্জ হয়।"}, {"icon": "shield", "title": "সেফটি কেজ", "text": "পাখাগুলো খাঁচার ভিতরে থাকে, তাই হাতে বা দেয়ালে লাগলেও সমস্যা নেই।"}, {"icon": "gift", "title": "গিফটের জন্য সেরা", "text": "জন্মদিন বা যেকোনো উপলক্ষে ছোট-বড় সবার পছন্দের উপহার।"}]', '[{"title": "চার্জ দিন", "text": "USB কেবল দিয়ে ২৫–৪০ মিনিট চার্জ দিন।"}, {"title": "সুইচ অন করুন", "text": "বলটি হাতে ধরে নিচের সুইচ অন করুন, পাখা ঘুরবে।"}, {"title": "ছেড়ে দিন, খেলুন", "text": "আলতো করে উপরে ছুঁড়ে দিন, নিচে হাত রেখে নিয়ন্ত্রণ করুন।"}]', '[["উড়ার সময়", "প্রায় ৮–১০ মিনিট"], ["চার্জ হওয়ার সময়", "২৫–৪০ মিনিট"], ["চার্জিং", "USB কেবল (সাথে দেওয়া)"], ["আকার", "প্রায় ১০–১২ সেমি"], ["বয়স", "৮ বছর ও তার বেশি"]]', '["১টি ফ্লাইং অর্ব বল", "১টি USB চার্জিং কেবল", "ব্যবহার নির্দেশিকা"]', '[{"q": "টাকা কখন দিতে হবে?", "a": "পণ্য হাতে পেয়ে, দেখে তারপর ডেলিভারি ম্যানকে টাকা দিবেন। আগে কোনো টাকা দিতে হবে না।"}, {"q": "ডেলিভারি কতদিনে পাবো?", "a": "ঢাকার ভিতরে ১–২ দিন, ঢাকার বাইরে ২–৪ দিন।"}, {"q": "বাচ্চারা কি নিরাপদে খেলতে পারবে?", "a": "পাখাগুলো সেফটি কেজের ভিতরে থাকে। তবে ছোট বাচ্চারা বড়দের সামনে খেললে ভালো, আর মুখের কাছে উড়াবেন না।"}, {"q": "পণ্যে সমস্যা থাকলে কী করবো?", "a": "ডেলিভারির সময় ডেলিভারি ম্যানের সামনেই চেক করে নিন। সমস্যা থাকলে আমাদের ফোন করুন।"}]', '[]', 0);

-- Price/stock edits made since 0002 move onto the product row itself.
UPDATE products SET
  price      = COALESCE((SELECT json_extract(value, '$.price')      FROM overrides WHERE key = 'product:' || products.slug), price),
  compare_at = COALESCE((SELECT json_extract(value, '$.compare_at') FROM overrides WHERE key = 'product:' || products.slug), compare_at),
  in_stock   = COALESCE((SELECT json_extract(value, '$.in_stock')   FROM overrides WHERE key = 'product:' || products.slug), in_stock);
DELETE FROM overrides WHERE key LIKE 'product:%';
