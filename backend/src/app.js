const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const { corsOriginValidator } = require('./utils/corsOrigin');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// On tourne derrière un tunnel ngrok (X-Forwarded-For présent) : nécessaire
// pour qu'express-rate-limit identifie correctement les clients.
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: corsOriginValidator, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Trop de tentatives de connexion, réessayez plus tard.' },
});
app.use('/api/auth/login', authLimiter);

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Trop de demandes d'inscription depuis cette adresse, réessayez plus tard." },
});
app.use('/api/auth/signup', signupLimiter);

app.use('/uploads', express.static(path.resolve(process.cwd(), env.uploadDir)));

app.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
