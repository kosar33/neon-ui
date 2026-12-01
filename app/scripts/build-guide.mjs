/* Вёрстка guide.md → letter/guide.html (далее chromium печатает guide.pdf).
 * Математика рендерится KaTeX ДО markdown; CSS с base64-шрифтами KaTeX
 * переиспользуется из single-file сборки, чтобы PDF не зависел от сети. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import katex from 'katex';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const project = join(app, '..');

const md = readFileSync(join(project, 'guide.md'), 'utf8');

const render = (tex, displayMode) =>
  katex.renderToString(tex.trim(), { displayMode, throwOnError: false, strict: false, errorColor: '#e11d48' });

let pre = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => `<div class="mathblock">${render(tex, true)}</div>`);
pre = pre.replace(/\$([^$\n]+?)\$/g, (_, tex) => render(tex, false));
const body = marked.parse(pre);

const dist = readFileSync(join(app, 'dist', 'index.html'), 'utf8');
const styles = [...dist.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const katexCss = styles.sort((a, b) => b.length - a.length)[0];

const guideCss = `
  @page { size: A4; margin: 16mm 15mm; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body.guide { margin: 0 auto; max-width: 180mm; padding: 4mm; background: #faf6ee; color: #292524;
    font: 11.5pt/1.5 "Liberation Serif", Georgia, serif; }
  body.guide h1 { font: 700 19pt/1.25 "Liberation Sans", Arial, sans-serif; color: #7c3aed; margin: 0 0 4mm; }
  body.guide h2 { font: 700 15pt/1.3 "Liberation Sans", Arial, sans-serif; color: #292524; margin: 7mm 0 3mm;
    border-top: 1px solid #e7dfd2; padding-top: 4mm; }
  body.guide h3 { font: 700 12.5pt/1.3 "Liberation Sans", Arial, sans-serif; color: #7c3aed; margin: 5mm 0 2mm; }
  body.guide p { margin: 0 0 2.6mm; text-align: justify; }
  body.guide blockquote { margin: 3mm 0; padding: 2.5mm 4mm; border-left: 3px solid #7c3aed;
    background: #ede9fe66; border-radius: 0 2mm 2mm 0; }
  body.guide blockquote p { margin: 0 0 1.5mm; }
  body.guide table { border-collapse: collapse; width: 100%; margin: 3mm 0;
    font: 9.5pt/1.4 "Liberation Sans", Arial, sans-serif; }
  body.guide th, body.guide td { border: 1px solid #e7dfd2; padding: 1.4mm 2mm; text-align: left; vertical-align: top; }
  body.guide th { background: #ede9fe; color: #7c3aed; }
  body.guide code { font: 9.5pt "Liberation Mono", monospace; background: #ede9fe; border-radius: 1mm; padding: 0 1mm; }
  body.guide hr { border: 0; border-top: 1px solid #e7dfd2; margin: 5mm 0; }
  body.guide ul, body.guide ol { margin: 0 0 2.6mm; padding-left: 6mm; }
  body.guide li { margin-bottom: 1.4mm; }
  body.guide .mathblock { margin: 2.5mm 0; overflow-x: hidden; }
  body.guide .katex-display { overflow-x: hidden; }
  body.guide em { color: #6b6257; }
`;

const out = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Химия без зубрёжки — конспект-воркбук</title>
<style>${katexCss}</style>
<style>${guideCss}</style>
</head>
<body class="guide">
${body}
</body>
</html>
`;
writeFileSync(join(project, 'letter', 'guide.html'), out);
console.log('guide.html written,', out.length, 'bytes');