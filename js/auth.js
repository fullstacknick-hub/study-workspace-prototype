/*
 * Accounts. The app knows them only through Auth.repo, so a server can take the place of local():
 *
 *   register({ name, email, password }, ready), login({ email, password }, ready)
 *   logout(), guest()     both end the session; the guest is then the one who uses the app
 *   current()             who uses the app now: the one signed in, or the guest
 *     All are async and never reject: { ok: true, user } or { ok: false, error, field }. error is an
 *     i18n key, field the one it is about, if any. user: { id, name, email }, or Auth.GUEST.
 *     ready() is asked at the last moment. When it says false, because the form was left or the work of
 *     the one before could not be saved, there is no new account and no session.
 *   faults(fields, isNew) what is wrong with a form before it is sent: { field: i18n key }
 *   unavailable()         the i18n key of the reason why nobody can register or sign in here, or null
 *
 * local() simulates accounts on this device. Their key is their own, apart from the learning data, so
 * a reset or a student test never removes one. A password is never kept, only the PBKDF2 hash that
 * checks it; without WebCrypto (a page over plain http) there are no accounts, only the guest. Learning
 * data is not handled here: Store keeps it by the user's id, and page-me.js opens it.
 * No DOM access: the storage and the crypto are passed in.
 */
(function () {
  const KEY = 'studyproto.accounts.v1';
  const ITERATIONS = 600000, MIN_PASSWORD = 8;
  const GUEST = Object.freeze({ id: Store.GUEST, guest: true });

  // Full-width ＠ and letters, as a Chinese keyboard types them, become the plain ones.
  const clean = (email) => String(email).normalize('NFKC').trim().toLowerCase();
  function faults({ name, email, password }, isNew) {
    const bad = {};
    if (isNew && !name.trim()) bad.name = 'acc.errName';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(email))) bad.email = 'acc.errEmail';
    if (isNew ? [...password].length < MIN_PASSWORD : !password) bad.password = isNew ? 'acc.errShort' : 'acc.errPassword';
    return bad;
  }

  const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const bytes = (text) => Uint8Array.from(text.match(/../g), (x) => parseInt(x, 16));
  // Looks at every byte, so the time it takes tells nothing about where two hashes differ.
  const same = (a, b) => a.length === b.length && a.reduce((d, x, i) => d | (x ^ b[i]), 0) === 0;
  const yes = ({ id, name, email, guest }) => ({ ok: true, user: guest ? GUEST : { id, name, email } });
  const no = (error, field) => ({ ok: false, error, field });
  const never = (fn) => async (...args) => { try { return await fn(...args); } catch (e) { console.error('Accounts:', e); return no('acc.errOther'); } };
  // Only a record with all its parts can be signed in to. Another one stays where it is and is passed over.
  const whole = (u) => !!u && ['id', 'email', 'salt', 'hash'].every((k) => u[k] && typeof u[k] === 'string') && u.iterations > 0;

  function local({ storage, crypto, iterations = ITERATIONS }) {
    const disk = Store.disk(storage);
    const load = () => Object.assign({ users: [], session: null }, disk.read(KEY, (all) => Array.isArray(all.users)));
    const find = (email) => load().users.find((u) => whole(u) && u.email === clean(email));
    const enter = (all, user) => { all.session = user.id; return disk.write(KEY, all) ? yes(user) : no('acc.errSave'); };
    async function derive(password, { salt, iterations: n }) {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
      return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: n }, key, 256));
    }
    const random = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
    // An unknown email is checked against this, so it takes as long as a wrong password.
    const NOBODY = { salt: '00'.repeat(16), iterations, hash: '' };

    const unavailable = () => (!crypto || !crypto.subtle ? 'acc.noCrypto' : disk.open() ? null : 'acc.noStorage');
    // Nothing to send, or what is wrong before anything is sent.
    function refuse(fields, isNew) {
      const why = unavailable(), bad = faults(fields, isNew), [field] = Object.keys(bad);
      return why ? no(why) : field ? no(bad[field], field) : null;
    }
    async function leave() {
      const all = load();
      if (!all.session) return yes(GUEST);
      all.session = null;
      return disk.write(KEY, all) ? yes(GUEST) : no('acc.errSave');
    }
    return {
      unavailable, faults,
      register: never(async (fields, ready = () => true) => {
        const taken = () => (find(fields.email) ? no('acc.errTaken', 'email') : null), refused = refuse(fields, true) || taken();
        if (refused) return refused;
        const user = { id: 'u-' + random(8), name: fields.name.trim(), email: clean(fields.email), salt: random(16), iterations, createdAt: new Date().toISOString() };
        user.hash = hex(await derive(fields.password, user));
        // Asked and read again after the wait: another tab can have written meanwhile.
        const again = taken();
        if (again) return again;
        if (!ready()) return no('acc.errSave');
        const all = load();
        all.users.push(user);
        return enter(all, user);
      }),
      login: never(async (fields, ready = () => true) => {
        const refused = refuse(fields, false);
        if (refused) return refused;
        const user = find(fields.email) || NOBODY, hash = await derive(fields.password, user);
        if (!same(hash, bytes(user.hash || '00'))) return no('acc.errWrong', 'password');
        return ready() ? enter(load(), user) : no('acc.errSave');
      }),
      logout: leave,
      guest: leave,
      async current() { const { users, session } = load(); return yes(users.find((u) => whole(u) && u.id === session) || GUEST); },
    };
  }

  window.Auth = { GUEST, KEY, local, repo: local({ storage: () => localStorage, crypto: window.crypto }) };
})();
