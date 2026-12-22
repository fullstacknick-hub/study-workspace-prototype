/*
 * The pages of the account: the first page on a new device (welcome; also after signing out), Sign in, Create account, and the
 * account's part of Settings. They know accounts only through Auth.repo (auth.js).
 *
 * A password is read from its field when the form is sent and goes to Auth.repo, nowhere else. The field
 * has data-secret, so a render keeps what is in it without writing it into the page (app.js).
 */
(function () {
  const { en, F, topbar, shell, page, group, tfCls, openResult, clearErr, announce } = Screens.kit;
  const { esc, words } = UI;
  const closed = () => Auth.repo.unavailable();
  // The form that was sent, while its answer is awaited: hashing takes a moment, a server would too. Who
  // leaves the page, or starts a student test, has changed their mind: nothing comes of it then.
  let working = null;
  const busy = () => !!working && working.repo === Auth.repo && working.route === S.route;

  // ---------- parts ----------
  // The way to a page with a form. Where accounts cannot work it says why instead.
  const entry = (to, label, cls, body) => `<button class="${cls}" ${closed() ? 'data-act="acc-closed" aria-disabled="true" aria-describedby="acc-why"' : `data-act="go" data-to="${to}"`}>${body || t(label)}</button>`;
  const notice = () => (closed() ? `<p class="settext" id="acc-why">${t(closed())}</p>` : `<p class="settext">${t('acc.demo')}</p>`);
  const NA = () => `<span class="tag na">${t('acc.na')}</span>`;
  // Something a demo account does not have: the row opens the reason.
  const missing = (act, label) => `<button class="setrow" data-act="${act}"><span class="body"><span class="t-bl">${t(label)}</span></span>${NA()}</button>`;
  function field(id, label, attrs, { hint = '', end = '' } = {}) {
    const bad = (S.ui.ferr || {})[id], by = [bad && id + '-sup', hint && id + '-hint'].filter(Boolean).join(' ');
    return `<div class="${tfCls(id)}"><label for="${id}">${t(label)}</label><div class="inrow"><input id="${id}" ${attrs}${busy() ? ' readonly' : ''}${bad ? ' aria-invalid="true"' : ''}${by ? ` aria-describedby="${by}"` : ''}>${end}</div>
      ${bad ? `<div class="support" id="${id}-sup">${t(bad)}</div>` : ''}${hint ? `<div class="support hint" id="${id}-hint">${hint}</div>` : ''}</div>`;
  }
  const typed = (key) => `data-input="form" data-k="${key}" value="${esc(F(key))}"`;
  // Not type="email": a browser does not tell where the cursor stands in it, so a render would move it.
  const email = (id, autocomplete) => field(id, 'acc.email', `type="text" inputmode="email" name="email" autocapitalize="off" spellcheck="false" autocomplete="${autocomplete}" ${typed('email')}`);
  const password = (id, autocomplete, hint) => field(id, 'acc.password', `type="${S.ui.shown ? 'text' : 'password'}" name="password" autocapitalize="off" spellcheck="false" autocomplete="${autocomplete}" data-secret data-input="acc-secret"`,
    { hint, end: `<button type="button" class="word" data-act="acc-show" data-for="${id}" aria-label="${t(S.ui.shown ? 'acc.hideLabel' : 'acc.showLabel')}">${t(S.ui.shown ? 'acc.hide' : 'acc.show')}</button>` });
  // The story at the left, what has to be known about the account behind the column rule. The form is never
  // sent by the browser itself (app.js); method says that its fields would not go into the address even then.
  const formPage = (name, title, send, body, rows = '', aside = '') => shell(page('account', topbar({ title: t(title) }), `<div class="listing">${closed() ? `<div class="formside">${notice()}<div class="exits"><button class="btn filled" data-act="look-around">${t('acc.guestGo')}</button></div></div>` : `<div class="withside formside"><div><form class="form" method="post" data-submit="${name}" novalidate aria-busy="${busy()}">${body}
        ${S.ui.failed ? `<p class="failed" id="acc-failed" role="alert" tabindex="-1">${t(S.ui.failed)}</p>` : ''}
        <div class="exits"><button class="btn filled" data-act="${name}"${busy() ? ' aria-disabled="true" aria-busy="true"' : ''}>${t(send)}</button></div></form>${rows}</div>
      <aside><h2 class="sect">${t('acc.about')}</h2><p>${t('acc.demo')}</p>${aside}</aside></div>`}</div>`));

  // ---------- pages ----------
  const worked = () => S.user.guest && Store.touched(S.data, APP_DATA);
  function signIn() {
    return formPage('sign-in', 'acc.signIn', 'acc.signIn', email('in-email', 'username') + password('in-password', 'current-password'),
      `<div class="rows"><button class="setrow" data-act="go" data-to="signup"><span class="body"><span class="t-bl">${t('acc.needOne')}</span></span></button>${missing('acc-forgot', 'acc.forgot')}</div>`,
      worked() ? `<p>${t('acc.guestStays')}</p>` : '');
  }
  function signUp() {
    const take = worked() ? `<label class="setrow take"><span class="body"><span class="t-bl">${t('acc.take')}</span><span>${t('acc.takeSub')}</span></span><input type="checkbox" class="sw" data-change="form" data-k="take" ${F('take', true) ? 'checked' : ''}${busy() ? ' disabled' : ''}></label>` : '';
    return formPage('sign-up', 'acc.signUp', 'acc.signUp',
      field('up-name', 'acc.name', `type="text" name="name" autocomplete="name" maxlength="40" ${typed('name')}`) + email('up-email', 'email') + password('up-password', 'new-password', t('acc.passwordHint')) + take,
      `<div class="rows"><button class="setrow" data-act="go" data-to="signin"><span class="body"><span class="t-bl">${t('acc.haveOne')}</span></span></button></div>`);
  }
  // What the app is for, in the size of the first question on Today, and the two ways to begin. The account
  // comes after them: nobody needs one.
  const way = (part, i) => t('acc.' + part + i);
  function welcome() {
    const story = (to, title, text) => `<li>${entry(to, title, 'row', `<span class="twin"><span class="head">${t(title)}</span>${closed() ? NA() : ''}</span><span class="facts">${t(text)}</span>`)}</li>`;
    const head = `<header class="mast"><div class="who"><h1 class="name" tabindex="-1">${t('common.start')}</h1></div></header>`, { own } = S.data;
    // Who has just signed out finds the way back in before the rest.
    const account = group(t('acc.title'), '', `<ul>${story('signup', 'acc.signUp', 'acc.signUpText')}${story('signin', 'acc.signIn', 'acc.signInText')}</ul>${notice()}`);
    return shell(page('welcome', head, `<div class="welcome listing"><section class="lead"><h2 class="head">${words(t('acc.lead'))}</h2><p>${t(closed() ? 'acc.leadClosed' : own ? 'own.goOn' : worked() ? 'acc.leadGuest' : 'acc.leadText')}</p>
      <div class="exits"><button class="btn filled" data-act="look-around">${t(own || worked() ? 'acc.guestGo' : 'acc.look')}</button>${own ? '' : `<button class="btn outlined" data-act="own-start">${t('own.title')}</button>`}</div></section>
      ${S.route.left ? account : ''}<h2 class="vh">${t('acc.what')}</h2><ol class="can">${[1, 2, 3, 4].map((i) => `<li><b>${way('step', i)}</b><p>${i < 3 ? `<q>${way('show', i)}</q>` : way('show', i)}</p></li>`).join('')}</ol>
      ${S.route.left ? '' : account}</div>`));
  }
  // The first part of Settings.
  function settings() {
    const { guest, name, email: mail } = S.user;
    const who = (line, sub) => `<div class="setrow"><span class="body"><span class="t-bl">${line}</span>${sub ? `<span>${sub}</span>` : ''}</span></div>`;
    return group(t('acc.title'), '', guest
      ? `${who(t('acc.guest'), closed() === 'acc.noStorage' ? '' : t('acc.guestSub'))}<div class="exits">${entry('signup', 'acc.signUp', 'btn outlined')}${entry('signin', 'acc.signIn', 'btn outlined')}</div>${notice()}`
      : `${who(en(name), esc(mail))}${missing('acc-verify', 'acc.verify')}<button class="setrow" data-act="sign-out"><span class="body"><span class="t-bl">${t('acc.signOut')}</span><span>${t('acc.signOutSub')}</span></span></button>${notice()}`);
  }

  // ---------- sending a form ----------
  function fail(bad) {
    S.ui.ferr = bad;
    App.render();
    const el = document.getElementById(Object.keys(bad)[0] || 'acc-failed');
    el.focus(); if (el.select) el.select();
  }
  // call: the method of Auth.repo. ids: its fields and their ids. done(user) is left to do with the one
  // who is signed in now.
  async function send(call, ids, done) {
    if (busy()) return;
    const value = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, document.getElementById(id).value]));
    const named = (bad) => Object.fromEntries(Object.entries(bad).map(([k, key]) => [ids[k], key]));
    const bad = Auth.repo.faults(value, call === 'register');
    S.ui.failed = null; S.ui.shown = false;
    if (Object.keys(bad).length) { fail(named(bad)); return; }
    const mine = working = { repo: Auth.repo, route: S.route }, wanted = () => working === mine && busy();
    S.ui.ferr = null;
    App.render();
    announce(t(call === 'register' ? 'acc.signingUp' : 'acc.signingIn'));
    const r = await mine.repo[call](value, () => wanted() && App.persist()), here = wanted();
    if (working === mine) working = null;
    if (!here) return;
    if (r.ok) {
      // Data that cannot be opened must not leave a session that nobody can get out of.
      try { done(r.user); } catch (e) { await mine.repo.logout(); S.ui.failed = 'acc.errOther'; fail({}); throw e; }
    } else { if (!r.field) S.ui.failed = r.error; fail(r.field ? named({ [r.field]: r.error }) : {}); }
  }
  async function leave(call, page, said) {
    if (!S.user.guest && !App.persist()) { App.snack('snack.notSignedOut'); return; }
    const r = await Auth.repo[call]();
    if (!r.ok) { App.snack(r.error); return; }
    App.enter(r.user, { page });
    if (page === 'welcome') { S.route.left = true; App.render(); }
    if (said) App.snack(said);
  }

  // Nothing is replaced before it is clear who goes on.
  async function beginOwn() {
    if (S.user.guest) { const r = await Auth.repo.guest(); if (!r.ok) { App.snack(r.error); return; } }
    App.startOwn();
  }

  Screens.add({
    routes: { welcome: { view: welcome, bare: true }, signin: { view: signIn, bare: true }, signup: { view: signUp, bare: true } },
    sheets: Object.assign({ 'own-start': { label: 'own.title', modal: true, own: true, view: () => `<div class="result"><h3>${t('own.q')}</h3><p class="t-bl">${t('own.warn')}</p>${S.user.guest && !closed() ? `<p class="t-bl">${t('own.keep')}</p>` : ''}
      <div class="exits"><button class="btn text" data-act="close">${t('common.cancel')}</button><button class="btn danger" data-act="do-own-start">${t('own.yes')}</button></div></div>` } }, Object.fromEntries(['forgot', 'verify'].map((k) => ['acc-' + k, { label: 'acc.' + k, modal: true, view: () => `<div class="result"><h3>${t('acc.' + k)}</h3><p class="t-bl">${t(`acc.${k}Text`)}</p></div>` }]))),
    act: {
      'sign-in'() { send('login', { email: 'in-email', password: 'in-password' }, (user) => { App.enter(user); App.snack(S.unreadable ? 'snack.unreadable' : 'snack.signedIn', { name: user.name }); }); },
      'sign-up'() {
        const take = !!worked() && F('take', true);
        send('register', { name: 'up-name', email: 'up-email', password: 'up-password' }, (user) => {
          const moved = App.enter(user, { take });
          App.snack(!take ? 'snack.signedUp' : moved ? 'snack.signedUpTook' : 'snack.notTaken');
        });
      },
      'sign-out'() { leave('logout', 'welcome', 'snack.signedOut'); },
      'look-around'() { leave('guest', 'today'); },
      // Own material takes the place of what is there, so where something was done the app asks first.
      'own-start'() { if (Store.touched(S.data, APP_DATA)) openResult({ kind: 'own-start' }); else beginOwn(); },
      'do-own-start': beginOwn,
      'acc-closed'() { announce(t(closed())); },
      'acc-forgot'() { openResult({ kind: 'acc-forgot' }); },
      'acc-verify'() { openResult({ kind: 'acc-verify' }); },
      // In place, so the cursor stays where it is.
      'acc-show'(el) {
        S.ui.shown = !S.ui.shown;
        document.getElementById(el.dataset.for).type = S.ui.shown ? 'text' : 'password';
        el.textContent = t(S.ui.shown ? 'acc.hide' : 'acc.show');
        el.setAttribute('aria-label', t(S.ui.shown ? 'acc.hideLabel' : 'acc.showLabel'));
      },
    },
    input: { 'acc-secret': clearErr },
  });
  window.Account = { settings, missing };
})();
