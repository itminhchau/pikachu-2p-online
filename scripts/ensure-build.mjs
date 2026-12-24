import { existsSync } from 'node:fs';

// Support existing Render services configured with just npm install and npm start.
if (!existsSync('dist/index.html') || !existsSync('dist/admin.html')) {
  const { build } = await import('vite');
  await build();
}
