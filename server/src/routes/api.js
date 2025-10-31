import { Router } from 'express';
import axios from 'axios';
import { Search } from '../models/Search.js';

const router = Router();

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

router.get('/top-searches', async (_req, res) => {
  const top = await Search.aggregate([
    { $group: { _id: '$term', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);
  res.json(top.map(t => ({ term: t._id, count: t.count })));
});

router.post('/search', requireAuth, async (req, res) => {
  const { term } = req.body || {};
  if (!term || typeof term !== 'string') return res.status(400).json({ error: 'term required' });
  await Search.create({ userId: req.user._id, term, timestamp: new Date() });
  const url = `https://api.unsplash.com/search/photos`;
  try {
    const { data } = await axios.get(url, {
      params: { query: term, per_page: 30 },
      headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` },
    });
    const images = (data.results || []).map(r => ({
      id: r.id,
      alt: r.alt_description,
      thumb: r.urls.small,
      full: r.urls.full,
      width: r.width,
      height: r.height,
      user: r.user?.name,
    }));
    res.json({ term, total: data.total, total_pages: data.total_pages, images });
  } catch (e) {
    res.status(500).json({ error: 'Unsplash request failed' });
  }
});

router.get('/history', requireAuth, async (req, res) => {
  const history = await Search.find({ userId: req.user._id }).sort({ timestamp: -1 }).limit(50).lean();
  res.json(history.map(h => ({ term: h.term, timestamp: h.timestamp })));
});

export default router;


