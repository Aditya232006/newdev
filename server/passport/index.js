import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import dotenv from 'dotenv';
import User from '../schemas/User.js';

dotenv.config();

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

const upsertOAuthUser = async ({ provider, profile, emails }) => {
  const email = emails && emails.length > 0 ? emails[0].value : undefined;
  const oauthId = profile.id;
  const name = profile.displayName || (profile.username ? profile.username : 'User');

  let user = await User.findOne({ provider, oauthId });
  if (!user) {
    user = new User({ provider, oauthId, email, name, avatarUrl: profile.photos?.[0]?.value });
  } else {
    user.email = user.email || email;
    user.name = user.name || name;
    user.avatarUrl = user.avatarUrl || profile.photos?.[0]?.value;
  }
  await user.save();
  return user;
};

if (process.env.GOOGLE_CLIENT_ID) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await upsertOAuthUser({ provider: 'google', profile, emails: profile.emails });
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

if (process.env.GITHUB_CLIENT_ID) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: '/auth/github/callback',
        scope: ['user:email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await upsertOAuthUser({ provider: 'github', profile, emails: profile.emails });
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

// Facebook login removed

export default passport;


