import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createExpressApp } from './createApp.ts';

const app = createExpressApp();
const distDir = path.resolve('./dist');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      res.status(404).json({ error: 'API endpoint not found.' });
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => {
  console.log(`[WVDH] Production server listening on port ${port}`);
});

export default app;
