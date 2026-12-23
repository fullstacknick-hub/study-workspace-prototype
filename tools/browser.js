/*
 * A small browser driver for checks and walkthroughs. No packages: it starts the Chrome or Edge on
 * this computer without a window and talks to it through the DevTools pipe (file descriptors 3, 4).
 *
 *   const B = require('./browser');
 *   const site = await B.serve();                 // serves prototype/ on a free port
 *   const chrome = await B.launch();
 *   const page = await chrome.page({ width: 1280, height: 800 });
 *   await page.goto(site.url);
 *   await page.click('[data-act="start"]');       // a real mouse click at the element's centre
 *   await page.eval('document.title');
 *   page.errors;                                  // script errors, console errors, failed local files
 *   page.logs;                                    // everything the page wrote to the console, as JSON
 *   page.dialogs;                                 // texts of alert() and confirm(), which are always accepted
 *   await page.shot('C:/…/out.png', '#screen');   // the page, or only this element
 *   await chrome.close(); site.close();
 *
 * Set CHROME to a browser's path if it is not found.
 */
const { spawn } = require('child_process');
const fs = require('fs'), http = require('http'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.woff2': 'font/woff2', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// fonts: how many ms every font is held back, as on a slow connection.
function serve(root = ROOT, { fonts = 0 } = {}) {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(root, name);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if (name.endsWith('/')) file = path.join(file, 'index.html');
    fs.readFile(file, (err, body) => {
      if (err) { res.writeHead(404).end('Not found'); return; }
      setTimeout(() => res.writeHead(200, { 'Content-Type': (TYPES[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }).end(body), file.endsWith('.woff2') ? fonts : 0);
    });
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() })));
}

function findBrowser() {
  const win = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
    .flatMap((p) => [`${p}/Google/Chrome/Application/chrome.exe`, `${p}/Microsoft/Edge/Application/msedge.exe`]);
  const found = [process.env.CHROME, ...win, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('No Chrome or Edge found. Set CHROME to its path.');
  return found;
}

async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'study-browser-'));
  // plain.test is this computer under a name that the browser does not trust: a page over plain http.
  const proc = spawn(findBrowser(), ['--headless=new', '--host-resolver-rules=MAP plain.test 127.0.0.1', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--remote-debugging-pipe', `--user-data-dir=${dir}`, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const [, , , out, inp] = proc.stdio, pending = new Map(), pages = new Map();
  let id = 0, buf = Buffer.alloc(0), gone = false;
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    if (gone) { no(new Error('The browser has closed')); return; }
    pending.set(++id, { ok, no, method });
    out.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  inp.on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    for (let i; (i = buf.indexOf(0)) >= 0; buf = buf.subarray(i + 1)) {
      const m = JSON.parse(buf.subarray(0, i).toString('utf8'));
      if (m.id) {
        const p = pending.get(m.id); pending.delete(m.id);
        if (p) m.error ? p.no(new Error(`${p.method}: ${m.error.message}`)) : p.ok(m.result);
      } else if (m.sessionId) pages.get(m.sessionId)?.(m.method, m.params);
    }
  });
  proc.on('exit', () => { gone = true; for (const p of pending.values()) p.no(new Error('The browser has closed')); pending.clear(); });

  // background: the page that is in front stays there, and this one draws nothing: use eval, not click.
  async function page({ width = 1280, height = 800, dark = false, reducedMotion = false, background = false } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', background });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cmd = (m, p) => send(m, p, sessionId);
    const errors = [], logs = [], dialogs = [], loaded = [];
    const P = {
      errors, logs, dialogs, cmd, wait,
      size: (w, h) => cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }),
      media: (d, rm) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: d ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: rm ? 'reduce' : 'no-preference' }] }),
      async goto(url) { const done = new Promise((r) => loaded.push(r)); await cmd('Page.navigate', { url }); await Promise.race([done, wait(15000)]); },
      async reload() { const done = new Promise((r) => loaded.push(r)); await cmd('Page.reload'); await Promise.race([done, wait(15000)]); },
      /* Runs code in the page. A string is an expression; a function gets the JSON-safe arguments. */
      async eval(code, ...args) {
        const expression = typeof code === 'function' ? `(${code})(${args.map((a) => JSON.stringify(a)).join(',')})` : code;
        const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      /* Waits until the expression is true. */
      async until(code, ms = 5000, ...args) {
        for (const end = Date.now() + ms; ; await wait(50)) {
          if (await P.eval(code, ...args)) return;
          if (Date.now() > end) throw new Error('Timed out waiting for: ' + String(code).slice(0, 200));
        }
      },
      /* The middle of the first visible match, after scrolling it into view and waiting until it
         stands still and nothing covers it (a page that is still unfolding shows only a part). */
      async at(sel) {
        const r = await P.eval(async (s) => {
          const el = [...document.querySelectorAll(s)].find((e) => e.checkVisibility() && !e.closest('#ghosts'));
          if (!el) return null;
          // A page seen for the first time loads its fonts, and the words move a little when they arrive.
          await new Promise(requestAnimationFrame); await document.fonts.ready;
          el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          let a = el.getBoundingClientRect();
          for (let i = 0; ; i++) {
            await new Promise(requestAnimationFrame);
            const b = el.getBoundingClientRect(), still = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.3;
            const x = b.x + b.width / 2, y = b.y + b.height / 2, top = document.elementFromPoint(x, y), hit = !!top && (el.contains(top) || top.contains(el));
            if ((i > 2 && still && hit) || i > 60) return { x, y, hit, over: top && top.outerHTML.slice(0, 120) };
            a = b;
          }
        }, sel);
        if (!r) throw new Error('Nothing visible matches ' + sel);
        if (!r.hit) throw new Error(`${sel} is covered by ${r.over}`);
        return r;
      },
      async mouse(type, x, y, o = {}) { await cmd('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !o.buttons ? 'none' : 'left', clickCount: 1, ...o }); },
      async click(sel) {
        const { x, y } = await P.at(sel);
        await P.mouse('mouseMoved', x, y); await P.mouse('mousePressed', x, y, { buttons: 1 }); await P.mouse('mouseReleased', x, y);
        await wait(30);
      },
      /* Replaces the text of a field, then sends real input events. */
      async fill(sel, text) {
        await P.click(sel);
        await P.eval((s) => { const el = document.querySelector(s); el.focus(); el.select?.(); }, sel);
        await P.key('Delete'); await cmd('Input.insertText', { text }); await wait(30);
      },
      type: (text) => cmd('Input.insertText', { text }),
      async key(key, modifiers = 0) {
        const code = { Enter: 13, Escape: 27, Tab: 9, Delete: 46, Backspace: 8, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35, ' ': 32 }[key] || key.toUpperCase().charCodeAt(0);
        const text = key === 'Enter' ? '\r' : key.length === 1 && !modifiers ? key : undefined;
        await cmd('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code: key.length === 1 ? undefined : key, windowsVirtualKeyCode: code, modifiers, text });
        await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code, modifiers });
        await wait(30);
      },
      async shot(file, sel) {
        const clip = sel && await P.eval((s) => { const { x, y, width, height } = document.querySelector(s).getBoundingClientRect(); return { x, y, width, height, scale: 1 }; }, sel);
        const { data } = await cmd('Page.captureScreenshot', { format: 'png', clip });
        fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(data, 'base64'));
        return file;
      },
      close: () => send('Target.closeTarget', { targetId }),
    };
    pages.set(sessionId, (method, p) => {
      if (method === 'Page.loadEventFired') loaded.splice(0).forEach((r) => r());
      if (method === 'Page.javascriptDialogOpening') { dialogs.push(p.message); cmd('Page.handleJavaScriptDialog', { accept: true }); }
      if (method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (method === 'Runtime.consoleAPICalled') logs.push(JSON.stringify(p.args));
      if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'warning')) errors.push(p.type + ': ' + p.args.map((a) => a.value ?? a.description).join(' '));
      if (method === 'Network.responseReceived' && p.response.status >= 400 && p.response.url.startsWith('http://127.0.0.1') && !p.response.url.endsWith('favicon.ico')) errors.push(`${p.response.status} ${p.response.url}`);
    });
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map((m) => cmd(m)));
    await P.size(width, height); await P.media(dark, reducedMotion);
    return P;
  }
  return {
    page,
    async close() { await send('Browser.close').catch(() => {}); for (let i = 0; i < 40 && !gone; i++) await wait(50); if (!gone) proc.kill(); await wait(200); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Windows still holds a file: the temp folder stays */ } },
  };
}

module.exports = { serve, launch, wait, ROOT };
