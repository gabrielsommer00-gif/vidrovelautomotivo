import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectMercadoLivreUrl } from './src/lib/mercadoLivreParser.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasMercadoLivreToken: Boolean(process.env.MERCADO_LIVRE_ACCESS_TOKEN?.trim()),
    });
  });

  app.post('/api/mercadolivre/inspect', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length > 500) {
      res.status(400).json({ error: 'URL inválida ou ausente.' });
      return;
    }

    try {
      const result = await inspectMercadoLivreUrl(
        rawUrl,
        process.env.MERCADO_LIVRE_ACCESS_TOKEN
      );
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível inspecionar o link do Mercado Livre.';
      res.status(400).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VIDROVEL server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
