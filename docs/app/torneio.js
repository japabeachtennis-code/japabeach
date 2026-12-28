// Regras do Torneio de duplas: grupos, mata-mata e todos contra todos.
// Funções puras, sem tela e sem banco de dados. Cada "id" aqui é uma dupla inscrita.
(function (root) {
  const LIM = { gm: [3, 48], mm: [2, 48], tt: [3, 12] };
  const letra = g => String.fromCharCode(65 + g);
  const nomeFase = n => ({ 2: 'Final', 4: 'Semifinal', 8: 'Quartas de final', 16: 'Oitavas de final', 32: '16 avos de final' })[n] || '32 avos de final';

  // Tamanho dos grupos: o mais perto possível do pedido; no empate, grupos menores. De 3 para cima, nenhum fica com menos de 3.
  function tamanhos(n, tam) {
    const max = Math.max(1, Math.floor(n / Math.min(tam, 3))), longe = g => Math.max(Math.ceil(n / g) - tam, tam - Math.floor(n / g));
    let g = 1; for (let x = 2; x <= max; x++) if (longe(x) <= longe(g)) g = x;
    return Array.from({ length: g }, (_, i) => Math.floor(n / g) + (i < n % g ? 1 : 0));
  }
  // Grupo de uma dupla não tem jogo: é o mesmo que ir direto para o mata-mata.
  const norma = cfg => cfg.fmt === 'gm' && cfg.tam === 1 ? { ...cfg, fmt: 'mm' } : cfg;
  // cfg: { fmt, tam, adv, ter }
  function formato(n, cfg) {
    cfg = norma(cfg);
    const [min, max] = LIM[cfg.fmt]; if (n < min || n > max) return null;
    const grupos = cfg.fmt === 'mm' ? [] : cfg.fmt === 'tt' ? [n] : tamanhos(n, cfg.tam), adv = cfg.fmt === 'gm' ? (grupos.length === 1 ? 2 : cfg.adv) : 0;
    const passam = cfg.fmt === 'mm' ? n : grupos.length * adv, ter = !!cfg.ter && passam > 3;
    const jogosG = grupos.reduce((t, x) => t + x * (x - 1) / 2, 0), jogosK = passam ? passam - 1 + (ter ? 1 : 0) : 0;
    return { grupos, adv, passam, ter, jogosG, jogosK, jogos: jogosG + jogosK };
  }

  // Todos contra todos em rodadas: o primeiro fica fixo e os outros giram.
  function rodadas(p) {
    const l = p.length % 2 ? [...p, null] : p.slice(), n = l.length, out = [];
    for (let r = 0; r < n - 1; r++) {
      out.push(Array.from({ length: n / 2 }, (_, i) => [l[i], l[n - 1 - i]]).filter(([a, b]) => a !== null && b !== null));
      l.splice(1, 0, l.pop());
    }
    return out;
  }

  // Ordem das vagas na chave: 1 e 2 só se cruzam na final, 1 a 4 só na semifinal, e assim por diante.
  function ordemChave(B) { let o = [1]; while (o.length < B) { const m = o.length * 2 + 1; o = o.flatMap(x => [x, m - x]); } return o; }
  // Os primeiros da lista passam direto quando o número não fecha 2, 4, 8, 16...
  function montarChave(l) { let B = 2; while (B < l.length) B *= 2; return ordemChave(B).map(x => l[x - 1] || ''); }

  // p já vem embaralhado.
  function sortear(v, p, cfg) {
    cfg = norma(cfg);
    const f = formato(p.length, cfg); if (!f) return null; let o = 0;
    return { v, p, fmt: cfg.fmt, adv: f.adv, ter: f.ter, g: f.grupos.map(x => ({ p: p.slice(o, o += x) })), ko: cfg.fmt === 'mm' ? { v: 'k', s: montarChave(p) } : null };
  }

  function jogosGrupos(draw, placares) {
    const l = draw.g.flatMap((g, gi) => rodadas(g.p).flatMap((js, r) => js.map(([a, b], i) => {
      const k = `${draw.v}.g${gi}-${r}-${i}`;
      return { a: [a], b: [b], k, r, g: gi, fase: draw.fmt === 'tt' ? `Rodada ${r + 1}` : `Grupo ${letra(gi)}`, deps: [], res: placares[k] || null };
    }))).sort((x, y) => x.r - y.r || x.g - y.g);
    l.forEach((j, i) => { j.n = i + 1; }); return l;
  }

  const vence = j => j.res ? (j.res.a > j.res.b ? j.a : j.b) : [], perde = j => j.res ? (j.res.a > j.res.b ? j.b : j.a) : [];
  // Colunas da chave. Quem passa direto aparece como { bye }.
  function chave(draw, placares) {
    if (!draw.ko) return { colunas: [], terceiro: null };
    const s = draw.ko.s, colunas = []; let n = jogosGrupos(draw, {}).length;
    let vagas = s.map(id => ({ l: id ? [id] : [], t: '', d: [] }));
    const jogo = (k, x, y, extra) => { const ok = x.l.length && y.l.length; return { a: x.l, b: y.l, la: x.t, lb: y.t, k, deps: [...x.d, ...y.d], n: ++n, ko: true, res: ok && placares[k] || null, ...extra }; };
    const P = `${draw.v}.${draw.ko.v}-`; let semi = null, terceiro = null;
    for (let r = 0; vagas.length > 1; r++) {
      const total = vagas.length, fase = nomeFase(total), col = [];
      if (total === 2 && semi && draw.ter) terceiro = jogo(P + '3', ...semi.map(j => ({ l: perde(j), t: `Perdedor do jogo ${j.n}`, d: [j.k] })), { r: 100 + r, fase: 'Disputa de 3º lugar' });
      for (let i = 0; i < total; i += 2) {
        const x = vagas[i], y = vagas[i + 1];
        col.push(!r && (!s[i] || !s[i + 1]) ? { bye: true, a: s[i] ? x.l : y.l, fase } : jogo(`${P}${r}-${i / 2}`, x, y, { r: 100 + r, fase }));
      }
      colunas.push(col); semi = total === 4 && col.every(j => !j.bye) ? col : null;
      vagas = col.map(j => j.bye ? { l: j.a, t: '', d: [] } : { l: vence(j), t: `Vencedor do jogo ${j.n}`, d: [j.k] });
    }
    return { colunas, terceiro };
  }
  function jogos(draw, placares) {
    if (!draw) return [];
    const { colunas, terceiro } = chave(draw, placares), k = colunas.flat().filter(j => !j.bye); if (terceiro) k.splice(-1, 0, terceiro);
    return [...jogosGrupos(draw, placares), ...k];
  }

  // Vitórias; empate de duas duplas vai pelo confronto direto; de três ou mais, saldo de games e games feitos. Por fim, a ordem do sorteio.
  function classificar(ids, js) {
    const t = Object.fromEntries(ids.map((id, o) => [id, { id, o, j: 0, v: 0, sg: 0, gp: 0 }])), dir = {};
    for (const { a, b, res } of js) if (res) {
      for (const [id, p, c] of [[a[0], res.a, res.b], [b[0], res.b, res.a]]) { const e = t[id]; e.j++; e.gp += p; e.sg += p - c; if (p > c) e.v++; }
      dir[a[0] + '|' + b[0]] = res.a > res.b ? a[0] : b[0];
    }
    const iguais = {}, l = Object.values(t); l.forEach(e => (iguais[e.v] ||= []).push(e));
    const out = Object.keys(iguais).sort((x, y) => y - x).flatMap(v => {
      const e = iguais[v]; e.sort((x, y) => y.sg - x.sg || y.gp - x.gp || x.o - y.o);
      if (e.length === 2) { const d = dir[e[0].id + '|' + e[1].id] || dir[e[1].id + '|' + e[0].id]; if (d === e[1].id) e.reverse(); }
      return e;
    });
    out.forEach((e, i) => { e.pos = i + 1; }); return out;
  }
  function grupos(draw, placares) {
    const js = jogosGrupos(draw, placares);
    return draw.g.map((g, i) => ({ nome: draw.fmt === 'tt' ? 'Classificação' : `Grupo ${letra(i)}`, l: classificar(g.p, js.filter(j => j.g === i)) }));
  }
  const gruposProntos = (draw, placares) => draw.g.length > 0 && jogosGrupos(draw, placares).every(j => j.res);

  // Primeiros dos grupos na frente. Os segundos trocam de lugar para que duplas do mesmo grupo só se reencontrem o mais tarde possível.
  function chaveDosGrupos(draw, placares) {
    const gs = grupos(draw, placares), por = (x, y) => y.v / y.j - x.v / x.j || y.sg / y.j - x.sg / x.j || y.gp / y.j - x.gp / x.j || x.g - y.g;
    const vagas = p => gs.map((g, i) => ({ ...g.l[p], g: i })).sort(por), l = Array.from({ length: draw.adv }, (_, p) => vagas(p)).flat();
    const G = gs.length; if (draw.adv < 2 || G < 2) return montarChave(l.map(x => x.id));
    const B = montarChave(l.map(x => x.id)).length, lugar = {}; ordemChave(B).forEach((x, i) => { lugar[x - 1] = i; });
    const custo = () => l.reduce((t, x, i) => { if (i < G) return t; const a = lugar[l.findIndex(y => y.g === x.g)], b = lugar[i]; return t + (a >> 1 === b >> 1 ? 1000 : a < B / 2 === b < B / 2 ? 1 : 0); }, 0);
    for (let c = custo(), mudou = true; c && mudou;) {
      mudou = false;
      for (let i = G; i < l.length && !mudou; i++) for (let j = l.length - 1; j > i; j--) {
        [l[i], l[j]] = [l[j], l[i]]; const n = custo(); if (n < c) { c = n; mudou = true; break; }
        [l[i], l[j]] = [l[j], l[i]];
      }
    }
    return montarChave(l.map(x => x.id));
  }

  // Jogos seguintes que dependem do vencedor de k, já em ordem.
  function dependentes(js, k) { const s = new Set([k]); let n; do { n = s.size; js.forEach(j => { if (j.deps.some(d => s.has(d))) s.add(j.k); }); } while (s.size > n); s.delete(k); return [...s]; }

  // Campeã, vice e terceira; null enquanto não acabou.
  function podio(draw, placares) {
    if (draw.fmt === 'tt') { if (!gruposProntos(draw, placares)) return null; const l = grupos(draw, placares)[0].l; return { c: l[0].id, v: l[1].id, t: l[2]?.id || '' }; }
    const { colunas, terceiro } = chave(draw, placares), f = colunas.at(-1)?.[0]; if (!f?.res || (terceiro && !terceiro.res)) return null;
    return { c: vence(f)[0], v: perde(f)[0], t: terceiro ? vence(terceiro)[0] : '' };
  }

  // Posição final de todas as duplas, para o ranking. Quem cai na mesma fase divide a posição; quem não passa do grupo vem depois, pela posição no grupo.
  function colocacao(draw, placares) {
    const p = podio(draw, placares); if (!p) return null;
    const js = jogos(draw, placares), t = Object.fromEntries(draw.p.map(id => [id, { id, j: 0, v: 0, sg: 0, gp: 0 }])), fases = [];
    for (const { a, b, res } of js) for (const [id, x, y] of [[a[0], res.a, res.b], [b[0], res.b, res.a]]) { const e = t[id]; e.j++; e.gp += x; e.sg += x - y; if (x > y) e.v++; }
    if (draw.fmt === 'tt') grupos(draw, placares)[0].l.forEach(e => fases.push([e.id]));
    else {
      const { colunas, terceiro } = chave(draw, placares), dentro = new Set(draw.ko.s);
      fases.push([p.c], [p.v]);
      colunas.slice(0, -1).reverse().forEach((c, i) => { if (!i && terceiro) fases.push(vence(terceiro), perde(terceiro)); else fases.push(c.filter(j => !j.bye).flatMap(perde)); });
      const fora = []; grupos(draw, placares).forEach(g => g.l.forEach(e => { if (!dentro.has(e.id)) (fora[e.pos] ||= []).push(e.id); })); fases.push(...fora.filter(Boolean));
    }
    let pos = 1; return fases.flatMap(f => { const x = f.map(id => ({ ...t[id], pos })); pos += f.length; return x; });
  }

  // Jogos de mentira para prever a duração: o mata-mata espera todos os grupos.
  function previstos(n, cfg, pre) {
    cfg = norma(cfg);
    const d = sortear(pre, Array.from({ length: n }, (_, i) => `${pre}p${i}`), cfg); if (!d) return [];
    const g = jogosGrupos(d, {}); if (cfg.fmt !== 'gm') return jogos(d, {});
    const ko = jogos({ ...d, ko: { v: 'k', s: montarChave(d.p.slice(0, d.g.length * d.adv)) } }, {}).filter(j => j.ko), todos = g.map(j => j.k);
    return [...g, ...ko.map(j => ({ ...j, deps: [...j.deps, ...todos] }))];
  }

  const R = { LIM, norma, letra, formato, rodadas, montarChave, sortear, jogos, chave, classificar, grupos, gruposProntos, chaveDosGrupos, dependentes, podio, colocacao, previstos };
  if (typeof module !== 'undefined') module.exports = R; else root.Torneio = R;
})(this);
