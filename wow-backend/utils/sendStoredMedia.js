const DATA_URL = /^data:([^;,]+)?(?:;charset=[^;,]+)?;base64,([\s\S]+)$/i;

// Serves one stored data-URL (or remote URL) as a real file response.
// The homepage must not receive every video and banner inside one JSON body.
export function sendStoredMedia(req, res, value, fallbackType = 'application/octet-stream') {
  if (!value || typeof value !== 'string') {
    res.status(404).end();
    return;
  }

  if (/^https?:\/\//i.test(value)) {
    res.redirect(value);
    return;
  }

  const match = value.match(DATA_URL);
  if (!match) {
    res.status(404).end();
    return;
  }

  const buf = Buffer.from(match[2], 'base64');
  const type = match[1] || fallbackType;
  const total = buf.length;

  res.set('Content-Type', type);
  res.set('Accept-Ranges', 'bytes');
  res.set('Cache-Control', 'public, max-age=86400');

  const range = req.headers.range;
  if (range) {
    const parts = String(range).match(/bytes=(\d+)-(\d+)?/);
    if (!parts) {
      res.status(416).set('Content-Range', `bytes */${total}`).end();
      return;
    }
    const start = Number(parts[1]);
    const end = parts[2] ? Number(parts[2]) : total - 1;
    if (start >= total || end >= total || start > end) {
      res.status(416).set('Content-Range', `bytes */${total}`).end();
      return;
    }
    res.status(206);
    res.set('Content-Range', `bytes ${start}-${end}/${total}`);
    res.set('Content-Length', String(end - start + 1));
    res.end(buf.subarray(start, end + 1));
    return;
  }

  res.set('Content-Length', String(total));
  res.end(buf);
}
