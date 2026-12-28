// Regras do Super: tabela de jogos de 4 a 24 pessoas, classificação e previsão de horários.
// Funções puras, sem tela e sem banco de dados.
(function (root) {
  // Primeira rodada de cada tamanho; as outras saem girando os números. Cada 4 números são um jogo: a+b contra c+d.
  // -1 é a pessoa fixa, usada quando o total é múltiplo de 4. Ninguém repete parceiro.
  const BASE = {
    4: [-1,2,0,1], 5: [2,3,4,1], 6: [0,5,4,2], 7: [5,4,6,1], 8: [2,6,-1,0,4,5,1,3],
    9: [0,1,7,3,6,4,5,2], 10: [2,9,5,1,6,8,3,4], 11: [9,10,0,6,8,4,3,1],
    12: [2,0,3,7,5,8,9,10,1,6,4,-1], 13: [0,8,5,6,4,10,3,1,12,9,7,11], 14: [13,8,3,5,10,2,12,1,0,4,7,6],
    15: [9,3,13,1,0,5,12,14,8,7,2,10], 16: [11,-1,7,14,10,12,5,8,6,1,9,0,3,4,2,13],
    17: [7,13,0,2,8,16,6,5,11,4,12,9,14,1,15,10], 18: [2,14,6,1,13,17,8,11,16,9,10,12,7,15,4,5],
    19: [12,11,7,18,1,17,0,15,3,13,6,4,5,10,14,2], 20: [9,5,14,6,4,18,0,16,7,8,2,15,1,-1,3,12,11,13,17,10],
    21: [6,0,1,8,13,10,17,7,3,19,14,15,18,20,5,9,12,4,11,2], 22: [11,21,15,13,3,8,10,17,9,1,4,0,16,7,19,18,6,12,2,5],
    23: [19,5,22,0,2,6,1,14,20,13,11,3,21,16,12,9,8,10,18,7], 24: [11,21,14,9,4,2,13,5,10,19,6,0,20,17,3,22,-1,12,18,7,8,1,16,15]
  };
  const MIN = 4, MAX = 24;

  function embaralhar(l, rnd = Math.random) {
    l = l.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  // Quantas rodadas completas, jogos por rodada e jogos por pessoa. "curto": pode parar antes sem ninguém jogar menos.
  function formato(n, rod) {
    if (n < MIN || n > MAX) return null;
    const curto = n % 4 === 0, cheio = curto ? n - 1 : n, r = curto && rod ? Math.min(rod, cheio) : cheio, porRodada = Math.floor(n / 4);
    return { rodadas: r, cheio, curto, porRodada, jogos: r * porRodada, porPessoa: r * porRodada * 4 / n, folga: n % 4 };
  }

  function tabela(p, rod) {
    const n = p.length, f = formato(n, rod); if (!f) return [];
    const m = f.curto ? n - 1 : n, q = (x, r) => x < 0 ? p[n - 1] : p[(x + r) % m], b = BASE[n];
    return Array.from({ length: f.rodadas }, (_, r) => Array.from({ length: f.porRodada }, (_, i) => {
      const [a1, a2, b1, b2] = b.slice(4 * i, 4 * i + 4).map(x => q(x, r));
      return { a: [a1, a2], b: [b1, b2] };
    }));
  }

  // placares: { chave: {a, b, wo} }
  function jogos(draw, placares) {
    if (!draw) return [];
    let n = 0;
    return tabela(draw.p, draw.rod).flatMap((r, ri) => r.map((j, i) => {
      const k = `${draw.v}.${ri}-${i}`;
      return { ...j, k, r: ri, i, n: ++n, res: placares[k] || null };
    }));
  }

  // criterio 'v': vitórias, saldo de games, games feitos. 'g': games feitos, saldo, vitórias. Empate exato divide a posição.
  function classificar(ids, js, criterio) {
    const t = Object.fromEntries(ids.map((id, o) => [id, { id, o, j: 0, v: 0, sg: 0, gp: 0 }]));
    for (const { a, b, res } of js) if (res) for (const [l, p, c] of [[a, res.a, res.b], [b, res.b, res.a]]) for (const id of l) {
      const e = t[id]; e.j++; e.gp += p; e.sg += p - c; if (p > c) e.v++;
    }
    const cmp = criterio === 'g' ? (x, y) => y.gp - x.gp || y.sg - x.sg || y.v - x.v : (x, y) => y.v - x.v || y.sg - x.sg || y.gp - x.gp;
    const l = Object.values(t).sort((x, y) => cmp(x, y) || x.o - y.o);
    l.forEach((e, i) => { e.pos = i && !cmp(l[i - 1], e) ? l[i - 1].pos : i + 1; });
    return l;
  }

  // Fila com previsão: cada quadra que vaga recebe o próximo jogo em que os quatro estão livres.
  // ocupadas = { quadra: {k, at} }; quem(id) diz a pessoa (ou as pessoas) por trás do inscrito, que pode estar em duas categorias.
  // deps são os jogos que precisam terminar antes, como no mata-mata.
  function agenda(js, { quadras, dur, agora, ocupadas, quem = x => x }) {
    const D = dur * 6e4, est = {}, livre = {}, pessoa = {}, acaba = {}, q = Array.from({ length: quadras }, (_, i) => i + 1);
    const pend = js.filter(j => !j.res), gente = j => [...j.a, ...j.b].flatMap(quem);
    const falta = new Set(pend.map(j => j.k)), deps = j => (j.deps || []).filter(k => falta.has(k));
    q.forEach(c => { livre[c] = agora; });
    for (const c of q) {
      const o = ocupadas[c], j = o && pend.find(x => x.k === o.k); if (!j || est[j.k]) continue;
      est[j.k] = { t: o.at, c, on: true }; acaba[j.k] = livre[c] = Math.max(agora, o.at + D); gente(j).forEach(p => { pessoa[p] = livre[c]; });
    }
    const fila = pend.filter(j => !est[j.k]), ordem = [];
    while (fila.length) {
      const c = q.reduce((x, y) => livre[y] < livre[x] ? y : x);
      let bi = 0, bt = Infinity;
      fila.forEach((j, i) => { const d = deps(j); if (d.some(k => !acaba[k])) return; const t = Math.max(livre[c], ...d.map(k => acaba[k]), ...gente(j).map(p => pessoa[p] || 0)); if (t < bt) { bt = t; bi = i; } });
      const j = fila.splice(bi, 1)[0];
      est[j.k] = { t: bt, c }; acaba[j.k] = livre[c] = bt + D; gente(j).forEach(p => { pessoa[p] = bt + D; }); ordem.push(j);
    }
    return { est, ordem, fim: Math.max(agora, ...Object.values(livre)) };
  }

  const digitos = s => String(s || '').replace(/\D/g, '');
  function cpfValido(s) {
    const d = digitos(s); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    const dv = n => { let t = 0; for (let i = 0; i < n; i++) t += d[i] * (n + 1 - i); return t * 10 % 11 % 10; };
    return dv(9) === +d[9] && dv(10) === +d[10];
  }
  // Celular ou fixo com DDD, com ou sem o 55 na frente.
  const telefone = s => { let d = digitos(s); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); return /^[1-9]\d(9\d{8}|[2-5]\d{7})$/.test(d) ? d : ''; };
  const emailValido = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());

  // Lê uma ou várias fichas coladas do WhatsApp. "par" vem preenchido na ficha de dupla.
  function lerFichas(txt) {
    const out = [];
    for (const bloco of String(txt).replace(/[*\u200e\u200f\u202a-\u202e]/g, '').split(/(?=\bnome(?: completo)?\s*:)/i)) {
      const pega = r => (bloco.match(r) || [])[1]?.trim() || '';
      const nome = pega(/^nome(?: completo)?\s*:[ \t]*([^\n]+)/i); if (!nome) continue;
      const par = pega(/^[ \t]*parceir[oa]\s*:[ \t]*([^\n]+)/im).replace(/\s+/g, ' ').slice(0, 80);
      out.push({ par: par ? { nome: par, tel: telefone(pega(/telefone d[oa] parceir[oa]\s*:[ \t]*([^\n]+)/i)), cpf: digitos(pega(/cpf d[oa] parceir[oa]\s*:[ \t]*([^\n]+)/i)).slice(0, 11), email: pega(/e-?mail d[oa] parceir[oa]\s*:[ \t]*(\S+)/i).slice(0, 120) } : null,
        cat: (pega(/categoria\s*:[ \t]*([^\n]+)/i).match(/^(Feminino|Masculino) (Profissional|AB|BC|CD|[ABCD])$/) || [''])[0], nome: nome.replace(/\s+/g, ' ').slice(0, 80), tel: telefone(pega(/(?:telefone|celular|whatsapp)\s*:[ \t]*([^\n]+)/i)),
        cpf: digitos(pega(/cpf\s*:[ \t]*([^\n]+)/i)).slice(0, 11), email: pega(/e-?mail\s*:[ \t]*(\S+)/i).slice(0, 120) });
    }
    return out;
  }

  const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Confere e arruma a chave Pix conforme o tipo. Devolve '' se não valer.
  function chavePix(tipo, s) {
    s = String(s || '').trim(); const d = digitos(s);
    if (tipo === 'cpf') return cpfValido(d) ? d : '';
    if (tipo === 'cnpj') return d.length === 14 ? d : '';
    if (tipo === 'tel') { const t = telefone(s); return t ? '+55' + t : ''; }
    if (tipo === 'email') return emailValido(s) && s.length <= 77 ? s.toLowerCase() : '';
    return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s) ? s.toLowerCase() : '';
  }

  // Pix copia e cola estático (BR Code do Banco Central), com CRC16 no fim.
  function pixCopiaECola({ chave, nome, cidade, valor, id }) {
    const c = (t, v) => t + String(v.length).padStart(2, '0') + v, limpa = (s, n) => semAcento(s).replace(/[^A-Za-z0-9 .-]/g, '').trim().slice(0, n).trim().toUpperCase();
    const s = c('00', '01') + c('26', c('00', 'br.gov.bcb.pix') + c('01', chave)) + c('52', '0000') + c('53', '986') + (valor > 0 ? c('54', valor.toFixed(2)) : '')
      + c('58', 'BR') + c('59', limpa(nome, 25)) + c('60', limpa(cidade, 15)) + c('62', c('05', digitosLetras(id).slice(0, 25) || '***')) + '6304';
    let crc = 0xFFFF;
    for (const ch of s) { crc ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? crc << 1 ^ 0x1021 : crc << 1) & 0xFFFF; }
    return s + crc.toString(16).toUpperCase().padStart(4, '0');
  }
  const digitosLetras = s => String(s || '').replace(/[^A-Za-z0-9]/g, '');

  const M = { semAcento, chavePix, pixCopiaECola, MIN, MAX, embaralhar, formato, tabela, jogos, classificar, agenda, digitos, cpfValido, telefone, emailValido, lerFichas };
  if (typeof module !== 'undefined') module.exports = M; else root.Motor = M;
})(this);
