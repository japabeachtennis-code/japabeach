// O Japa na abertura: o desenho enviado pela arena, recortado em partes (japa.webp, feito por src/corta.py), com respiração, cabeça que acompanha o toque e golpes.
{
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;
// [x, y, largura, altura no arquivo, x, y, largura, altura no desenho original]
const P = { corpo: [0, 0, 244, 743, 341, 638, 394, 1198], cima: [248, 0, 239, 78, 342, 858, 385, 126], cabeca: [491, 0, 103, 169, 445, 443, 166, 272], raquete: [598, 0, 108, 330, 247, 923, 174, 532], bola: [710, 0, 60, 176, 656, 923, 97, 284] };
const img = new Image(); img.src = 'japa.webp';
const no = document.createElement('div'); no.className = 'cena'; no.setAttribute('role', 'group'); no.setAttribute('aria-label', 'Personagem do Japa');
no.innerHTML = '<canvas aria-hidden="true"></canvas><div class="in"><div class="fala"><h1></h1></div></div><button type="button" class="toque" aria-label="Brincar com o Japa"></button>';
const cv = no.firstChild, g = cv.getContext('2d'), fala = no.querySelector('h1');
let W = 0, H = 0, D = 1, texto = '', volta = 0, acao = null, ini = 0, vez = 0, prox = 6, rodando = false, visto = true, ult = 0, alvo = [0, 0], brilho = -9;
// Cada valor persegue o seu alvo como uma mola: o movimento passa um pouco do ponto e assenta.
const V = {}; for (const k of ['r', 'b', 'y', 'inc', 'cab', 'nod', 'esm']) V[k] = { x: 0, v: 0 };
const mola = (k, a, dt, f = 150, z = .62) => { const m = V[k], n = Math.max(1, Math.ceil(dt / .008)), d = dt / n; for (let i = 0; i < n; i++) { m.v += ((a - m.x) * f - m.v * 2 * z * Math.sqrt(f)) * d; m.x += m.v * d; } return m.x; };
const passo = (t, l) => { let v = l[0][1]; for (const [k, x] of l) if (t >= k) v = x; return v; };
const ACOES = {
  oi: { d: 2.2, f: 'Bora jogar?', q: t => ({ b: t > .1 && t < 1.8 ? -2.45 + Math.sin(t * 11) * .2 : 0, cab: t < 1.8 ? .06 : 0, inc: t < 1.8 ? -.012 : 0 }) },
  golpe: { d: 1.9, f: 'Essa entrou!', q: t => ({ r: passo(t, [[0, -.12], [.15, 3], [.72, 1.95], [1.05, 0]]), b: t < .7 ? -.5 : 0, inc: passo(t, [[0, 0], [.15, .025], [.72, -.04], [1.1, 0]]), y: passo(t, [[0, 0], [.55, 34], [.85, 0]]), cab: t < .7 ? .08 : -.04 }) },
  pulo: { d: 1.5, f: 'Vamos com tudo!', q: t => ({ esm: passo(t, [[0, .05], [.2, -.03], [.62, .035], [.8, 0]]), y: passo(t, [[0, 0], [.2, 105], [.45, 0]]), r: passo(t, [[0, -.08], [.2, .75], [.75, 0]]), b: passo(t, [[0, .08], [.2, -1.1], [.75, 0]]) }) },
  estilo: { d: 1.8, f: 'Óculos no lugar, pé na areia.', q: t => ({ nod: Math.sin(Math.min(t, 1.3) / 1.3 * PI * 3) * 9, cab: t < 1.3 ? -.07 : 0, r: t < 1.3 ? .35 : 0, inc: t < 1.3 ? .015 : 0 }) },
};
const ORDEM = ['golpe', 'oi', 'pulo', 'estilo'];
const parte = n => { const p = P[n]; g.drawImage(img, ...p); };
const gira = (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); f(); g.restore(); };
const nuvem = (x, y, s, cor) => { g.fillStyle = cor; g.beginPath(); for (const [a, b, r] of [[0, 0, 20], [24, -10, 26], [54, -4, 22], [76, 4, 14], [-18, 6, 12]]) { g.moveTo(x + (a + r) * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.rect(x - 18 * s, y, 96 * s, 17 * s); g.fill(); };
function fundo(t) {
  const hz = H - 74, c = g.createLinearGradient(0, 0, 0, hz); c.addColorStop(0, '#ff9a4d'); c.addColorStop(.55, '#ffc276'); c.addColorStop(1, '#ffe7b0'); g.fillStyle = c; g.fillRect(0, 0, W, hz);
  const sx = W < 700 ? W * .8 : W * .5, sy = hz - 34; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(sx, sy, 46, 0, 7); g.fill(); g.fillStyle = '#fff3c455'; g.beginPath(); g.arc(sx, sy, 66 + Math.sin(t) * 2, 0, 7); g.fill();
  for (let i = 0; i < Math.ceil(W / 230) + 1; i++) { const L = W + 260; nuvem((i * 230 + t * (i % 2 ? 5 : 3)) % L - 120, 44 + (i * 53) % 90, .8 + i % 3 * .25, i % 2 ? '#ff8f6b88' : '#ffd9b0cc'); }
  g.fillStyle = '#27a7a0'; g.fillRect(0, hz - 26, W, 26); g.strokeStyle = '#8fe0cf'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < W; x += 46) { const d = Math.sin(t * 1.2 + x) * 6; g.moveTo(x + d, hz - 17 + x % 3 * 4); g.lineTo(x + d + 18, hz - 17 + x % 3 * 4); } g.stroke();
  g.fillStyle = '#f7cf85'; g.fillRect(0, hz, W, H - hz); g.fillStyle = '#eebb67'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, hz + 40); g.quadraticCurveTo(W * .4, hz + 18, W, hz + 48); g.lineTo(W, H); g.fill();
  // rede
  const ty = hz - 66; g.strokeStyle = '#1a1a1c66'; g.lineWidth = 1.2; g.beginPath(); for (let x = 6; x < W; x += 15) { g.moveTo(x, ty); g.lineTo(x, hz + 20); } for (let y = ty + 14; y < hz + 20; y += 14) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  g.fillStyle = '#1a1a1c'; g.fillRect(0, ty - 8, W, 18); g.fillStyle = '#f26a1b'; g.fillRect(0, ty - 6, W, 14); g.fillStyle = '#ffa04a'; g.fillRect(0, ty - 6, W, 5);
}
function bolinha(x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ece72b'; g.strokeStyle = '#1b1213'; g.lineWidth = Math.max(1.6, r * .14); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#f58220'; g.beginPath(); g.arc(r * .9, r * .5, r * .85, 0, 7); g.fill(); g.restore(); g.restore(); }
function desenha(t, dt) {
  const q = { r: 0, b: 0, y: 0, inc: 0, cab: 0, nod: 0, esm: 0 }, ta = acao ? t - ini : 0;
  if (acao) { if (ta > ACOES[acao].d) { acao = null; prox = t + 7 + Math.random() * 4; } else Object.assign(q, ACOES[acao].q(ta)); }
  const resp = Math.sin(t * 1.9), bal = Math.sin(t * .8);
  if (!calmo) { q.r += .035 + bal * .03; q.b += -.03 - Math.sin(t * .8 - .5) * .03; q.inc += bal * .007; q.cab += alvo[0] * .07 + Math.sin(t * .55) * .018; q.nod += alvo[1] * 5; }
  const f = { r: mola('r', q.r, dt, 170, .6), b: mola('b', q.b, dt, 170, .6), y: mola('y', q.y, dt, 120, .75), inc: mola('inc', q.inc, dt, 60), cab: mola('cab', q.cab, dt, 60, .7), nod: mola('nod', q.nod, dt, 90, .7), esm: mola('esm', q.esm, dt, 220, .5) };
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); fundo(calmo ? 0 : t);
  if (!img.complete || !img.naturalWidth) return;
  const s = W < 700 ? .3 : .33, cx = W < 700 ? Math.max(122, W * .34) : Math.max(210, W / 2 - 300), alto = 30;
  const jp = Math.max(0, f.y) * (H < 280 ? .5 : 1);
  g.save(); g.translate(cx, alto - jp * .3 * .6); g.scale(s, s); g.translate(-535, -443);
  g.translate(535, 1700); g.rotate(f.inc); g.scale(1 + f.esm * .5, 1 - f.esm); g.translate(-535, -1700);
  const sobe = calmo ? 0 : resp * 2.2, dx = f.inc * -120;
  g.save(); g.translate(0, -sobe * .6);
  const tz = ([x, y, w, h, X, Y, L, A]) => g.drawImage(img, x, y, w, h, X, Y, L, A);
  tz(P.cima);
  g.fillStyle = '#d97f4e'; g.beginPath(); g.moveTo(486, 640); g.lineTo(568, 640); g.lineTo(552, 684); g.lineTo(523, 706); g.lineTo(500, 684); g.fill();
  gira(527, 672, f.cab, () => { g.translate(dx + f.cab * 40, f.nod * .5 - sobe * .5); tz(P.cabeca);
    const b = (t - brilho) / .9; if (b > 0 && b < 1) { g.save(); g.beginPath(); g.moveTo(467, 535); g.quadraticCurveTo(528, 527, 589, 535); g.lineTo(585, 566); g.quadraticCurveTo(570, 583, 545, 579); g.lineTo(528, 560); g.lineTo(511, 579); g.quadraticCurveTo(486, 583, 471, 566); g.closePath(); g.clip(); const x = 440 + b * 180; g.fillStyle = '#ffffffb0'; g.beginPath(); g.moveTo(x, 520); g.lineTo(x + 20, 520); g.lineTo(x - 6, 590); g.lineTo(x - 26, 590); g.fill(); g.fillStyle = '#ffffff66'; g.beginPath(); g.moveTo(x + 28, 520); g.lineTo(x + 35, 520); g.lineTo(x + 9, 590); g.lineTo(x + 2, 590); g.fill(); g.restore(); } });
  tz(P.corpo);
  for (const [x, a, r] of [[381, f.r, 32], [693, f.b, 31]]) if (Math.abs(a) > .9) { g.fillStyle = '#efa677'; g.strokeStyle = '#1b1213'; g.lineWidth = 6; g.beginPath(); g.arc(x, 950, r, 0, 7); g.fill(); g.stroke(); }
  gira(381, 948, f.r, () => tz(P.raquete)); gira(694, 948, f.b, () => tz(P.bola));
  if (acao === 'golpe') { // a bola chega de cima, encontra a raquete e volta para a tela
    const hit = .78, hx = 138, hy = 640; if (ta > .2 && ta < hit) { const k = (ta - .2) / (hit - .2); bolinha(hx + (1 - k) * 900, hy - 330 * Math.sin((1 - k) * 1.9) - 60 * (1 - k), 26, t * 9); } else if (ta >= hit && ta < 1.5) { const k = (ta - hit) / .72; bolinha(hx + k * 1150, hy - 260 * Math.sin(k * 2.6), 26 + k * k * 70, t * 12); if (k < .22) { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = 45 + k * 200; g.moveTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); g.lineTo(hx + Math.cos(a) * (r + 34), hy + Math.sin(a) * (r + 34)); } g.stroke(); } }
  }
  g.restore(); g.restore();
}
function mede() { const r = no.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); const w = Math.round(W * D), h = Math.round(H * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
function quadro(ms) {
  if (!no.isConnected || document.hidden || !visto) { rodando = false; ult = 0; return; }
  if (!ult || ms - ult >= 30) { const dt = ult ? Math.min(.06, (ms - ult) / 1000) : .016, t = ms / 1000; ult = ms;
    if (t - brilho > 5.5) brilho = t + .4; if (!acao && t > prox) { acao = 'oi'; ini = t; }
    desenha(t, dt); }
  requestAnimationFrame(quadro);
}
function anda() { if (!no.isConnected) return; mede(); if (calmo) return desenha(0, 1); if (!rodando && !document.hidden && visto) { rodando = true; requestAnimationFrame(quadro); } }
img.onload = anda; new ResizeObserver(anda).observe(no); document.addEventListener('visibilitychange', anda);
new IntersectionObserver(l => { visto = l.at(-1).isIntersecting; anda(); }).observe(no);
no.querySelector('.toque').addEventListener('click', () => { const a = ORDEM[vez++ % ORDEM.length]; if (!calmo) { acao = a; ini = performance.now() / 1000; if (a === 'estilo') brilho = ini + .2; } fala.textContent = ACOES[a].f; clearTimeout(volta); volta = setTimeout(() => { fala.textContent = texto; }, 2600); anda(); });
addEventListener('pointermove', e => { if (!no.isConnected) return; const r = no.getBoundingClientRect(); alvo = [Math.max(-1, Math.min(1, (e.clientX - r.left - W * .31) / 300)), Math.max(-1, Math.min(1, (e.clientY - r.top - 80) / 300))]; }, { passive: true });
// A tela é refeita a cada mudança nos dados; o Japa é o mesmo elemento, recolocado no lugar marcado.
window.Cena = { poe(el, tx, baixa) { if (!el) return; if (tx !== texto) { texto = tx; clearTimeout(volta); fala.textContent = tx; } no.classList.toggle('baixa', !!baixa); el.replaceWith(no); anda(); } };
}
