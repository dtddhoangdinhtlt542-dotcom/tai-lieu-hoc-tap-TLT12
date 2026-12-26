import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Avoid serving server config or package metadata files
app.use((req, res, next) => {
  const blocked = new Set(['/server.js', '/package.json', '/package-lock.json', '/metadata.json']);
  if (blocked.has(req.path)) {
    return res.status(404).end();
  }
  next();
});

app.use(express.static(__dirname, { index: 'index.html', dotfiles: 'ignore' }));

// SPA / root fallback for navigation requests without file extensions
app.use((req, res) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && !path.extname(req.path)) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`TLT12 server running at http://${HOST}:${PORT}`);
});
