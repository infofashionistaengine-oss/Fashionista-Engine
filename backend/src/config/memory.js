/**
 * Stands in for Redis until the shop is live (see SHOP_LIVE in .env.example). Everything in it is lost when the server
 * restarts, so everyone is signed out then, and it works for one server only.
 */
const items = new Map(); // key -> { value, until }

export function read(key) {
  const item = items.get(key);
  if (item && item.until > Date.now()) return item;
  items.delete(key);
}
export const write = (key, value, seconds) => void items.set(key, { value, until: Date.now() + seconds * 1000 });
export const remove = (key) => items.delete(key);

/** Adds one, and starts the time at the first. Answers like the Redis scripts: the count, and the seconds left. */
export function increase(key, seconds) {
  if (!read(key)) write(key, 0, seconds);
  const item = items.get(key);
  item.value += 1;
  return [item.value, Math.ceil((item.until - Date.now()) / 1000)];
}

// Ended items nobody asks for again, such as the counters of old visitors
setInterval(() => { for (const key of items.keys()) read(key); }, 60_000).unref();

/** The Redis commands the API uses outside its scripts, in the same form. */
export const memory = {
  connect: async () => {},
  quit: async () => {},
  ping: async () => "PONG",
  get: async (key) => read(key)?.value ?? null,
  del: async (key) => Number(remove(key)),
  async set(key, value, _ex, seconds, only) {
    if (only === "NX" && read(key)) return null;
    write(key, value, seconds);
    return "OK";
  },
};
