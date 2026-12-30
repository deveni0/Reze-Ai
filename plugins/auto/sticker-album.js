export default {
  auto: true,
  run: async (m) => {
    if (!m.message?.imageMessage) return;

    if (!global.albumBuffer) global.albumBuffer = new Map();
    const store = global.albumBuffer;
    const senderKey = `${m.chat}:${m.sender}`;
    const now = Date.now();
    const last = store.get(senderKey);

    if (last && now - last.lastAt < 3000) {
      last.lastAt = now;
      if (last.images.length < 40) {
        try {
          const buf = await m.download();
          if (buf?.length) last.images.push(buf);
        } catch {}
      }
      return;
    }

    const entry = { images: [], lastAt: now, timer: null };
    store.set(senderKey, entry);
    entry.timer = setTimeout(() => store.delete(senderKey), 60_000);
    if (entry.timer.unref) entry.timer.unref();

    try {
      const buf = await m.download();
      if (buf?.length) entry.images.push(buf);
    } catch {}
  }
};