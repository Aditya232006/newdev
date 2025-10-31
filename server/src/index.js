import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import morgan from 'morgan';
import passport from 'passport';
import './passport.js';
import { connectToDatabase } from './lib/db.js';
import authRouter from './routes/auth.js';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

await connectToDatabase();

app.use(morgan('dev'));
app.use(express.json());
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: 'sessions',
    }),
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, user: req.user ? { id: req.user._id, name: req.user.name } : null });
});

app.use('/auth', authRouter);
app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


