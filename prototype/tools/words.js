/* Writes the words of the pages (W at the top of model.js and page-*.js) into docs/MICROCOPY.md: node prototype/tools/words.js */
const fs = require('fs'), path = require('path'), { load, read } = require('./check'), DOC = path.join(__dirname, '../../docs/MICROCOPY.md'), HEAD = '## Words of the pages';
const NAME = { model: 'All pages, Today, Library, card, reader', 'page-me': 'Progress, course, settings, account', 'page-make': 'Adding, details, editing', 'page-read': 'Reading tools and practice', 'page-find': 'Ask, compare, problem, daily reading', 'page-graph': 'Graph', 'page-team': 'Projects', 'page-focus': 'Focus', 'page-chat': 'Conversation' };
(async () => {
  const { Checks } = await load(), files = [...(await read('app.html')).matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]), { W } = await Checks.pageWords(read, files), cell = (x) => [].concat(x).join(' / ').replace(/\|/g, '\\|');
  const by = {}; Object.entries(W).forEach(([k, { file, row }]) => { (by[file] = by[file] || []).push(`| \`${k}\` | ${cell(row[0])} | ${cell(row[1])} |`); });
  const text = `${HEAD}\n\nWritten by \`node prototype/tools/words.js\` from the files that use them. Change the words there, never here. \`one / other\` is a count.\n\n${Object.entries(by).map(([f, l]) => `### ${NAME[path.basename(f, '.js')] || f} (\`${f}\`)\n\n| key | English | 中文 |\n|---|---|---|\n${l.join('\n')}\n`).join('\n')}\n`;
  const doc = fs.readFileSync(DOC, 'utf8'), at = doc.indexOf(HEAD), next = at < 0 ? doc.indexOf('## Android app only') : doc.indexOf('\n## ', at) + 1;
  fs.writeFileSync(DOC, doc.slice(0, at < 0 ? next : at) + text + doc.slice(next)); console.log(Object.keys(W).length + ' rows');
})();
