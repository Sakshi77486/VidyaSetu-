
import 'dotenv/config';

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const API_TARGET =
  process.env.API_PROXY_TARGET || 'http://localhost:8000';

// Forward all API requests to the PostgreSQL + Prisma backend.
// Keep this BEFORE any body-parsing middleware.
app.use(
  '/api',
  createProxyMiddleware({
    target: API_TARGET,
    changeOrigin: true,
    pathRewrite: (path) => `/api${path}`,
  })
);

// Development: run the existing Vite frontend.
if (!IS_PROD) {
  const { createServer: createViteServer } = await import('vite');

  const vite = await createViteServer({
    server: {
      middlewareMode: true,
    },
    appType: 'spa',
  });

  app.use(vite.middlewares);
} else {
  // Production: serve the built frontend.
  const distDir = path.resolve(__dirname, 'dist');

  app.use(express.static(distDir));

  app.get(/.*/, (_req, res) => {
    res.sendFile(path.resolve(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VidyaSetu frontend running on port ${PORT}`);
  console.log(`API requests forwarded to ${API_TARGET}`);
});
