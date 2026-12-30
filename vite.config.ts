import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { transformWithOxc } from 'vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

/**
 * Writes `sw.js` with the list of files to keep for offline play. File names
 * carry content hashes, so the list is only known once the bundle is built.
 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    async generateBundle(_options, bundle) {
      const publicFiles = readdirSync('public', { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/^public\//, ''))
        // Only for link previews, the game itself never shows it.
        .filter((file) => file !== 'og.jpg');
      const assets = [...new Set(['', 'index.html', ...Object.keys(bundle), ...publicFiles])]
        .sort()
        .map((file) => `./${file}`);
      const source = readFileSync('src/sw/sw.ts', 'utf8');
      const hash = createHash('sha256')
        .update(source + assets.join() + pkg.version)
        .digest('hex')
        .slice(0, 8);
      const { code } = await transformWithOxc(source, 'sw.ts', {
        define: { __CACHE__: JSON.stringify(`oww-${hash}`), __ASSETS__: JSON.stringify(assets) },
      });
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: code });
    },
  };
}

/**
 * GitHub Pages can't turn caching off, so every deployment is stamped with a
 * version that the page compares against `version.json` (see index.html).
 */
function deploymentVersion(sha = process.env.GITHUB_SHA): Plugin {
  const version = sha ? `v-${sha.slice(0, 8)}` : null;
  return {
    name: 'deployment-version',
    apply: 'build',
    transformIndexHtml: (html) => (version ? html.replace("'__VERSION__'", `'${version}'`) : html),
    generateBundle() {
      if (!version) return;
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: `${JSON.stringify({ version })}\n`,
      });
    },
  };
}

/**
 * iOS 27 often fails to download the linked icon for "Add to Home Screen" and
 * shows a letter instead, so the build writes the icon into the page itself.
 */
function inlineTouchIcon(): Plugin {
  const link = '<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">';
  return {
    name: 'inline-touch-icon',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (!html.includes(link)) throw new Error('index.html has no apple-touch-icon link');
        const icon = readFileSync('public/icons/apple-touch-icon.png', 'base64');
        return html.replace(
          link,
          `<link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,${icon}">`,
        );
      },
    },
  };
}

export default defineConfig({
  // Relative URLs, so the build works under any path (GitHub Pages serves /odd-word-out/).
  base: './',
  plugins: [deploymentVersion(), inlineTouchIcon(), serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // Keeps the CSS readable for iPhones older than the Vite default.
  build: { cssTarget: 'safari15' },
  test: { include: ['tests/unit/**/*.test.ts'], passWithNoTests: true },
});
