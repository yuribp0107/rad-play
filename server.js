import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/.gitignore',
  '/Iniciar_Juegos.bat',
  '/firestore.rules',
  '/DRAFT_firestore.rules',
  '/firebase-blueprint.json',
  '/eslint.config.js',
  '/security_spec.md',
  '/firestore.rules.test.ts',
]);

app.use((req, res, next) => {
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/.')
  ) {
    return res.status(404).send('Not Found');
  }
  next();
});

app.get('/tinder_radiologico.html', (req, res) => {
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect(302, `/tinder_rm.html${qs}`);
});

app.use(
  express.static(__dirname, {
    index: 'index.html',
    extensions: ['html'],
  })
);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Rad-Play server running at http://${HOST}:${PORT}`);
});
