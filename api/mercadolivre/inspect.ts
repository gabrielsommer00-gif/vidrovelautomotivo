import { inspectMercadoLivreUrl } from '../../src/lib/mercadoLivreParser';

interface VercelReq {
  method?: string;
  body?: { url?: unknown };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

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
    res.status(200).json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Não foi possível inspecionar o link do Mercado Livre.';
    res.status(400).json({ error: message });
  }
}
