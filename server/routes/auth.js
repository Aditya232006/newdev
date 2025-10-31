import { Router } from 'express';
import passport from 'passport';

const router = Router();

const successRedirect = process.env.CLIENT_URL || 'http://localhost:5173';
const failureRedirect = '/auth/failed';

router.get('/failed', (req, res) => {
  res.status(401).json({ error: 'Authentication failed' });
});

router.get('/me', (req, res) => {
  if (!req.user) return res.json({ authenticated: false });
  res.json({ authenticated: true, user: { id: req.user._id, name: req.user.name, email: req.user.email, avatarUrl: req.user.avatarUrl } });
});

router.post('/logout', (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.json({ ok: true });
    });
  });
});

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { failureRedirect }), (req, res) => {
  res.redirect(successRedirect);
});

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get('/github/callback', passport.authenticate('github', { failureRedirect }), (req, res) => {
  res.redirect(successRedirect);
});

export default router;


