'use strict';

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const advisorRoutes = require('./routes/advisor');
const profileRoutes = require('./routes/profile');
const schemesRoutes = require('./routes/schemes');
const marketingRoutes = require('./routes/marketing');
const customerRoutes = require('./routes/customer');
const translateRoutes = require('./routes/translate');
const healthRoutes = require('./routes/health');

const { initRAG } = require('./rag/pipeline');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
    },
  },
}));

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:3000', 'http://127.0.0.1:3000']
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (process.env.NODE_ENV !== 'production') {
      callback(null, true); // Allow all origins in development
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 15 minutes.' },
});
app.use('/api/', apiLimiter);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// ─── Static Frontend ─────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../public')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/health', healthRoutes);
app.use('/api/advisor', advisorRoutes);
app.use('/api/business-profile', profileRoutes);
app.use('/api/schemes', schemesRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/customer-message', customerRoutes);
app.use('/api/translate', translateRoutes);

// ─── SPA Fallback ─────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  const isDev = process.env.NODE_ENV !== 'production';
  console.error('[Server Error]', isDev ? err.stack : err.message);
  res.status(err.status || 500).json({
    error: 'An unexpected error occurred.',
    ...(isDev && { detail: err.message }),
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
async function start() {
  try {
    console.log('[RAG] Initializing knowledge base...');
    await initRAG();
    console.log('[RAG] Knowledge base ready.');

    app.listen(PORT, () => {
      console.log(`\n🚀 Street Vendor Digitalization Agent`);
      console.log(`   Server: http://localhost:${PORT}`);
      console.log(`   Mode:   ${process.env.NODE_ENV || 'development'}`);
      const configured = !!(process.env.WATSONX_API_KEY && process.env.WATSONX_PROJECT_ID && process.env.WATSONX_URL);
      console.log(`   AI:     ${configured ? '✅ IBM Granite (watsonx.ai)' : '⚠️  Demo Mode (no credentials)'}\n`);
    });
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

start();
