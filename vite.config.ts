import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

/**
 * Writes `sw.js` with the list of files to keep for offline play. File names
 * carry content hashes, so the list is only known once the bundle is built.
 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const publicFiles = readdirSync('public', { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/^public\//, ''));
      const assets = [...new Set(['', 'index.html', ...Object.keys(bundle), ...publicFiles])]
        .sort()
        .map((file) => `./${file}`);
      const source = readFileSync('src/sw.js', 'utf8');
      const hash = createHash('sha256')
        .update(source + assets.join() + pkg.version)
        .digest('hex')
        .slice(0, 8);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: source
          .replace('__CACHE__', `oww-${hash}`)
          .replace('self.__ASSETS__', JSON.stringify(assets)),
      });
    },
  };
}

export default defineConfig({
  // Relative URLs, so the build works under any path (GitHub Pages serves /odd-word-out/).
  base: './',
  plugins: [serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // Keeps the CSS readable for iPhones older than the Vite default.
  build: { cssTarget: 'safari15' },
});
