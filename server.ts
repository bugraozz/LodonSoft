import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Modular route imports
import { projectsRouter } from './server/routes/projects';
import { portfolioRouter } from './server/routes/portfolio';
import { servicesRouter } from './server/routes/services';
import { appointmentsRouter } from './server/routes/appointments';
import { quotesRouter } from './server/routes/quotes';
import { invoicesRouter } from './server/routes/invoices';
import { settingsRouter } from './server/routes/settings';
import { testimonialsRouter } from './server/routes/testimonials';
import { initPostgresTables, isPostgresConfigured } from './server/db/postgres';
import {
  adminAuthRouter,
  isRequestOnAdminHost,
  protectAdminMethods,
  requireAdmin,
} from './server/adminAuth';
import {
  appointmentSubmissionLimiter,
  generalApiLimiter,
  quoteSubmissionLimiter,
  testimonialSubmissionLimiter,
} from './server/middleware/rateLimit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  // Initialize PostgreSQL before accepting requests so API calls cannot race table creation.
  if (isPostgresConfigured()) {
    const initialized = await initPostgresTables();
    if (!initialized) {
      console.warn('[PostgreSQL] Continuing with the JSON file store.');
    }
  }

  // Trust first reverse proxy (e.g., Nginx on VDS) for accurate req.ip and req.hostname
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers across all responses
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (req.path.startsWith('/api') || isRequestOnAdminHost(req)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }
    next();
  });

  // Middleware
  app.use(express.json({ limit: '5mb' }));
  app.use('/api', generalApiLimiter);

  // ----------------------------------------------------
  // MODULAR REST API ROUTES
  // ----------------------------------------------------
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Lodonsoft Full-Stack Enterprise Engine',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/admin', adminAuthRouter);
  app.use('/api/projects', requireAdmin, projectsRouter);
  app.use('/api/portfolio', protectAdminMethods('POST', 'PUT', 'DELETE'), portfolioRouter);
  app.use('/api/services', protectAdminMethods('POST', 'PUT', 'DELETE'), servicesRouter);
  app.use(
    '/api/appointments',
    (req, res, next) => {
      if (req.method === 'POST') {
        appointmentSubmissionLimiter(req, res, next);
        return;
      }
      next();
    },
    protectAdminMethods('GET', 'PATCH', 'DELETE'),
    appointmentsRouter
  );
  app.use(
    '/api/quotes',
    (req, res, next) => {
      if (req.method === 'POST') {
        quoteSubmissionLimiter(req, res, next);
        return;
      }
      next();
    },
    protectAdminMethods('GET', 'PATCH', 'DELETE'),
    quotesRouter
  );
  app.use('/api/invoices', requireAdmin, invoicesRouter);
  app.use(
    '/api/settings',
    (req, res, next) => {
      if (req.method === 'GET' && req.path === '/public') {
        next();
        return;
      }
      requireAdmin(req, res, next);
    },
    settingsRouter
  );
  app.use(
    '/api/testimonials',
    (req, res, next) => {
      if (req.method === 'POST' && req.path !== '/sync-google') {
        testimonialSubmissionLimiter(req, res, next);
        return;
      }
      protectAdminMethods('POST', 'PATCH', 'DELETE')(req, res, next);
    },
    testimonialsRouter
  );

  // Return JSON 404 for unknown API routes instead of SPA index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Serve local assets and 3D models directly
  app.use('/src/assets', express.static(path.resolve(__dirname, 'src', 'assets')));
  app.use('/models', express.static(path.resolve(__dirname, 'public', 'models')));

  // ----------------------------------------------------
  // VITE DEV SERVER OR STATIC PROD SERVE
  // ----------------------------------------------------
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'))) {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server },
        // The JSON database lives inside the project root. Without this,
        // saving data (e.g. system settings) triggers a full dev reload.
        watch: isHmrDisabled
          ? null
          : {
              ignored: ['**/data/**', '**/database/**'],
            },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Lodonsoft Server] Running on http://0.0.0.0:${PORT}`);
    console.log(`[Lodonsoft Server] All REST API routes active (/api/projects, /api/portfolio, /api/services, /api/appointments, /api/quotes, /api/invoices, /api/settings, /api/testimonials)`);
  });
}

startServer().catch((err) => {
  console.error('[Lodonsoft Server Error]:', err);
  process.exit(1);
});
