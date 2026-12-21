import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEARN_SRC_DIR = path.resolve(__dirname, 'learn');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/**
 * Renders a Jekyll-formatted HTML file inside /learn without modifying the
 * source files on disk: strips YAML front matter and resolves {{ page.title }}
 * and {{ site.baseurl }}.
 */
function renderLearnHtml(raw: string): string {
  let title = 'DevOps Learning Hub | MinhNG';
  let body = raw;

  const frontMatterMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (frontMatterMatch) {
    const fm = frontMatterMatch[1];
    const titleMatch = fm.match(/^title:\s*(.+)$/m);
    if (titleMatch) {
      title = titleMatch[1].trim().replace(/^['"]|['"]$/g, '');
    }
    body = raw.slice(frontMatterMatch[0].length);
  }

  return body
    .replace(/\{\{\s*page\.title\s*\}\}/g, title)
    .replace(/\{\{\s*site\.baseurl\s*\}\}/g, '');
}

function copyDirSync(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Preserves the standalone /learn DevOps Learning Hub web app untouched in
 * both dev server (vite dev / vite preview) and production build (dist/learn).
 */
function preserveLearnAppPlugin(): Plugin {
  const mountLearnMiddleware = (middlewares: {
    use: (
      handler: (
        req: { url?: string },
        res: {
          statusCode: number;
          setHeader: (name: string, value: string) => void;
          end: (body?: string | Buffer) => void;
        },
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use((req, res, next) => {
      if (!req.url || !fs.existsSync(LEARN_SRC_DIR)) {
        next();
        return;
      }

      const [pathname, search = ''] = req.url.split('?');
      const query = search ? `?${search}` : '';

      if (pathname === '/learn') {
        res.statusCode = 302;
        res.setHeader('Location', `/learn/${query}`);
        res.end();
        return;
      }

      if (pathname === '/learn/topic') {
        res.statusCode = 302;
        res.setHeader('Location', `/learn/topic/${query}`);
        res.end();
        return;
      }

      if (pathname === '/learn/' || pathname === '/learn/index.html') {
        const htmlPath = path.join(LEARN_SRC_DIR, 'index.html');
        if (fs.existsSync(htmlPath)) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(renderLearnHtml(fs.readFileSync(htmlPath, 'utf-8')));
          return;
        }
      }

      if (
        pathname === '/learn/topic/' ||
        pathname === '/learn/topic/index.html' ||
        pathname === '/learn/topic.html'
      ) {
        const htmlPath = path.join(LEARN_SRC_DIR, 'topic.html');
        if (fs.existsSync(htmlPath)) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(renderLearnHtml(fs.readFileSync(htmlPath, 'utf-8')));
          return;
        }
      }

      if (pathname.startsWith('/learn/')) {
        const relativePath = decodeURIComponent(pathname.slice('/learn/'.length));
        const resolved = path.resolve(LEARN_SRC_DIR, relativePath);
        if (
          resolved.startsWith(LEARN_SRC_DIR + path.sep) &&
          fs.existsSync(resolved) &&
          fs.statSync(resolved).isFile()
        ) {
          const ext = path.extname(resolved).toLowerCase();
          res.statusCode = 200;
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(fs.readFileSync(resolved));
          return;
        }
      }

      next();
    });
  };

  return {
    name: 'preserve-learn-app',
    configureServer(server) {
      mountLearnMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      mountLearnMiddleware(server.middlewares);
    },
    closeBundle() {
      if (!fs.existsSync(LEARN_SRC_DIR)) return;
      const distLearnDir = path.resolve(__dirname, 'dist', 'learn');
      fs.mkdirSync(distLearnDir, { recursive: true });

      for (const subdir of ['css', 'js', 'data']) {
        const srcSub = path.join(LEARN_SRC_DIR, subdir);
        if (fs.existsSync(srcSub)) {
          copyDirSync(srcSub, path.join(distLearnDir, subdir));
        }
      }

      const indexHtmlSrc = path.join(LEARN_SRC_DIR, 'index.html');
      if (fs.existsSync(indexHtmlSrc)) {
        fs.writeFileSync(
          path.join(distLearnDir, 'index.html'),
          renderLearnHtml(fs.readFileSync(indexHtmlSrc, 'utf-8')),
          'utf-8'
        );
      }

      const topicHtmlSrc = path.join(LEARN_SRC_DIR, 'topic.html');
      if (fs.existsSync(topicHtmlSrc)) {
        const topicDir = path.join(distLearnDir, 'topic');
        fs.mkdirSync(topicDir, { recursive: true });
        fs.writeFileSync(
          path.join(topicDir, 'index.html'),
          renderLearnHtml(fs.readFileSync(topicHtmlSrc, 'utf-8')),
          'utf-8'
        );
      }

      // Emit static SPA entrypoints for deep-linked project pages on GitHub Pages
      const distIndexHtml = path.resolve(__dirname, 'dist', 'index.html');
      if (fs.existsSync(distIndexHtml)) {
        for (const subRoute of ['projects/mychat', 'projects/openstack', 'project', 'projects']) {
          const targetDir = path.resolve(__dirname, 'dist', subRoute);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.copyFileSync(distIndexHtml, path.join(targetDir, 'index.html'));
        }
        fs.copyFileSync(distIndexHtml, path.resolve(__dirname, 'dist', '404.html'));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), preserveLearnAppPlugin()],
  assetsInclude: ['**/*.glb'],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 2200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@dimforge/rapier3d-compat')) return 'vendor-rapier';
          if (id.includes('node_modules/three/') || id.includes('meshline')) return 'vendor-three';
          if (id.includes('framer-motion')) return 'vendor-motion';
          return undefined;
        },
      },
    },
  },
});
