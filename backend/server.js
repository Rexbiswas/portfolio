import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import express from 'express';
import osAiRoutes from './src/routes/osAiRoutes.js';
import weatherRoutes from './src/routes/weatherRoutes.js';

export function createApp() {
  const app = express();

  const allowedOrigins = new Set(
    (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Malformed JSON error handler
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        error: 'Malformed JSON request body.',
        code: 'MALFORMED_JSON',
      });
    }
    return next(err);
  });

  app.use('/api/os-ai', osAiRoutes);
  app.use('/api/weather', weatherRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  return app;
}

const isMainModule =
  typeof process !== 'undefined' &&
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const port = Number(process.env.PORT) || 4000;
  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`Portfolio OS AI backend listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
