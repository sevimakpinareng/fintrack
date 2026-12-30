// Minimal static file server for the Vite build output.
// Azure App Service (Linux, Node) runs `npm start`, which runs this file.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, 'dist');

const app = express();
app.use(express.static(distPath));

// SPA fallback: let react-router handle client-side routes.
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`fintrack-frontend listening on port ${port}`);
});
