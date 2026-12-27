import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface OgCardSpec {
  filename: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text: string, maxChars = 28, maxLines = 3): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function renderOgSvg(spec: OgCardSpec): string {
  const lines = wrapLines(spec.title, 28, 3);
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="84" y="${260 + idx * 74}" fill="#FFFFFF" font-family="Manrope, Arial, sans-serif" font-size="60" font-weight="800" letter-spacing="-1.5">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="82%" cy="28%" r="58%">
      <stop offset="0%" stop-color="#FFE500" stop-opacity="0.34"/>
      <stop offset="48%" stop-color="#F2B705" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#080808" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#080808"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="36" y="36" width="1128" height="558" rx="32" fill="none" stroke="rgba(255,255,255,0.14)"/>
  <rect x="84" y="88" width="290" height="36" rx="18" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)"/>
  <text x="104" y="111" fill="#FFE500" font-family="DM Sans, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="2">${escapeXml(spec.eyebrow.toUpperCase())}</text>
  ${titleSvg}
  <text x="84" y="535" fill="rgba(247,245,240,0.72)" font-family="DM Sans, Arial, sans-serif" font-size="22">The Intimate Desk · Intimacy Without Ignorance · 18+</text>
</svg>`;
}

let hasImageMagickCache: boolean | null = null;

function hasImageMagick(): boolean {
  if (hasImageMagickCache !== null) return hasImageMagickCache;
  try {
    execFileSync('convert', ['-version'], { stdio: 'ignore' });
    hasImageMagickCache = true;
  } catch {
    hasImageMagickCache = false;
  }
  return hasImageMagickCache;
}

export function renderOgPngToPath(spec: OgCardSpec, outFile: string): boolean {
  if (!hasImageMagick()) return false;

  const cleanTitle = spec.title.replace(/\[Placeholder\]\s*/gi, '').trim();
  const lines = wrapLines(cleanTitle, 26, 3);
  const eyebrowText = spec.eyebrow.toUpperCase();
  const eyebrowWidth = Math.max(180, Math.min(560, Math.round(eyebrowText.length * 10.6 + 52)));
  const titleFontSize = lines.length >= 3 ? 52 : 58;
  const lineStep = lines.length >= 3 ? 68 : 76;
  const startY = lines.length === 1 ? 268 : lines.length === 2 ? 236 : 218;

  const args: string[] = [
    '-size', '1200x630',
    'xc:#080808',
    '(',
    '-size', '900x900',
    'radial-gradient:rgba(255,229,0,0.28)-rgba(8,8,8,0)',
    ')',
    '-gravity', 'NorthEast',
    '-geometry', '+0-180',
    '-compose', 'screen',
    '-composite',
    '-compose', 'over',
    '-gravity', 'NorthWest',
    // Outer subtle border card
    '-fill', 'none',
    '-stroke', 'rgba(255,255,255,0.16)',
    '-strokewidth', '2',
    '-draw', 'roundrectangle 36,36 1164,594 32,32',
    // Eyebrow pill
    '-fill', 'rgba(255,255,255,0.06)',
    '-stroke', 'rgba(255,255,255,0.22)',
    '-strokewidth', '1.5',
    '-draw', `roundrectangle 84,82 ${84 + eyebrowWidth},124 21,21`,
    // Eyebrow text (top-left anchored under NorthWest gravity)
    '-font', 'DejaVu-Sans-Bold',
    '-pointsize', '15',
    '-fill', '#FFE500',
    '-stroke', 'none',
    '-annotate', '+110+95', eyebrowText,
    // Subtle accent rule above title
    '-fill', '#FFE500',
    '-draw', 'rectangle 84,176 164,180',
  ];

  // Title lines
  args.push('-font', 'DejaVu-Sans-Bold', '-pointsize', String(titleFontSize), '-fill', '#FFFFFF');
  lines.forEach((line, idx) => {
    args.push('-annotate', `+84+${startY + idx * lineStep}`, line);
  });

  // Bottom footer divider & brand tagline
  args.push(
    '-fill', 'none',
    '-stroke', '#2B2B2B',
    '-strokewidth', '2',
    '-draw', 'line 84,492 1116,492',
    '-stroke', 'none',
    '-font', 'DejaVu-Sans',
    '-pointsize', '21',
    '-fill', 'rgba(247,245,240,0.78)',
    '-annotate', '+84+522', 'The Intimate Desk  ·  Intimacy Without Ignorance  ·  18+',
    `PNG32:${outFile}`
  );

  execFileSync('convert', args, { stdio: 'ignore' });
  return true;
}

export function writeOgImages(outDir: string, specs: OgCardSpec[]): void {
  const ogDir = path.join(outDir, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  specs.forEach((spec) => {
    const outPath = path.join(ogDir, spec.filename);
    if (spec.filename.endsWith('.png')) {
      const rendered = renderOgPngToPath(spec, outPath);
      if (!rendered && !fs.existsSync(outPath)) {
        const publicFallback = path.join(process.cwd(), 'public', 'og', spec.filename);
        if (fs.existsSync(publicFallback)) {
          fs.copyFileSync(publicFallback, outPath);
        }
      }
    } else {
      fs.writeFileSync(outPath, renderOgSvg(spec), 'utf8');
    }
  });
}
