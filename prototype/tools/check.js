/*
 * The command line of the checks. Started by node prototype/js/test.js:
 *   (no option)     the logic checks (js/checks.js), then the pages in a browser (pages.js)
 *   --logic         only the logic checks
 *   --only <text>   only the logic checks whose "group: name" contains the text
 *   --one           one browser instead of two, for a computer with little memory
 * One line for each logic check, and for a page only what failed. The exit code is 1 when one fails or could not run.
 */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), { Duplex } = require('stream');
const ROOT = path.resolve(__dirname, '..');
const read = async (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

// Older versions of Node have these two classes without the format of a zip file.
const squeezer = (make) => function stream(format) { if (format !== 'deflate-raw') throw new TypeError(format); return Duplex.toWeb(make()); };

// Loads the scripts of app.html that need no page: all before spring.js, in their order. Then the checks themselves.
async function load() {
  // What a browser has and a bare context lacks; auth.js and import.js need it.
  const html = await read('app.html'), world = { console, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder, Blob, Response, setTimeout, DecompressionStream: squeezer(zlib.createInflateRaw), CompressionStream: squeezer(zlib.createDeflateRaw) };
  world.window = world;
  vm.createContext(world);
  for (const [, file] of html.slice(0, html.indexOf('js/spring.js')).matchAll(/<script src="(js\/[^"?]+)/g)) vm.runInContext(await read(file), world, { filename: file });
  for (const file of ['js/checks.js', 'js/checks-find.js', 'js/checks-add.js']) vm.runInContext(await read(file), world, { filename: file });
  return world;
}

async function main(args) {
  const option = (name) => { const i = args.indexOf(name); return i < 0 ? '' : args[i + 1] || ''; };
  const only = option('--only'), started = Date.now(), count = { ok: 0, failed: 0, skipped: 0 };
  const print = ({ group, name, state, msg }) => {
    count[state] += 1;
    console.log(`${{ ok: 'ok      ', failed: 'FAILED  ', skipped: 'NOT RUN ' }[state]}${group}: ${name}${state === 'ok' ? '' : '\n          ' + msg.replace(/\n/g, '\n          ')}`);
  };
  const { Checks } = await load();
  await Checks.run(read, { only, each: print });
  // Two browsers share the pages: half the time, and what a computer with 8 GB still carries.
  if (!args.includes('--logic') && !only) { const r = await require('./pages').run([], { one: args.includes('--one') }); count.ok += r.n - r.bad; count.failed += r.bad; }
  if (!count.ok && !count.failed) print({ group: 'checks', name: 'nothing ran', state: 'failed', msg: `No check matches “${only}”.` });
  console.log(`${count.ok} passed, ${count.failed} failed${count.skipped ? `, ${count.skipped} not run` : ''} (${Math.round((Date.now() - started) / 1000)} s)`);
  process.exitCode = count.failed || count.skipped ? 1 : 0;
}

module.exports = { main, load, read };
