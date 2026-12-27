import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { loadSiteData } from './src/ssg/contentLoader';
import { buildAllStaticPages, emitStaticBundleToDist } from './src/ssg/buildSite';
import { renderOgPngToPath, renderOgSvg } from './src/ssg/ogGenerator';
import { renderHomeHtml } from './src/ssg/renderHome';

function tidStaticPreRender(isProdBuild: boolean): Plugin {
  const rootDir = __dirname;

  return {
    name: 'tid-static-prerender',
    buildStart() {
      const data = loadSiteData(rootDir, isProdBuild);
      const html = renderHomeHtml(data);
      fs.writeFileSync(path.resolve(rootDir, 'index.html'), html, 'utf8');
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0];

        // Skip asset/vite internal requests
        if (
          rawUrl.startsWith('/@') ||
          rawUrl.startsWith('/src/') ||
          rawUrl.startsWith('/node_modules/')
        ) {
          return next();
        }
        if (rawUrl.startsWith('/assets/')) {
          const assetFile = path.join(rootDir, 'public', rawUrl);
          if (!fs.existsSync(assetFile)) {
            res.statusCode = 404;
            return res.end('Not found');
          }
          return next();
        }

        const built = buildAllStaticPages(rootDir, false);

        if (rawUrl === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          return res.end(built.sitemapXml);
        }
        if (rawUrl === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          return res.end(built.robotsTxt);
        }
        if (rawUrl === '/rss.xml') {
          res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
          return res.end(built.rssXml);
        }
        if (rawUrl.startsWith('/og/') && (rawUrl.endsWith('.png') || rawUrl.endsWith('.svg'))) {
          const file = rawUrl.replace('/og/', '');
          const spec = built.ogSpecs.find((s) => s.filename === file);
          if (spec && rawUrl.endsWith('.png')) {
            const diskPath = path.join(rootDir, 'public', 'og', file);
            if (!fs.existsSync(diskPath)) {
              fs.mkdirSync(path.dirname(diskPath), { recursive: true });
              renderOgPngToPath(spec, diskPath);
            }
            if (fs.existsSync(diskPath)) {
              res.setHeader('Content-Type', 'image/png');
              return res.end(fs.readFileSync(diskPath));
            }
          }
          if (spec && rawUrl.endsWith('.svg')) {
            res.setHeader('Content-Type', 'image/svg+xml');
            return res.end(renderOgSvg(spec));
          }
        }

        if (rawUrl === '/' || rawUrl === '/index.html') {
          const homeHtml = built.pages.get('/') || '';
          fs.writeFileSync(path.resolve(rootDir, 'index.html'), homeHtml, 'utf8');
          return next();
        }

        // Normalize trailing slash for page routes
        const normalized = rawUrl.endsWith('.html')
          ? rawUrl
          : rawUrl.endsWith('/')
            ? rawUrl
            : `${rawUrl}/`;

        const html = built.pages.get(normalized);
        if (html) {
          const transformed = await server.transformIndexHtml(normalized, html);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.end(transformed);
        }

        // Fallback to branded 404 for unknown HTML routes (non-static files)
        if (!path.extname(rawUrl) || rawUrl.endsWith('.html')) {
          const notFoundHtml = built.pages.get('/404.html') || '';
          const transformed = await server.transformIndexHtml('/404.html', notFoundHtml);
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.end(transformed);
        }

        return next();
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(rootDir, 'dist');
      emitStaticBundleToDist(rootDir, distDir);
    },
  };
}

export default defineConfig(({ mode }) => {
  const isProdBuild = mode === 'production';

  return {
    plugins: [
      react(),
      tidStaticPreRender(isProdBuild),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      outDir: 'dist',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
