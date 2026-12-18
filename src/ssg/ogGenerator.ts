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

export function writeOgImages(outDir: string, specs: OgCardSpec[]): void {
  const ogDir = path.join(outDir, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  specs.forEach((spec) => {
    fs.writeFileSync(path.join(ogDir, spec.filename), renderOgSvg(spec), 'utf8');
  });
}
