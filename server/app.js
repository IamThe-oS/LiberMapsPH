const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local');

const env = require('./config/env');
const User = require('./models/user');
const ExpressError = require('./utils/ExpressError');
const userRoutes = require('./routes/users');
const libraryRoutes = require('./routes/libraries');
const reviewRoutes = require('./routes/reviews');

function createApp(options = {}) {
  const app = express();
  const useMemorySession = Boolean(options.useMemorySession);

  if (env.isProd) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: [
            "'self'",
            'data:',
            'blob:',
            'https://res.cloudinary.com',
            'https://images.unsplash.com',
            'https://upload.wikimedia.org',
            'https://*.basemaps.cartocdn.com',
            'https://server.arcgisonline.com',
            'https://*.tile.openstreetmap.org',
          ],
          connectSrc: [
            "'self'",
            'https://nominatim.openstreetmap.org',
            'https://*.basemaps.cartocdn.com',
            'https://server.arcgisonline.com',
          ],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: env.isProd ? env.CLIENT_URL : [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(mongoSanitize());

  const sessionConfig = {
    name: 'libermaps.sid',
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: 1000 * 60 * 60 * 24 * 14,
    },
  };

  if (!useMemorySession && env.NODE_ENV !== 'test') {
    sessionConfig.store = MongoStore.create({
      mongoUrl: env.MONGODB_URI,
      touchAfter: 24 * 3600,
    });
  }

  app.use(session(sessionConfig));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy(User.authenticate()));
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());

  if (env.NODE_ENV !== 'test') {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many authentication attempts, please try again later.' },
    });
    app.use('/api/v1/auth', authLimiter);
  }

  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok', service: 'libermapsph-api' });
  });

  app.use('/api/v1/auth', userRoutes);
  app.use('/api/v1/libraries', libraryRoutes);
  app.use('/api/v1/libraries/:id/reviews', reviewRoutes);

  // Serve built React frontend in production if present.
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.all('/api/*', (_req, _res, next) => {
    next(new ExpressError(404, 'API endpoint not found'));
  });

  app.use((err, _req, res, _next) => {
    const statusCode = err.statusCode || 500;
    const message =
      statusCode >= 500 && env.isProd ? 'Something went wrong on the server' : err.message || 'Server error';
    res.status(statusCode).json({ error: message });
  });

  return app;
}

module.exports = { createApp };