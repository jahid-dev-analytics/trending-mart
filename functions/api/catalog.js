import { settings, categories, products, json } from "../../lib/catalog.js";

export const onRequestGet = () =>
  json({ settings, categories, products }, 200, { "cache-control": "public, max-age=60" });
