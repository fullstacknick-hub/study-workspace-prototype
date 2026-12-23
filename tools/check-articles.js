/*
 * Looks whether the articles of js/articles.js are still what the app says they are. By hand, when the
 * list is changed or now and then; the checks and the app itself never ask the web.
 *
 *   node tools/check-articles.js             all articles
 *   node tools/check-articles.js <text>      only those whose id contains the text
 *
 * For each: the address answers, its page has the title, and it has the date. One line for each article.
 * A page can refuse a script or write its date in a way this does not know, so "look" means: open it and
 * compare. The exit code is 1 when an address is gone or leads somewhere else.
 *
 * One request at a time, with a pause, and only for a page that robots.txt leaves open: this asks for
 * the same pages that a reader opens, and nothing is stored.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const world = {}; world.window = world;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/articles.js'), 'utf8'), world);
const AGENT = 'article-check/1.0', wait = (ms) => new Promise((r) => setTimeout(r, ms));

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#(x?)([\da-f]+);/gi, (m, hex, n) => String.fromCodePoint(parseInt(n, hex ? 16 : 10))).replace(/&(\w+);/g, (m, n) => NAMED[n] || m);
// Letters and digits only: a page may set other quotes, dashes and spaces.
const bare = (s) => plain(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function written(iso) {
  const [y, m, d] = iso.split('-').map(Number), two = (n) => String(n).padStart(2, '0'), name = MONTHS[m - 1];
  return [iso, `${y}/${two(m)}/${two(d)}`, `${y}${two(m)}${two(d)}`, `${y}年${m}月${d}日`, `${y}年${two(m)}月${two(d)}日`, `${y}.${two(m)}.${two(d)}`,
    ...[name, name.slice(0, 3)].flatMap((n) => [`${d} ${n} ${y}`, `${two(d)} ${n} ${y}`, `${n} ${d}, ${y}`, `${n} ${two(d)}, ${y}`])];
}

const get = async (url) => { const r = await fetch(url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(30000) }); return { status: r.status, url: r.url, text: await r.text() }; };
// robots.txt, read for every program ("*") and for the AI crawlers it may name: a site that bars those is
// out as well. Of one group the longest rule that fits decides. True when any of them forbids the page.
const CRAWLERS = ['claudebot', 'claude-web', 'claude-code', 'claude-user', 'anthropic-ai'];
const robots = new Map();
async function forbidden(url) {
  const { origin, pathname, search } = new URL(url);
  if (!robots.has(origin)) robots.set(origin, await get(origin + '/robots.txt').then((r) => (r.status === 200 ? r.text : ''), () => ''));
  const groups = []; let group = null, open = false;
  for (const line of robots.get(origin).split(/\r?\n/)) {
    const [, key, value] = /^\s*([\w-]+)\s*:\s*([^#]*?)\s*(?:#.*)?$/.exec(line) || [];
    if (!key) continue;
    if (/^user-agent$/i.test(key)) { if (!open) groups.push(group = { names: [], rules: [] }); open = true; group.names.push(value.toLowerCase()); continue; }
    open = false;
    if (group && value && /^(dis)?allow$/i.test(key)) group.rules.push([value, /^allow$/i.test(key)]);
  }
  const rulesOf = (name) => groups.filter((g) => g.names.includes(name)).flatMap((g) => g.rules);
  const fits = (value) => new RegExp('^' + value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).test(pathname + search);
  return ['*', ...CRAWLERS].some((name) => {
    const best = rulesOf(name).filter(([value]) => fits(value)).sort((x, y) => y[0].length - x[0].length || y[1] - x[1])[0];
    return !!best && !best[1];
  });
}

(async () => {
  const items = world.ARTICLES.items.filter((a) => a.id.includes(process.argv[2] || ''));
  let gone = 0;
  for (const a of items) {
    const notes = [];
    try {
      if (await forbidden(a.url)) notes.push('robots.txt does not allow this page: take the article out');
      else {
        const { status, url, text } = await get(a.url);
        if (status === 404 || status === 410) { gone += 1; notes.push('the page is gone: ' + status); }
        else if (status !== 200) notes.push(`answered ${status}, open it by hand`);
        else {
          if (new URL(url).pathname !== new URL(a.url).pathname) { gone += 1; notes.push('leads to ' + url); }
          if (!bare(text).includes(bare(a.title))) notes.push('look: the title is not on the page as written');
          if (!written(a.date).some((s) => text.includes(s))) notes.push(`look: the date ${a.date} was not found`);
        }
      }
    } catch (e) { notes.push('no answer: ' + (e.cause ? e.cause.code || e.cause.message : e.message)); }
    console.log(`${notes.length ? 'LOOK' : 'ok  '}  ${a.id}${notes.map((n) => '\n        ' + n).join('')}`);
    await wait(1000);
  }
  console.log(`${items.length} articles, collected ${world.ARTICLES.captured}`);
  process.exitCode = gone ? 1 : 0;
})();
