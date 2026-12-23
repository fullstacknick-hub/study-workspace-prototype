/*
 * One spring for everything that moves. It is driven by hand and not by CSS, because it has to be stopped, turned
 * round and picked up with the speed of a finger. The same two numbers go into Compose: spring(dampingRatio, stiffness).
 */
(function () {
  class Spring {
    constructor(x, draw, { k = 340, z = 0.86, eps = 0.0005 } = {}) { Object.assign(this, { x, v: 0, goal: x, draw, k, z, eps, raf: 0 }); }
    set(x) { this.stop(); this.x = this.goal = x; this.v = 0; this.draw(x); return this; }
    // v: the speed it starts with, in units a second. Without it the spring keeps the speed it has.
    to(goal, v) {
      this.goal = goal; if (v !== undefined) this.v = v;
      if (!this.raf) { this.t = performance.now(); this.raf = requestAnimationFrame((n) => this.step(n)); }
      if (this.done) this.done(false);
      return new Promise((r) => { this.done = r; });
    }
    step(now) {
      let dt = Math.min(0.05, (now - this.t) / 1000); this.t = now;
      const c = 2 * this.z * Math.sqrt(this.k);
      for (; dt > 0; dt -= 0.002) { const h = Math.min(dt, 0.002); this.v += (this.k * (this.goal - this.x) - c * this.v) * h; this.x += this.v * h; }
      if (Math.abs(this.goal - this.x) < this.eps && Math.abs(this.v) < this.eps * 20) { this.x = this.goal; this.v = 0; this.raf = 0; this.draw(this.x); const d = this.done; this.done = null; if (d) d(true); return; }
      this.draw(this.x);
      this.raf = requestAnimationFrame((n) => this.step(n));
    }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; const d = this.done; this.done = null; if (d) d(false); }
  }
  // The same curve for CSS and WAAPI, where nothing has to be caught by a finger.
  function curve(k, z) {
    const w = Math.sqrt(k), wd = w * Math.sqrt(1 - z * z), T = 6.2 / (z * w), n = 32, at = [];
    for (let i = 0; i <= n; i++) { const t = (T * i) / n; at.push(i === n ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))).toFixed(4)); }
    return { easing: `linear(${at.join(',')})`, duration: Math.round(T * 1000) };
  }
  const soft = curve(340, 0.86), drop = curve(380, 0.8);
  document.documentElement.style.setProperty('--spring', `${soft.duration}ms ${soft.easing}`);
  window.Motion = { Spring, soft, drop };
})();
