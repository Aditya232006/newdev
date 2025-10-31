import { Router } from 'express';
import axios from 'axios';
import Search from '../schemas/Search.js';

const router = Router();

const requireAuth = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  return res.status(401).json({ error: 'Unauthorized' });
};

const unsplash = axios.create({
  baseURL: 'https://api.unsplash.com',
  timeout: 10000,
  headers: { 'Accept': 'application/json' },
});

async function getWithRetry(url, { params, headers }, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await unsplash.get(url, { params, headers });
    } catch (err) {
      lastErr = err;
      const code = err?.code || err?.response?.status;
      // Retry on network errors/timeouts and 5xx
      const shouldRetry = code === 'ECONNABORTED' || code === 'ETIMEDOUT' || code === 'ECONNRESET' || (typeof code === 'number' && code >= 500);
      if (!shouldRetry || attempt === retries) break;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastErr;
}

router.get('/top-searches', async (req, res, next) => {
  try {
    const results = await Search.aggregate([
      { $group: { _id: '$term', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);
    res.json({ top: results.map((r) => ({ term: r._id, count: r.count })) });
  } catch (err) {
    next(err);
  }
});

router.post('/search', requireAuth, async (req, res, next) => {
  try {
    const { term } = req.body || {};
    if (!term || typeof term !== 'string') return res.status(400).json({ error: 'term is required' });

    await Search.create({ userId: req.user._id, term, timestamp: new Date() });

    const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
    if (!UNSPLASH_KEY) return res.status(500).json({ error: 'Unsplash key not configured' });

    const response = await getWithRetry('/search/photos', {
      params: { query: term, per_page: 30, orientation: 'landscape' },
      headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` },
    });

    const items = (response.data?.results || [])
      .map((img) => {
        const urls = img?.urls || {};
        const thumb = urls.small || urls.thumb || urls.small_s3 || urls.regular;
        const full = urls.full || urls.regular || urls.raw || urls.small;
        if (!thumb) return null; // filter out items without an image URL
        return {
          id: img.id,
          description: img.description || img.alt_description || '',
          thumb,
          full,
          width: img.width,
          height: img.height,
          authorName: img.user?.name,
          authorUsername: img.user?.username,
        };
      })
      .filter(Boolean);

    res.json({ term, count: items.length, items });
  } catch (err) {
    console.error('Unsplash search error:', err?.code || err?.message || err);
    next(err);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const items = await Search.find({ userId: req.user._id }).sort({ timestamp: -1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

export default router;


