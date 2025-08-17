import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import summarizeRoute from './routes/summarize.js';
import shareRoute from './routes/share.js';

dotenv.config();

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve the ultra-basic client (copied on startup)
const clientDir = path.resolve(process.cwd(), '../client');
const publicDir = path.resolve(process.cwd(), './public');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
// Copy client files to server/public on start (simple way to serve static)
for (const file of ['index.html', 'app.js', 'styles.css']) {
  const src = path.join(clientDir, file);
  const dst = path.join(publicDir, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, dst);
}

app.use(express.static(publicDir));

// Routes
app.post('/api/summarize', upload.none(), summarizeRoute);
app.post('/api/share', upload.none(), shareRoute);

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Fallback to client
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log('Server listening on http://localhost:' + PORT);
});