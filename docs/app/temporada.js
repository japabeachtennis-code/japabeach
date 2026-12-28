// Ranking da temporada: soma as etapas terminadas de uma categoria. Funções puras.
(function (root) {
  // Pontos sugeridos por colocação; o último valor vale para todas as posições seguintes.
  const TABELA = [100, 80, 65, 55, 45, 40, 35, 30, 25];
  const PADRAO = { modelo: 'col', tabela: TABELA, meses: 12, melhores: 0, minimo: 3 };

  function lerTabela(s) {
    const l = String(s).split(/[\s,;]+/).filter(Boolean).map(Number);
    return l.length && l.length <= 24 && l.every((n, i) => Number.isInteger(n) && n >= 0 && n <= 9999 && (!i || n <= l[i - 1])) ? l : null;
  }

  // Período do calendário que contém "hoje", andando "passo" períodos para trás ou para a frente.
  function periodo(meses, passo, hoje) {
    const m = Math.floor(hoje.getMonth() / meses) * meses + passo * meses, ini = new Date(hoje.getFullYear(), m, 1), fim = new Date(hoje.getFullYear(), m + meses, 0);
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const mes = ini.toLocaleDateString('pt-BR', { month: 'long' }), n = ini.getMonth() / meses + 1, a = ini.getFullYear();
    return { ini: iso(ini), fim: iso(fim), nome: meses === 12 ? `${a}` : meses === 1 ? `${mes} de ${a}` : `${n}º ${meses === 6 ? 'semestre' : 'trimestre'} de ${a}` };
  }

  const pontos = (l, c) => c.modelo === 'col' ? c.tabela[Math.min(l.pos, c.tabela.length) - 1] : c.modelo === 'vit' ? l.v * 3 + 1 : 0;

  // etapas: [{ id, nome, data, linhas: [{ pid, nome, pos, v, j, sg }] }]
  function temporada(etapas, cfg) {
    const c = { ...PADRAO, ...cfg }, t = {};
    for (const e of etapas) for (const l of e.linhas) {
      const p = t[l.pid] ||= { pid: l.pid, nome: l.nome, etapas: [] };
      p.nome = l.nome; p.etapas.push({ id: e.id, nome: e.nome, data: e.data, pos: l.pos, v: l.v, j: l.j, sg: l.sg, pts: pontos(l, c), conta: true });
    }
    const soma = (l, k) => l.reduce((s, e) => s + e[k], 0);
    const lista = Object.values(t).map(p => {
      if (c.modelo !== 'apr' && c.melhores) [...p.etapas].sort((a, b) => b.pts - a.pts).slice(c.melhores).forEach(e => { e.conta = false; });
      const v = soma(p.etapas, 'v'), j = soma(p.etapas, 'j'), sg = soma(p.etapas, 'sg');
      return { ...p, v, j, sg, titulos: p.etapas.filter(e => e.pos === 1).length, melhor: Math.min(...p.etapas.map(e => e.pos)),
        fora: c.modelo === 'apr' && p.etapas.length < c.minimo, pts: c.modelo === 'apr' ? Math.round(1000 * v / j) / 10 : soma(p.etapas.filter(e => e.conta), 'pts') };
    });
    const cmp = c.modelo === 'apr' ? (a, b) => a.fora - b.fora || b.pts - a.pts || b.sg / b.j - a.sg / a.j : (a, b) => b.pts - a.pts || b.titulos - a.titulos || a.melhor - b.melhor || b.sg - a.sg;
    lista.sort((a, b) => cmp(a, b) || a.nome.localeCompare(b.nome, 'pt-BR'));
    lista.forEach((p, i) => { p.pos = i && !cmp(lista[i - 1], p) ? lista[i - 1].pos : i + 1; });
    return lista;
  }

  // Três etapas inventadas e fixas, só para mostrar as opções antes do primeiro resultado de verdade.
  function demonstracao(M, ano) {
    const nomes = ['Ana', 'Bia', 'Carla', 'Dani', 'Elisa', 'Flávia', 'Gabi', 'Helena', 'Iara', 'Júlia'], forca = [9, 5, 8, 4, 7, 6, 3, 5, 8, 2];
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    return [[0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8]].map((p, i) => {
      const draw = { v: 'd', p: p.map(String), rod: 0 }, pl = {};
      M.jogos(draw, {}).forEach(j => { const f = l => l.reduce((t, x) => t + forca[x], 0), a = rnd() * (f(j.a) + f(j.b)) < f(j.a), g = Math.floor(rnd() * 6); pl[j.k] = a ? { a: 6, b: g } : { a: g, b: 6 }; });
      return { id: 'demo' + i, nome: `Etapa ${i + 1}`, data: `${ano}-0${i + 1}-16`, linhas: M.classificar(draw.p, M.jogos(draw, pl), 'v').map(l => ({ ...l, pid: l.id, nome: nomes[l.id] })) };
    });
  }

  const T = { TABELA, PADRAO, lerTabela, periodo, temporada, demonstracao };
  if (typeof module !== 'undefined') module.exports = T; else root.Temporada = T;
})(this);
