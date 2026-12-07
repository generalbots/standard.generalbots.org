// The labels are HTML so they wrap in every language and remain available to assistive technology.
import fs from 'node:fs';

const figures = JSON.parse(fs.readFileSync(new URL('../data/workflow-figures.json', import.meta.url)));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function figure(id) {
  const { caption, stages } = figures[id];
  const prefix = 'standard.figure_' + id.replaceAll('-', '_');
  const nodes = stages.map(([symbol, label], index) =>
    `<li><svg viewBox="0 0 64 44" aria-hidden="true" focusable="false"><use href="/img/standard/workflows.svg#${symbol}"></use></svg><span data-i18n="${prefix}_${index}">${escape(label)}</span></li>`
  );
  return `<figure class="workflow-figure"><figcaption data-i18n="${prefix}_caption">${escape(caption)}</figcaption><ol role="list">${nodes.join('')}</ol></figure>`;
}
