// HostyCare cPanel / Phusion Passenger compatible Node.js startup file
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const compiledEntry = path.resolve('./dist-server/server.mjs');

if (!fs.existsSync(compiledEntry)) {
  console.error('[WVDH] Missing dist-server/server.mjs. Please run "npm run build" first.');
  process.exit(1);
}

await import(pathToFileURL(compiledEntry).href);
