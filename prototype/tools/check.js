/*
 * The command line of the checks. Started by node prototype/js/test.js:
 *   (no option)     the logic checks (js/checks.js), then the browser walk (walk.js)
 *   --logic         only the logic checks
 *   --only <text>   only the checks whose "group: name" contains the text
 *   --shots <dir>   also saves a picture of every page and sheet of the walk
 *   --one           one browser instead of two, for a computer with little memory
 * One line for each check. The exit code is 1 when one fails or could not run.
 */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), { Duplex } = require('stream');
const ROOT = path.resolve(__dirname, '..');
const read = async (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

// Older versions of Node have these two classes without the format of a zip file.
const squeezer = (make) => function stream(format) { if (format !== 'deflate-raw') throw new TypeError(format); return Duplex.toWeb(make()); };

// Loads the scripts of index.html that need no page: all before screens.js, in their order.
async function load() {
  // What a browser has and a bare context lacks; auth.js and import.js need it.
  const html = await read('index.html'), world = { console, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder, Blob, Response, setTimeout, DecompressionStream: squeezer(zlib.createInflateRaw), CompressionStream: squeezer(zlib.createDeflateRaw) };
  world.window = world;
  vm.createContext(world);
  for (const [, file] of html.slice(0, html.indexOf('js/screens.js')).matchAll(/<script src="(js\/[^"?]+)/g)) vm.runInContext(await read(file), world, { filename: file });
  return world;
}

async function main(args) {
  const option = (name) => { const i = args.indexOf(name); return i < 0 ? '' : args[i + 1] || ''; };
  const only = option('--only'), shots = option('--shots'), started = Date.now(), count = { ok: 0, failed: 0, skipped: 0 };
  const print = ({ group, name, state, msg }) => {
    count[state] += 1;
    console.log(`${{ ok: 'ok      ', failed: 'FAILED  ', skipped: 'NOT RUN ' }[state]}${group}: ${name}${state === 'ok' ? '' : '\n          ' + msg.replace(/\n/g, '\n          ')}`);
  };
  const { Checks } = await load();
  await Checks.run(read, { only, each: print });
  if (!args.includes('--logic')) {
    // Two browsers share the checks: half the time, and what a computer with 8 GB still carries.
    const taken = new Set(), walk = () => require('./walk').run({ only, shots: shots && path.resolve(shots), each: print, taken })
      .catch((e) => print({ group: 'walk', name: 'did not finish', state: 'failed', msg: e.stack }));
    await Promise.all(args.includes('--one') ? [walk()] : [walk(), walk()]);
  }
  if (!count.ok && !count.failed) print({ group: 'checks', name: 'nothing ran', state: 'failed', msg: `No check matches “${only}”.` });
  console.log(`${count.ok} passed, ${count.failed} failed${count.skipped ? `, ${count.skipped} not run` : ''} (${Math.round((Date.now() - started) / 1000)} s)`);
  process.exitCode = count.failed || count.skipped ? 1 : 0;
}

module.exports = { main };
