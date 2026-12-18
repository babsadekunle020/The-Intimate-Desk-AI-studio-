import { marked } from 'marked';
import type { ScriptSchema, SourceReference } from './schema';
import { arrowUpRightSvg, checkSvg } from './partials/icons';

export interface TocHeading {
  id: string;
  text: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseKeyValueLines(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        result[key] = val;
      }
    });
  return result;
}

function parseChecklistBlock(raw: string): { title: string; items: string[] } {
  let title = 'Checklist';
  const items: string[] = [];
  raw.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('title:')) {
      title = trimmed.slice(6).trim();
    } else if (trimmed.startsWith('- ')) {
      items.push(trimmed.slice(2).trim());
    }
  });
  return { title, items };
}

export function renderArticleMarkdown(
  markdown: string,
  scripts: ScriptSchema[],
  sources: SourceReference[]
): { html: string; toc: TocHeading[] } {
  const scriptBySlug = new Map(scripts.map((s) => [s.slug, s]));
  const toc: TocHeading[] = [];

  // Replace custom :::BlockName ... ::: containers with HTML placeholders
  const blockPlaceholders: string[] = [];
  const transformed = markdown.replace(/:::([A-Za-z]+)\n([\s\S]*?):::/g, (_match, blockName: string, body: string) => {
    const idx = blockPlaceholders.length;
    let rendered = '';

    if (blockName === 'ScriptCard') {
      const kv = parseKeyValueLines(body);
      const script = scriptBySlug.get(kv.slug || '');
      if (script) {
        rendered = `
        <aside class="prose-block prose-script" aria-label="Conversation script">
          <div class="prose-block__kicker">Word-for-word script &middot; Gap ${String(script.gapNumber).padStart(2, '0')}</div>
          <h3 class="prose-script__title">${escapeHtml(script.title)}</h3>
          <blockquote class="prose-script__quote">${escapeHtml(script.scriptText)}</blockquote>
          <div class="prose-script__actions">
            <button type="button" class="copy-btn" data-copy-text="${escapeHtml(script.scriptText)}">Copy script</button>
            <a class="prose-script__link" href="/scripts/${script.slug}/">
              <span>Open full script card</span>
              ${arrowUpRightSvg}
            </a>
          </div>
        </aside>`;
      }
    } else if (blockName === 'MythVsFact') {
      const kv = parseKeyValueLines(body);
      rendered = `
      <div class="prose-block prose-myth-fact">
        <div class="myth-col">
          <span class="prose-block__kicker">Common myth</span>
          <p>${escapeHtml(kv.myth || '')}</p>
        </div>
        <div class="fact-col">
          <span class="prose-block__kicker prose-block__kicker--accent">What research shows</span>
          <p>${escapeHtml(kv.fact || '')}</p>
        </div>
      </div>`;
    } else if (blockName === 'Checklist') {
      const parsed = parseChecklistBlock(body);
      const listHtml = parsed.items
        .map(
          (item) => `
          <li>
            <span class="prose-check__dot" aria-hidden="true">${checkSvg}</span>
            <span>${escapeHtml(item)}</span>
          </li>`
        )
        .join('');
      rendered = `
      <aside class="prose-block prose-checklist">
        <div class="prose-block__kicker">Checklist</div>
        <h3>${escapeHtml(parsed.title)}</h3>
        <ul>${listHtml}</ul>
      </aside>`;
    } else if (blockName === 'Callout') {
      const kv = parseKeyValueLines(body);
      rendered = `
      <aside class="prose-block prose-callout">
        <div class="prose-block__kicker">${escapeHtml(kv.variant === 'framework' ? 'Framework' : 'Educational note')}</div>
        <h3>${escapeHtml(kv.title || 'Note')}</h3>
        <p>${escapeHtml(kv.body || '')}</p>
      </aside>`;
    } else if (blockName === 'SourceList') {
      const itemsHtml =
        sources.length > 0
          ? sources
              .map(
                (src) =>
                  `<li>${escapeHtml(src.title)} &mdash; <span>${escapeHtml(src.publisherOrAuthor)}${src.year ? ` (${src.year})` : ''}</span></li>`
              )
              .join('')
          : '<li>Sources to be finalised prior to publication [Placeholder].</li>';
      rendered = `
      <aside class="prose-block prose-sources" aria-labelledby="sources-heading">
        <div class="prose-block__kicker">Sources &amp; references</div>
        <h3 id="sources-heading">Where this comes from</h3>
        <ol>${itemsHtml}</ol>
      </aside>`;
    }

    blockPlaceholders.push(rendered);
    return `\n\n<div data-tid-block="${idx}"></div>\n\n`;
  });

  // Extract H2 headings and convert markdown
  let html = marked.parse(transformed, { async: false }) as string;

  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    const plain = inner.replace(/<[^>]+>/g, '').trim();
    const id = slugifyHeading(plain);
    toc.push({ id, text: plain });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  blockPlaceholders.forEach((blockHtml, idx) => {
    html = html.replace(`<div data-tid-block="${idx}"></div>`, blockHtml);
  });

  return { html, toc };
}
