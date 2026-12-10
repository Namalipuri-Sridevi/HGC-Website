import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { PRODUCTS } from './src/data/catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Parse port and host from argv (npm run dev --port 3000 --host 0.0.0.0) or env
let port = 3000;
const portArgIndex = process.argv.indexOf('--port');
if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
  const parsedPort = parseInt(process.argv[portArgIndex + 1], 10);
  if (!isNaN(parsedPort)) port = parsedPort;
} else if (process.env.PORT) {
  const parsedPort = parseInt(process.env.PORT, 10);
  if (!isNaN(parsedPort)) port = parsedPort;
}

let host = '0.0.0.0';
const hostArgIndex = process.argv.indexOf('--host');
if (hostArgIndex !== -1 && process.argv[hostArgIndex + 1]) {
  host = process.argv[hostArgIndex + 1];
} else if (process.env.HOST) {
  host = process.env.HOST;
}

const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    productsCount: PRODUCTS.length,
    groqConfigured: !!process.env.GROQ_API_KEY,
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString(),
  });
});

// Catalog-grounded product finder. The catalog engine is authoritative for
// product identity and category; the language model must never invent or select SKUs.
app.post('/api/ai-product-finder', async (req: Request, res: Response) => {
  try {
    const { query, category, application, shade } = req.body || {};
    const userPrompt = typeof query === 'string' ? query.trim() : '';

    if (!userPrompt && (!category || category === 'all') &&
        (!application || application === 'all') && (!shade || shade === 'all')) {
      return res.status(400).json({ error: 'Please enter a search query or select at least one criteria.' });
    }

    const {
      parseUserQuery,
      filterCandidateCatalog,
      rankCandidates,
      generateTechnicalAdvice,
    } = await import('./src/utils/productFinderEngine.ts');

    const parsed = parseUserQuery(userPrompt, category, application, shade);
    const candidates = filterCandidateCatalog(PRODUCTS, parsed);
    const ranked = rankCandidates(candidates, parsed);
    const products = ranked.slice(0, 12);

    if (products.length === 0) {
      return res.json({
        success: true,
        aiPowered: false,
        engine: 'HGC Catalog Search',
        intent: parsed.intent,
        detectedColors: parsed.targetColors,
        detectedSubstrate: parsed.targetSubstrate,
        summary: 'No matching products were found in the HGC catalogue for those exact filters.',
        technicalAdvice: 'Try another dye class, shade, or application, or contact HGC so the team can confirm an appropriate product.',
        suitabilityExplanation: 'No products are displayed rather than suggesting an unrelated dye, pigment, or chemical.',
        products: [],
      });
    }

    // Deterministic, catalogue-only results are the source of truth.
    // Technical advice is generated from the matched HGC product class, not model guesses.
    const advice = generateTechnicalAdvice(parsed, products);
    return res.json({
      success: true,
      aiPowered: false,
      engine: 'HGC Catalog-Grounded Product Finder',
      intent: parsed.intent,
      detectedColors: parsed.targetColors,
      detectedSubstrate: parsed.targetSubstrate,
      summary: advice.summary,
      technicalAdvice: advice.technicalAdvice,
      suitabilityExplanation: advice.suitabilityExplanation,
      products,
    });
  } catch (err: any) {
    console.error('Error in product finder:', err);
    return res.status(500).json({ error: 'Failed to process product search.' });
  }
});

// Vite dev middleware or static serving
async function setupServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const server = app.listen(port, host, () => {
    console.log(`HGC Application Server running at http://${host}:${port}`);
  });

  server.on('error', (err: any) => {
    console.error('[Server] Server error:', err);
    if (err.code === 'EADDRINUSE') {
      console.error(`[Server] Port ${port} is already in use.`);
      process.exit(1);
    }
  });

  const shutdown = () => {
    try {
      server.close(() => process.exit(0));
    } catch (_) {
      process.exit(0);
    }
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

setupServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
