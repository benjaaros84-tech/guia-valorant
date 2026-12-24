/* Recorridos que respetan las paredes: lee la silueta del minimapa y busca el camino más corto (A*).
   Si la imagen no se puede leer, las fichas se mueven en línea recta. */
const Rutas = {
  N: 160, masc: {}, memo: new Map(),
  async preparar(m) {
    if (this.masc[m]) return;
    try {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = J.mapas[m].img + '?ruta'; await im.decode();
      const N = this.N, c = document.createElement('canvas'); c.width = c.height = N * 4;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, N * 4, N * 4);
      const d = x.getImageData(0, 0, N * 4, N * 4).data, g = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) { const px = (i % N) * 4 + 2, py = Math.floor(i / N) * 4 + 2; g[i] = d[(py * N * 4 + px) * 4 + 3] > 60 ? 1 : 0; }
      /* 2 = celda pegada a una pared: se permite, pero cuesta más */
      const w = g.slice();
      for (let i = 0; i < N * N; i++) if (g[i]) for (const o of [-1, 1, -N, N, -N - 1, -N + 1, N - 1, N + 1]) if (!g[i + o]) { w[i] = 2; break; }
      this.masc[m] = w;
    } catch (e) { console.warn('Sin silueta para', m, e); }
  },
  celda(g, p) {
    const N = this.N, cx = Math.min(N - 1, Math.floor(p[0] / 100 * N)), cy = Math.min(N - 1, Math.floor(p[1] / 100 * N));
    let mejor = -1, dm = 1e9;
    for (let y = Math.max(0, cy - 9); y <= Math.min(N - 1, cy + 9); y++) for (let x = Math.max(0, cx - 9); x <= Math.min(N - 1, cx + 9); x++) {
      const v = g[y * N + x]; if (!v) continue;
      const d = Math.hypot(x - cx, y - cy) + (v === 2 ? 1 : 0); if (d < dm) { dm = d; mejor = y * N + x; }
    }
    return mejor;
  },
  libre(g, a, b) {
    const N = this.N, ax = a % N, ay = Math.floor(a / N), bx = b % N, by = Math.floor(b / N), n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let i = 0; i <= n; i++) if (g[Math.round(ay + (by - ay) * i / n) * N + Math.round(ax + (bx - ax) * i / n)] !== 1 && i > 1 && i < n - 1) return false;
    return true;
  },
  tramo(m, a, b) {
    const g = this.masc[m]; if (!g) return [a, b];
    const clave = m + a + '>' + b; if (this.memo.has(clave)) return this.memo.get(clave);
    const N = this.N, A = this.celda(g, a), B = this.celda(g, b); let r = [a, b];
    if (A >= 0 && B >= 0 && A !== B) {
      const costo = new Float32Array(N * N).fill(1e9), de = new Int32Array(N * N).fill(-1), cubos = [];
      const h = i => Math.hypot(i % N - B % N, Math.floor(i / N) - Math.floor(B / N));
      const meter = (i, f) => { (cubos[Math.floor(f)] ??= []).push(i); };
      costo[A] = 0; meter(A, h(A));
      for (let k = 0; k < cubos.length && de[B] < 0; k++) while (cubos[k]?.length) {
        const i = cubos[k].pop(); if (i === B) break;
        for (const [o, l] of [[-1, 1], [1, 1], [-N, 1], [N, 1], [-N - 1, 1.42], [-N + 1, 1.42], [N - 1, 1.42], [N + 1, 1.42]]) {
          const j = i + o; if (!g[j]) continue;
          const c = costo[i] + l * (g[j] === 2 ? 3 : 1);
          if (c < costo[j] - 1e-4) { costo[j] = c; de[j] = i; meter(j, Math.max(k, c + h(j))); }
        }
      }
      if (de[B] >= 0) {
        const cam = []; for (let i = B; i >= 0; i = de[i]) { cam.unshift(i); if (i === A) break; }
        const s = [cam[0]]; let i = 0;
        while (i < cam.length - 1) { let j = Math.min(cam.length - 1, i + 60); while (j > i + 1 && !this.libre(g, cam[i], cam[j])) j--; s.push(cam[j]); i = j; }
        r = s.map(q => [(q % N + .5) / N * 100, (Math.floor(q / N) + .5) / N * 100].map(v => +v.toFixed(2)));
      }
    }
    this.memo.set(clave, r); return r;
  },
  camino(m, pts) { const r = [pts[0]]; for (let i = 1; i < pts.length; i++) { const t = this.tramo(m, pts[i - 1], pts[i]); if (i === 1) r[0] = t[0]; r.push(...t.slice(1)); } return r; },
  ajustar(m, p) { const g = this.masc[m], c = g ? this.celda(g, p) : -1; if (c < 0) return p; const N = this.N; return [(c % N + .5) / N * 100, (Math.floor(c / N) + .5) / N * 100]; }
};
