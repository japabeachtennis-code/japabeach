// Japa Beach: telas do organizador e do atleta. O papel vem das regras do banco, não desta página.
{
const $ = s => document.querySelector(s), M = window.Motor, T = window.Temporada, R = window.Torneio;
// O organizador pode ver o aplicativo como atleta; a escolha vale só nesta aba.
const N = window.Nuvem, COMO = N.admin && sessionStorage.getItem('visao') === 'atleta', ADM = N.admin && !COMO, EU = N.user.uid, ARENA = '17997836868';
let eu = null, meus = {}, soltaMeus = {}, euPronto = ADM;
// O atleta só enxerga os botões desta lista; as regras do banco recusam o resto de qualquer forma.
const LIVRE = new Set(['inicio', 'secao', 'evento', 'aba', 'cat', 'catRank', 'passo', 'pessoaRank', 'fechar', 'sim', 'copiar', 'perfil', 'sair', 'inscrever', 'pagarEu', 'cancelaEu', 'tiraFoto', 'excluirConta', 'visao', 'avisos', 'abreAviso', 'ligaPush', 'desligaPush', 'depoisPush', 'entrarCat']);
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const novoId = () => 'x' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
const p2 = n => String(n).padStart(2, '0');
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const dataDe = (d, t = '00:00') => { const [y, m, x] = String(d).split('-').map(Number), [H, N] = String(t).split(':').map(Number); return new Date(y, m - 1, x, H || 0, N || 0); };
const dataBR = d => dataDe(d).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
const hora = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dinheiro = s => { s = String(s || '').replace(/[^\d.,]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return Math.round(Number(s) * 100) / 100 || 0; };
const fone = t => t ? `(${t.slice(0, 2)}) ${t.slice(2, -4)}-${t.slice(-4)}` : '';
const cpfF = c => c && c.length === 11 ? `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}` : c || '';
const zap = (tel, txt) => `https://wa.me/${tel ? '55' + tel : ''}?text=${encodeURIComponent(txt)}`;
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const duracao = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? p2(m % 60) : ''}`; };
const slug = s => M.semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

const CATS = [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D'], ['AB', 'AB'], ['BC', 'BC'], ['CD', 'CD'], ['PRO', 'Profissional']];
// A categoria é do inscrito; a chave junta gênero e nível, como F-CD. X é quem ainda está sem categoria.
const chaveCat = i => i.gen && i.cat ? `${i.gen}-${i.cat}` : 'X';
const TODAS = [...['F', 'M'].flatMap(g => CATS.map(c => `${g}-${c[0]}`)), 'X'];
const nomeCat = k => { const [g, c] = k.split('-'); return k === 'X' ? 'Sem categoria' : `${g === 'F' ? 'Feminino' : 'Masculino'} ${CATS.find(x => x[0] === c)?.[1] || ''}`; };
const deNome = n => TODAS.find(k => k !== 'X' && nomeCat(k) === n) || '';
// Categorias que o organizador abriu; evento antigo, sem essa escolha, tem todas.
const abertas = e => TODAS.filter(k => k !== 'X' && (!e.abertas || e.abertas.includes(k)));
// Vai no fim do link da ficha: um bit por categoria, na ordem de TODAS.
const codigoCats = e => 'c' + TODAS.slice(0, 16).reduce((t, k, i) => t + (abertas(e).includes(k) ? 2 ** i : 0), 0).toString(16).padStart(4, '0');
const listaCats = e => [['F', 'Feminino'], ['M', 'Masculino']].map(([g, n]) => [n, CATS.filter(c => abertas(e).includes(`${g}-${c[0]}`)).map(c => c[1])]).filter(x => x[1].length).map(([n, l]) => `${n}: ${l.join(', ')}`).join('\n');
const noEvento = i => ev.nome + (chaveCat(i) === 'X' ? '' : `, ${nomeCat(chaveCat(i))}`) + (tor() ? `, dupla ${i.nome}` : '');
const ABAS = [['inscritos', 'Inscritos'], ['quadras', 'Quadras'], ['jogos', 'Jogos'], ['classificacao', 'Classificação']];
// Três tipos de evento: sem tipo é Super, 'T' é Torneio e 'R' é etapa do ranking. Só a etapa dá pontos.
const SECAO = { S: 'super', T: 'torneios', R: 'temporada' };
const tipo = (e = ev) => e?.tipo || 'S';
const tipoNovo = () => rota.t === 'torneios' ? 'T' : rota.t === 'temporada' ? 'R' : 'S';
const NOVO = { S: 'Criar grupo', T: 'Criar torneio', R: 'Criar etapa' };
const etapa = (e = ev) => tipo(e) === 'R';
// Verdadeiro quando se joga em dupla fixa: todo Torneio e a etapa que não for individual.
const emDupla = (t, fmt) => t === 'T' || (t === 'R' && !!fmt && fmt !== 'ind');
const tor = (e = ev) => emDupla(tipo(e), e?.fmt);
const nomeInd = n => etapa() ? `Etapa com ${n} pessoas` : `Super ${n}`;
const FORMATOS = [['gm', 'Grupos e mata-mata'], ['mm', 'Só mata-mata'], ['tt', 'Todos contra todos']];
const cfgT = (e = ev) => ({ fmt: e.fmt || 'gm', tam: e.tam || 4, adv: e.adv || 2, ter: !!e.ter });
const cfgJ = () => R.norma(cfgT());
// Quem se inscreve: uma pessoa no Super, uma dupla no Torneio.
const uni = n => tor() ? plural(n, 'dupla', 'duplas') : plural(n, 'pessoa', 'pessoas');
const primeiro = i => (i.n1 || i.nome).split(' ')[0];
let assets = null, fotos = {};
let db = null, estado = 'carregando';
let cfgRank = {}, passo = 0, selRank = '', etapas = null, versaoEt = 0;
let eventos = [], pessoas = {}, ev = null, todos = [], ins = [], placares = {}, ocup = {}, prontos = new Set(), soltar = [];
let rota = { t: 'inicio' }, sel = '', busca = '', dlg = null, vistaChave = '', pendente = null;

// ---------- banco ----------
let fila = Promise.resolve();
const espera = ms => new Promise(r => setTimeout(r, ms));
function grava(fn) {
  const t = fila.then(async () => {
    for (let n = 0; ; n++) try { return await fn(); } catch (e) {
      if (n > 3 || !['unavailable', 'resource_exhausted'].includes(e.code)) throw e;
      await espera(600 * 2 ** n + Math.random() * 400);
    }
  });
  fila = t.catch(() => {}); return t;
}
const falha = e => avisar(e?.code === 'quota_exceeded' ? 'O espaço de dados acabou. Exclua eventos antigos.' : 'Não consegui salvar. Confira a internet e tente de novo.');
const salva = (path, dados) => grava(() => db.doc(path).set(dados));
const apaga = path => grava(() => db.doc(path).delete());
const erroLeitura = () => { estado = 'erro'; pinta(); };

async function inicia() {
  const user = await window.claude?.use?.('user');
  if (!((await user?.canEdit()) ?? false)) { estado = 'fechado'; return pinta(); }
  db = await window.claude.use('db');
  if (!db) { estado = 'erro'; return pinta(); }
  window.claude.use('assets').then(a => { assets = a; }).catch(() => {});
  const relogio = setTimeout(() => { if (estado === 'carregando') { estado = 'demora'; pinta(); } }, 10000);
  db.collection('eventos').onSnapshot(s => {
    eventos = s.docs.map(d => { const e = d.data(); return { id: d.id, ...e, draws: { ...(e.draw ? { X: e.draw } : {}), ...e.draws } }; }).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
    etapas = null; if (!ADM) { segueMeus(); segueVistas(); confereAvisos(); }
    if (!s.metadata.fromCache || eventos.length) { clearTimeout(relogio); estado = 'ok'; }
    abre();
  }, erroLeitura);
  seguePush();
  db.doc('config/ranking').onSnapshot(s => { cfgRank = s.data() || {}; pinta(); }, erroLeitura);
  if (!ADM) return db.doc('pessoas/' + EU).onSnapshot(s => { eu = s.data() || null; if (!euPronto && (eu || !s.metadata.fromCache)) { euPronto = true; if (!eu && !COMO) mostra('perfil'); } pinta(); }, erroLeitura);
  db.collection('pessoas').onSnapshot(s => { pessoas = Object.fromEntries(s.docs.map(d => [d.id, { id: d.id, ...d.data() }])); espelha(); pinta(); }, erroLeitura);
}

// Inscrições do próprio atleta nos eventos que ainda vão acontecer, ou no que estiver aberto.
function segueMeus() {
  const quer = new Set(eventos.filter(e => e.data >= hojeISO() || e.id === rota.id).map(e => e.id));
  for (const id of Object.keys(soltaMeus)) if (!quer.has(id)) { soltaMeus[id](); delete soltaMeus[id]; delete meus[id]; }
  for (const id of quer) soltaMeus[id] ||= N.minhas(id, l => { meus[id] = l; segueVistas(); confereAvisos(); pinta(); }, erroLeitura);
}
// Cópia pública do evento para os atletas: só nomes confirmados, fotos e jogos, sem pagamento nem dados pessoais.
let tEspelho, espelhos = {};
function espelha() {
  if (!ADM || !ev || prontos.size < 3) return; clearTimeout(tEspelho);
  tEspelho = setTimeout(async () => {
    if (!ev || prontos.size < 3) return; const id = ev.id, noJogo = new Set(Object.values(ev.draws).filter(Boolean).flatMap(d => d.p));
    const gente = todos.filter(i => noJogo.has(i.id) || (!i.canc && garantido(i))).map(i => ({ id: i.id, gen: i.gen || '', cat: i.cat || '', nome: i.nome, n: i.n, pid: i.pid || '', f1: pessoas[i.pid]?.foto || '', ...(i.n1 ? { n1: i.n1, n2: i.n2, pid2: i.pid2 || '', f2: pessoas[i.pid2]?.foto || '' } : {}) }));
    const v = { ins: gente, placares, quadras: ocup }, cats = etapa() ? sorteadas().map(k => ({ k, linhas: linhasDe(ev, k, Object.fromEntries(todos.map(i => [i.id, i])), placares) })).filter(c => c.linhas) : [];
    const res = { nome: ev.nome, data: ev.data, cats };
    try { for (const [p, d] of [['vista/' + id, v], ...(etapa() ? [['resumos/' + id, res]] : [])]) { const t = JSON.stringify(d); if (espelhos[p] !== t) { await salva(p, d); espelhos[p] = t; } } } catch (e) { console.error(e); falha(e); }
  }, 900);
}

// Assina os dados do evento aberto uma única vez; troca só quando muda de evento.
function abre() {
  const m = location.hash.match(/^#(cadastros|temporada|super|torneios)$|^#e-([a-z0-9]+)-([a-z]+)$/);
  rota = !m || (!ADM && m[1] === 'cadastros') ? { t: 'inicio' } : m[1] ? { t: m[1] } : { t: 'evento', id: m[2], aba: ABAS.some(a => a[0] === m[3]) ? m[3] : 'inscritos' };
  const id = rota.id || null;
  if ((ev?.id || null) !== id || (id && !soltar.length)) {
    soltar.forEach(f => f()); soltar = []; todos = []; ins = []; placares = {}; ocup = {}; prontos = new Set(); busca = ''; sel = '';
    ev = eventos.find(e => e.id === id) || null;
    if (ev && !ADM) soltar.push(db.doc('vista/' + id).onSnapshot(s => {
      const d = s.data() || { ins: [], placares: {}, quadras: {} }; if (!s.exists() && s.metadata.fromCache) return;
      todos = ins = d.ins.map(i => ({ ...i, pago: 'sim' })).sort((a, b) => a.n - b.n); placares = d.placares; ocup = d.quadras;
      pessoas = Object.fromEntries(d.ins.flatMap(i => [[i.pid, { foto: i.f1 }], [i.pid2, { foto: i.f2 }]]).filter(x => x[0])); prontos = new Set([1, 2, 3]); pinta();
    }, erroLeitura));
    if (ev && ADM) for (const [c, f] of [
      ['inscritos', d => { todos = d.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => a.n - b.n || a.id.localeCompare(b.id)); todos.forEach(i => { if (i.canc && i.valor == null) i.valor = recebido(i); }); ins = todos.filter(i => !i.canc); }],
      ['placares', d => { placares = Object.fromEntries(d.map(x => [x.id, x.data()])); }],
      ['quadras', d => { ocup = Object.fromEntries(d.map(x => [x.id, x.data()])); }]])
      soltar.push(db.collection(`eventos/${id}/${c}`).onSnapshot(s => { f(s.docs); if (!s.metadata.fromCache) prontos.add(c); espelha(); preparaEnvio(); pinta(); }, erroLeitura));
  } else if (id) { ev = eventos.find(e => e.id === id) || null; espelha(); preparaEnvio(); }
  if (!ADM && estado === 'ok') segueMeus();
  pinta();
}
const vai = x => { if (location.hash === '#' + x) abre(); else location.hash = x; };
addEventListener('hashchange', () => { fecha(); etapas = null; abre(); scrollTo(0, 0); });

// ---------- contas ----------
const nomeDe = id => todos.find(i => i.id === id)?.nome || '?';
const dupla = l => l.map(nomeDe).join(' e ');
const cats = () => TODAS.filter(k => ev.draws[k] || ins.some(i => chaveCat(i) === k));
const atual = () => { const l = cats(); return l.includes(sel) ? sel : l[0] || ''; };
const sorteadas = () => TODAS.filter(k => ev.draws[k]);
const quem = id => { const i = todos.find(y => y.id === id); return [i?.pid || id, i?.pid2].filter(Boolean); };
const gente = j => [...j.a, ...j.b].flatMap(quem);
const jogosDe = k => (tor() ? R : M).jogos(ev.draws[k], placares).map(j => ({ ...j, cat: k }));
// Todas as categorias dividem as quadras: as rodadas se alternam na fila.
const lista = () => sorteadas().flatMap(jogosDe).sort((a, b) => a.r - b.r);
const inicioEv = () => Math.max(Date.now(), dataDe(ev.data, ev.hora).getTime());
const plano = js => M.agenda(js, { quadras: ev.quadras, dur: ev.dur, agora: inicioEv(), ocupadas: ocup, quem });
// Categoria encerrada: todos os jogos feitos e, no torneio, com campeã definida.
const acabou = k => tor() ? !!R.podio(ev.draws[k], placares) : jogosDe(k).every(j => j.res);
const gruposFeitos = k => ev.draws[k].fmt === 'gm' && R.gruposProntos(ev.draws[k], placares);
const faltaChave = k => gruposFeitos(k) && !ev.draws[k].ko;
// Um placar de grupo corrigido depois pode mudar quem passou.
const chaveVelha = k => gruposFeitos(k) && !!ev.draws[k].ko && R.chaveDosGrupos(ev.draws[k], placares).join() !== ev.draws[k].ko.s.join();
const ranking = k => M.classificar(ev.draws[k].p, jogosDe(k), ev.crit);
const criterio = () => ev.crit === 'g' ? 'Vale mais: games feitos, depois saldo de games, depois vitórias.' : 'Vale mais: vitórias, depois saldo de games, depois games feitos.';
// Só ocupa vaga quem pagou; em evento sem valor, todos os inscritos valem.
const garantido = i => !ev.valor || !!i.pago;
// O valor é por pessoa. Na dupla, pg1 e pg2 dizem quem já pagou, e pago só fica marcado com os dois.
const pagou = (i, s) => !!(i.pago || (s && i['pg' + s]));
const pagantes = i => (tor() ? ['1', '2'] : ['']).filter(s => pagou(i, s));
const recebido = i => (ev.valor || 0) * pagantes(i).length;
const soma = l => l.reduce((t, i) => t + recebido(i), 0);
const LIMITE = 6 * 36e5; // cancelamento até 6 horas antes do início
const prazo = () => dataDe(ev.data, ev.hora).getTime() - LIMITE;
const dataHora = t => { const d = new Date(t); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)} às ${hora(t)}`; };
const regras = () => `${ev.valor ? 'A vaga só é garantida depois que o Pix for confirmado.\n' : ''}Cancelamento: até ${dataHora(prazo())}, 6 horas antes do início. ${ev.valor ? 'Quem cancela dentro do prazo recebe o valor de volta. ' : ''}Depois do prazo, só falando com a administração do Japa.`;
const codigoPix = (i, s, valor) => ev.pix?.chave && valor ? M.pixCopiaECola({ ...ev.pix, valor, id: i.id + s }) : '';

// Foto do cadastro, ou as iniciais de quem ainda não tem.
const iniciais = n => { const l = String(n || '').split(' ').filter(Boolean); return ((l[0]?.[0] || '') + (l.length > 1 ? l.at(-1)[0] : '')).toUpperCase(); };
const avatar = (p, nome) => `<i class="av" aria-hidden="true">${p?.foto ? `<img data-id="${h(p.foto)}" alt="">` : h(iniciais(p?.nome || nome))}</i>`;
const avatares = i => i.n1 ? `<i class="avs">${avatar(pessoas[i.pid], i.n1)}${avatar(pessoas[i.pid2], i.n2)}</i>` : avatar(pessoas[i.pid], i.nome);

// ---------- telas ----------
function pinta() {
  const semEvento = rota.t !== 'evento' || !ev;
  $('#topo').innerHTML = `${COMO ? '<div class="visao"><div class="in lin esp"><span>Você está vendo como atleta.</span><button class="btn b" data-a="visao">Voltar para organizador</button></div></div>' : ''}<div class="logo"><div class="in"><button data-a="inicio" aria-label="Início"><img src="logo.png" alt="Japa Beach e Bar" width="420" height="252"></button>
    ${estado === 'ok' ? (semEvento ? (ADM ? '<div class="lin"><button class="lk" data-a="cadastros">Cadastros</button><button class="lk" data-a="sair">Sair</button></div>' : `<div class="lin">${sino()}<button class="lk eu" data-a="perfil">${avatar(eu, eu?.nome || '')}<span>Meu perfil</span></button></div>`) : !ADM ? `<div class="lin">${sino()}<button class="lk" data-a="inicio">Todos os eventos</button></div>` : `<button class="lk" data-a="secao" data-x="${SECAO[tipo()]}">${{ S: 'Todos os grupos', T: 'Todos os torneios', R: 'Voltar ao ranking' }[tipo()]}</button>`) : ''}</div></div>` + (estado !== 'ok' ? '' : semEvento ? topoInicio() : topoEvento());
  if (estado !== 'ok') {
    vistaChave = ''; $('#v').innerHTML = `<p class="vazio">${{ carregando: 'Carregando os eventos…', demora: 'Está demorando para carregar. Confira a internet: a tela aparece sozinha quando a conexão voltar.',
      fechado: 'Esta tela é só dos organizadores do Japa Beach Tennis. Para entrar, o dono precisa convidar você como editor.', erro: 'Não consegui abrir os dados. Confira a internet, feche e abra de novo.' }[estado]}</p>`;
    return;
  }
  // A moldura só muda ao trocar de tela, para não apagar o que está sendo digitado na busca.
  const chave = JSON.stringify([rota, !!ev, !!ev && sorteadas().length > 0]);
  if (chave !== vistaChave) {
    vistaChave = chave;
    const comBusca = rota.t === 'cadastros' || (ev && sorteadas().length && rota.aba === 'jogos');
    $('#v').innerHTML = `<div class="in">${comBusca ? `<label>Buscar pessoa<input id="busca" type="search" autocomplete="off" value="${h(busca)}"></label>` : ''}<div id="c" style="display:grid;gap:22px"></div></div>`;
  }
  $('#c').innerHTML = rota.t === 'cadastros' ? telaCadastros() : rota.t === 'temporada' ? telaTemporada() : rota.t === 'inicio' ? (ADM ? telaInicio() : inicioAtleta()) : rota.t !== 'evento' ? (ADM ? telaLista() : listaAtleta()) : !ev ? '<p class="vazio">Este evento não existe mais.</p>'
    : prontos.size < 3 ? '<p class="vazio">Carregando o evento…</p>' : { inscritos: ADM ? telaInscritos : telaAtleta, quadras: telaQuadras, jogos: telaJogos, classificacao: telaRanking }[rota.aba]();
  if (!ADM) document.querySelectorAll('#topo [data-a], #v [data-a]').forEach(b => { if (!LIVRE.has(b.dataset.a)) { if (/jg|cj|areia|nm/.test(b.className)) { b.removeAttribute('data-a'); b.disabled = true; } else b.remove(); } });
  if (pendente && (!pendente.id || (ev?.id === pendente.id && prontos.size === 3))) { const p = pendente; pendente = null; mostra(p.t, p.x, p.vals); }
}
const topoInicio = () => rota.t === 'inicio' ? `<div class="faixa"><div class="in"><h1>Japa Beach</h1><p>${ADM ? 'Escolha o que você quer organizar.' : eu ? `Oi, ${h(eu.nome.split(' ')[0])}! Escolha um evento e se inscreva.` : 'Complete o seu cadastro para se inscrever.'}</p>${ADM ? '<div class="lin"><button class="btn b" data-a="visao">Ver como atleta</button><button class="btn b" data-a="envio">Avisos no celular</button></div>' : ''}</div></div>`
  : `<div class="faixa"><div class="in lin esp"><h1>${{ cadastros: 'Cadastros', temporada: `Ranking ${T.periodo(cfg().meses, passo, new Date()).nome}`, super: 'Super 8', torneios: 'Torneios' }[rota.t]}</h1><div class="lin">${rota.t === 'cadastros' ? '' : `<button class="btn" data-a="novo">${NOVO[tipoNovo()]}</button>`}<button class="btn b" data-a="inicio">Voltar ao início</button></div></div></div>`;
function topoEvento() {
  const js = lista(), f = js.filter(j => j.res).length;
  return `<div class="faixa"><div class="in"><div class="lin esp"><h1>${h(ev.nome)}</h1><div class="lin"><button class="btn b" data-a="editar">${tipo() === 'S' ? 'Editar grupo' : 'Editar evento'}</button>${ADM ? '<button class="btn b" data-a="visao">Ver como atleta</button>' : ''}</div></div>
    <p>${dataBR(ev.data)}, ${h(ev.hora)}. ${plural(ev.quadras, 'quadra', 'quadras')}, set até ${ev.games} games. ${js.length ? `${f} de ${js.length} jogos feitos.` : ''}</p></div></div>
    <nav aria-label="Partes do evento"><div class="in">${ABAS.map(([k, n]) => [k, tor() && k === 'classificacao' ? 'Tabela' : !ADM && k === 'inscritos' ? 'Inscrição' : n]).map(([k, n]) => `<button data-a="aba" data-x="${k}" aria-current="${rota.aba === k}">${n}</button>`).join('')}</div></nav>`;
}
const cartaoEv = (e, comTipo) => `<button class="ev" data-a="evento" data-x="${h(e.id)}"><b>${h(e.nome)}</b><span>${comTipo === true ? { S: 'Super 8. ', T: 'Torneio. ', R: 'Ranking. ' }[tipo(e)] : ''}${dataBR(e.data)}, ${h(e.hora)}</span>${tipo(e) === 'S' && e.abertas ? `<span>${abertas(e).map(nomeCat).join(', ')}</span>` : ''}<span>${(n => n ? plural(n, 'categoria sorteada', 'categorias sorteadas') : 'Recebendo inscrições')(Object.values(e.draws).filter(Boolean).length)}</span></button>`;
function telaInicio() {
  const hoje = hojeISO(), prox = eventos.filter(e => e.data >= hoje).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 6), quantos = t => eventos.filter(e => tipo(e) === t).length;
  return `<div class="tres">${[['super', 'Super 8', 'Inscrição individual, de 4 a 24 pessoas. O parceiro muda a cada rodada.', (n => n ? plural(n, 'grupo', 'grupos') : 'Nenhum grupo ainda')(quantos('S'))],
    ['temporada', 'Ranking', 'Etapas próprias, com pontos somados por categoria.', (n => n ? plural(n, 'etapa', 'etapas') : 'Nenhuma etapa ainda')(quantos('R'))],
    ['torneios', 'Torneio', 'Duplas inscritas juntas, com grupos e mata-mata.', (n => n ? plural(n, 'torneio', 'torneios') : 'Nenhum torneio ainda')(quantos('T'))]]
    .map(([k, n, d, s]) => `<button data-a="secao" data-x="${k}"><b>${n}</b><span>${d}</span><small>${s}</small></button>`).join('')}</div>
    ${prox.length ? `<h2>Próximos eventos</h2><div class="evs">${prox.map(e => cartaoEv(e, true)).join('')}</div>` : ''}`;
}
function telaLista() {
  const t = rota.t === 'torneios', l = eventos.filter(e => tipo(e) === tipoNovo());
  return l.length ? `<div class="evs">${l.map(e => cartaoEv(e)).join('')}</div>`
    : t ? '<div class="sorteio"><h2>Crie o primeiro torneio</h2><p>As duplas se inscrevem juntas. O aplicativo sorteia os grupos, monta o mata-mata e chama os jogos para as quadras.</p><div class="lin"><button class="btn" data-a="novo">Criar torneio</button><button class="btn b" data-a="exemploT">Ver um exemplo pronto</button></div></div>'
    : '<div class="sorteio"><h2>Crie o primeiro grupo</h2><p>Dê um nome ao grupo, escolha a categoria e abra a inscrição. Funciona com 4 a 24 pessoas inscritas uma a uma. O sorteio troca os parceiros a cada rodada e a classificação é individual.</p><div class="lin"><button class="btn" data-a="novo">Criar grupo</button><button class="btn b" data-a="exemplo">Ver um exemplo pronto</button></div></div>';
}

// ---------- telas do atleta ----------
const minhaParte = i => i.n1 ? (i.pid === EU ? '1' : '2') : '';
const valendo = e => (meus[e.id] || []).filter(i => !i.canc);
const situacao = (i, e) => !e.valor || i.pago ? 'Vaga garantida' : i.n1 && i['pg' + minhaParte(i)] ? 'Falta o Pix da outra pessoa' : 'Falta pagar o Pix';
const comecou = e => Date.now() >= dataDe(e.data, e.hora).getTime();
const emDuplaEv = e => tor(e);
const preco = e => e.valor ? `${reais(e.valor)} por pessoa` : 'Grátis';
const proximos = () => eventos.filter(e => e.data >= hojeISO()).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
const cartaoAt = e => `<button class="ev" data-a="evento" data-x="${h(e.id)}"><b>${h(e.nome)}</b><span>${{ S: 'Super 8, individual', T: 'Torneio de duplas', R: `Ranking, ${emDuplaEv(e) ? 'em duplas' : 'individual'}` }[tipo(e)]}</span><span>${dataBR(e.data)}, ${h(e.hora)}</span><span>${preco(e)}</span>${valendo(e).map(i => `<strong>${nomeCat(chaveCat(i))}: ${situacao(i, e)}</strong>`).join('')}</button>`;
// ---------- meus jogos e avisos ----------
// Eventos sorteados em que a pessoa joga: acompanha a cópia pública de cada um, mesmo com outro evento aberto na tela.
let vistas = {}, soltaVistas = {}, avisos = [];
const GAVETA = 'avisos-' + EU;
try { avisos = JSON.parse(localStorage.getItem(GAVETA)) || []; } catch { avisos = []; }
const guardaAvisos = () => { avisos = avisos.slice(-60); try { localStorage.setItem(GAVETA, JSON.stringify(avisos)); } catch { /* sem espaço no aparelho */ } };
function segueVistas() {
  if (ADM) return; const quer = new Set(eventos.filter(e => valendo(e).some(i => e.draws[chaveCat(i)])).map(e => e.id));
  for (const id of Object.keys(soltaVistas)) if (!quer.has(id)) { soltaVistas[id](); delete soltaVistas[id]; delete vistas[id]; }
  for (const id of quer) soltaVistas[id] ||= db.doc('vista/' + id).onSnapshot(s => { if (s.exists()) vistas[id] = s.data(); else delete vistas[id]; confereAvisos(); pinta(); }, erroLeitura);
}
// Faz uma conta com os dados de outro evento e devolve os da tela logo depois.
function noEv(e, v, fn) {
  const antes = [ev, todos, ins, placares, ocup];
  try { ev = e; todos = ins = v.ins; placares = v.placares; ocup = v.quadras; return fn(); } finally { [ev, todos, ins, placares, ocup] = antes; }
}
// Os jogos da pessoa no evento aberto, um bloco por categoria, com o lado dela sempre em "eu". "x" são as contas comuns a todos.
const contas = () => ({ est: plano(lista()).est, cat: sorteadas().map(k => ({ k, d: ev.draws[k], js: jogosDe(k), fim: acabou(k) ? (tor() ? R.colocacao(ev.draws[k], placares) : ranking(k)) : null })).filter(c => c.d.p.every(x => todos.some(i => i.id === x))) });
function jogosDaPessoa(uid, x) {
  const meu = todos.filter(i => i.pid === uid || i.pid2 === uid).map(i => i.id);
  return x.cat.flatMap(({ k, d, js, fim }) => {
    const id = d.p.find(y => meu.includes(y)); if (!id) return [];
    const jogos = js.filter(j => [...j.a, ...j.b].includes(id)).map(j => {
      const l = j.a.includes(id) ? 'a' : 'b', o = l === 'a' ? 'b' : 'a', par = j[l].filter(y => y !== id).map(nomeDe)[0] || '';
      return { ...j, com: par, contra: lado(j, o), certo: !!j[o].length, est: x.est[j.k], eu: j.res?.[l], eles: j.res?.[o], venceu: j.res && +j.res[l] > +j.res[o], nome: tor() ? nomeJogo(j) : `Rodada ${j.r + 1}` };
    });
    return [{ k, d, jogos, fim: fim?.find(y => y.id === id)?.pos || 0 }];
  });
}
const meusJogos = e => vistas[e.id] ? noEv(e, vistas[e.id], () => jogosDaPessoa(EU, contas())) : [];
const quadraHora = j => j.est?.on ? `Agora, na quadra ${j.est.c}` : `Por volta das ${hora(j.est.t)}, quadra ${j.est.c}`;
const adversario = j => `${j.com ? `Com ${j.com}, contra ` : 'Contra '}${j.certo ? j.contra : j.contra.replace(/^(Vencedor|Perdedor)/, x => x.toLowerCase()).replace(/^/, 'o ')}`;
const daFase = f => f === 'Disputa de 3º lugar' ? 'a disputa de 3º lugar' : /^Semifinal|^Final/.test(f) ? 'a ' + f.toLowerCase() : /avos/.test(f) && /^\d/.test(f) ? 'os ' + f : 'as ' + f.toLowerCase();
function telaMeus(e, titulo) {
  return meusJogos(e).map(b => {
    const falta = b.jogos.filter(j => !j.res).sort((x, y) => x.est.t - y.est.t), feitos = b.jogos.filter(j => j.res), prox = falta[0];
    return `<section class="meus"><h2>${titulo ? h(e.nome) : 'Meus jogos'}</h2><p class="nota">${nomeCat(b.k)}${e.data === hojeISO() ? '' : `, ${dataBR(e.data)}`}</p>
      ${b.fim ? `<p class="fim">Você terminou em ${b.fim}º lugar.</p>` : prox ? `<div class="prox ${prox.est.on ? 'on' : ''}"><span>${prox.est.on ? 'É a sua vez' : 'Seu próximo jogo'}</span><b>${quadraHora(prox)}</b><span>${h(adversario(prox))}</span><span>${prox.nome}</span></div>` : '<p class="nota">Nenhum jogo marcado para você agora. Se você passar de fase, o próximo jogo aparece aqui.</p>'}
      ${falta.length > 1 ? `<ul>${falta.slice(1).map(j => `<li><b>${quadraHora(j)}</b><span>${h(adversario(j))}</span></li>`).join('')}</ul>` : ''}
      ${feitos.length ? `<h3>Resultados</h3><ul>${feitos.map(j => `<li><b>${j.venceu ? 'Você venceu' : 'Você perdeu'} por ${+j.eu} x ${+j.eles}${j.res.wo ? ', W.O.' : ''}</b><span>${h(adversario(j))}</span></li>`).join('')}</ul>` : ''}
      ${titulo ? `<div><button class="btn b" data-a="evento" data-x="${h(e.id)}">Abrir o evento</button></div>` : ''}</section>`;
  }).join('');
}
// Compara o estado do evento com o que a pessoa já recebeu. Cada aviso tem uma chave, então nunca chega duas vezes.
const PERTO = 30 * 6e4;
function avisosDe(e, blocos) {
  const l = [], novo = (k, t, min = 240) => l.push({ k, t, min });
  for (const b of blocos) {
    const falta = b.jogos.filter(j => !j.res).sort((x, y) => x.est.t - y.est.t), p = falta[0], feitos = b.jogos.filter(j => j.res), gr = b.d.fmt !== 'mm';
    if (p && !feitos.length) novo(`s.${b.d.v}`, `Os seus jogos saíram. O primeiro é em ${dataBR(e.data)}, por volta das ${hora(p.est.t)}. ${adversario(p)}.`);
    for (const j of feitos) novo(`p.${j.k}.${+j.eu}x${+j.eles}`, `Placar: você ${j.venceu ? 'venceu' : 'perdeu'} por ${+j.eu} x ${+j.eles}. ${adversario(j)}.`);
    for (const j of b.jogos) if (j.ko && (gr || feitos.some(f => f.ko && f.r < j.r))) novo(`f.${j.k}`, j.fase === 'Disputa de 3º lugar' ? 'Você vai jogar a disputa de 3º lugar.' : `Você passou para ${daFase(j.fase)}!${j.res ? '' : ` ${adversario(j)}, por volta das ${hora(j.est.t)}.`}`);
    if (p?.est.on) novo(`q.${chamada(p)}`, `É a sua vez! Vá para a quadra ${p.est.c}. ${adversario(p)}.`, 15);
    else if (p?.certo && p.est.t - Date.now() < PERTO && Date.now() > dataDe(e.data, e.hora).getTime() - PERTO) novo(`h.${p.k}`, `Seu próximo jogo é por volta das ${hora(p.est.t)}, quadra ${p.est.c}. ${adversario(p)}.`, 30);
    if (b.fim) novo(`c.${b.d.v}`, b.fim === 1 ? `Parabéns! Você ficou em 1º lugar em ${nomeCat(b.k)}.` : `Seus jogos terminaram. Você ficou em ${b.fim}º lugar em ${nomeCat(b.k)}.`);
  }
  return l;
}
function confereAvisos() {
  if (ADM) return; const tem = new Set(avisos.map(a => a.k)), novos = [];
  for (const e of eventos) for (const { k, t } of avisosDe(e, meusJogos(e))) if (!tem.has(k)) { tem.add(k); novos.push({ k, e: e.id, n: e.nome, t, at: Date.now() }); }
  if (!novos.length) return; avisos.push(...novos); guardaAvisos();
  avisar(novos.length === 1 ? novos[0].t : `Você tem ${novos.length} avisos novos. ${novos.at(-1).t}`); navigator.vibrate?.(200);
}
const chamada = j => `${j.k}.${j.est.c}.${j.est.t}`;
const sino = () => { const n = avisos.filter(a => !a.lido).length; return `<button class="lk sino" data-a="avisos" aria-label="Avisos${n ? `, ${plural(n, 'novo', 'novos')}` : ''}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>${n ? `<b>${n > 9 ? '9+' : n}</b>` : ''}</button>`; };

// ---------- avisos com o aplicativo fechado ----------
const PU = window.Push, SITE = location.origin + location.pathname, MARCA = 'push-' + EU;
const resumo = t => { let a = 5381, b = 52711; for (const c of t) { const n = c.charCodeAt(0); a = (a * 33 ^ n) >>> 0; b = (b * 31 ^ n) >>> 0; } return a.toString(36).padStart(7, '0') + b.toString(36).padStart(7, '0'); };
let cfgPush = null, sub = null, oficina = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window ? navigator.serviceWorker.register('sw.js').catch(() => null) : null;
navigator.serviceWorker?.addEventListener('message', e => { if (typeof e.data?.h === 'string' && e.data.h.startsWith('#e-')) vai(e.data.h.slice(1)); });
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const estadoPush = () => !cfgPush?.pub ? 'sem' : !oficina ? (iphone && !instalado ? 'instalar' : 'nao') : Notification.permission === 'denied' ? 'negado' : sub ? 'ligado' : 'pronto';
async function gravaAparelho(x) {
  const id = `${EU}_${resumo(x.endpoint)}`, de = k => PU.url64(new Uint8Array(x.getKey(k)));
  await db.doc('aparelhos/' + id).set({ pid: EU, u: x.endpoint, p: de('p256dh'), a: de('auth'), at: Date.now() }); localStorage.setItem(MARCA, id); sub = x;
}
// O navegador pode trocar o endereço do aparelho sozinho: confere a cada abertura.
async function olhaPush() {
  if (!oficina || !cfgPush?.pub) return; const r = await oficina, marca = localStorage.getItem(MARCA); if (!r || !marca || Notification.permission !== 'granted') { sub = null; return pinta(); }
  try { let x = await r.pushManager.getSubscription(); if (!x) x = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: PU.de64(cfgPush.pub) }); if (marca !== `${EU}_${resumo(x.endpoint)}`) await gravaAparelho(x); sub = x; } catch (e) { console.warn(e); sub = null; }
  pinta();
}
async function ligaPush() {
  if (await Notification.requestPermission() !== 'granted') { avisar('O celular não autorizou os avisos.'); return false; }
  const r = await oficina && await navigator.serviceWorker.ready; if (!r) { avisar('Este navegador não conseguiu ativar os avisos.'); return false; }
  let x = await r.pushManager.getSubscription();
  // Uma inscrição feita com outra chave não recebe nada: refaz.
  if (x && PU.url64(new Uint8Array(x.options.applicationServerKey || [])) !== cfgPush.pub) { await x.unsubscribe(); x = null; }
  await gravaAparelho(x || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: PU.de64(cfgPush.pub) })); return true;
}
async function desligaPush() {
  const id = localStorage.getItem(MARCA), x = sub; localStorage.removeItem(MARCA); sub = null;
  try { if (id) await db.doc('aparelhos/' + id).delete(); await x?.unsubscribe(); } catch (e) { console.warn(e); }
}
const caixaPush = () => ({
  sem: '', ligado: '<div class="sorteio"><p><b>Avisos ativados neste celular.</b> Eles chegam mesmo com o aplicativo fechado.</p><div><button class="btn b" data-a="desligaPush">Desativar</button></div></div>',
  pronto: '<div class="sorteio"><h2>Receba os avisos no celular</h2><p>Horário do jogo, chamada para a quadra, placar e fase nova chegam mesmo com o aplicativo fechado.</p><div><button class="btn" data-a="ligaPush">Ativar avisos</button></div></div>',
  negado: '<div class="sorteio"><h2>Os avisos estão bloqueados</h2><p>Abra os ajustes do celular ou do navegador, procure as notificações do Japa Beach e permita. Depois abra o aplicativo de novo.</p></div>',
  instalar: '<div class="sorteio"><h2>Receba os avisos no iPhone</h2><p>Primeiro coloque o aplicativo na tela de início:</p><ol><li>Abra esta página no Safari e toque em Compartilhar, o quadrado com a seta para cima.</li><li>Toque em Adicionar à Tela de Início.</li><li>Abra o Japa Beach pelo ícone novo, entre na sua conta e toque no sino para ativar.</li></ol><p>Precisa do iOS 16.4 ou mais novo.</p></div>',
  nao: '<p class="nota">Este navegador não recebe avisos com o aplicativo fechado. No Android, use o Chrome.</p>' })[estadoPush()];
const convitePush = () => ['pronto', 'instalar'].includes(estadoPush()) && Object.values(meus).some(l => l.some(i => !i.canc)) && !localStorage.getItem('depois-' + EU) ? caixaPush().replace(/<\/div>$/, '<div><button class="btn b" data-a="depoisPush">Agora não</button></div></div>') : '';

// Lado do organizador: com o evento aberto, calcula os avisos de cada pessoa e manda os que ainda não foram.
let carteiro = null, aparelhos = [], soltaAp = null, enviados = {}, tEnvio, enviando = false, falhou = false;
function seguePush() {
  if (ADM) db.doc('painel/push').onSnapshot(s => { carteiro = s.data() || null; if (carteiro?.url && !soltaAp) soltaAp = db.collection('aparelhos').onSnapshot(l => { aparelhos = l.docs.map(d => ({ id: d.id, ...d.data() })); preparaEnvio(); }, e => { console.warn(e); soltaAp = null; }); }, e => console.warn(e));
  db.doc('config/push').onSnapshot(s => { const antes = cfgPush?.pub; cfgPush = s.data() || null; if (cfgPush?.pub !== antes) olhaPush(); }, e => console.warn(e));
}
// Espera um pouco: um placar digitado errado costuma ser corrigido em seguida.
function preparaEnvio() { if (!ADM || !carteiro?.url) return; clearTimeout(tEnvio); tEnvio = setTimeout(() => enviaAvisos().catch(e => { console.warn(e); if (!falhou) { falhou = true; avisar('Não consegui mandar os avisos para os celulares. Vou tentar de novo.'); } }), 5000); }
async function entrega(l, msg) {
  const cods = await PU.manda(carteiro.url, await Promise.all(l.map(a => { const m = msg(a); return PU.pacote(a, carteiro, SITE, { t: m.t, b: m.b, k: m.k, h: m.h }, m.min * 60); })));
  for (const [i, c] of cods.entries()) if (c === 404 || c === 410) await apaga('aparelhos/' + l[i].id);
  return cods;
}
async function enviaAvisos() {
  if (!ADM || enviando || !carteiro?.url || !soltaAp || !ev || prontos.size < 3 || !sorteadas().length || dataDe(ev.data).getTime() < Date.now() - 48 * 36e5) return;
  enviando = true;
  try {
    const e = ev, id = e.id; if (!enviados[id]) { enviados[id] = new Set(((await db.doc('enviados/' + id).get()).data()?.s || '').match(/.{14}/g) || []); if (ev !== e) return; }
    const ja = enviados[id], x = contas(), gente = [...new Set(todos.filter(i => !i.canc).flatMap(i => [i.pid, i.pid2]).filter(Boolean))], por = {}, marcas = [];
    for (const u of gente) for (const a of avisosDe(e, jogosDaPessoa(u, x))) { const m = resumo(u + a.k); if (!ja.has(m)) { marcas.push(m); (por[u] ||= []).push(a); } }
    if (!marcas.length) return;
    const l = aparelhos.filter(a => por[a.pid] && PU.DONOS.test(a.u));
    if (l.length) await entrega(l, a => { const n = por[a.pid]; return { t: e.nome, b: n.slice(-3).map(y => y.t).join('\n'), k: resumo(id + n.at(-1).k), h: `#e-${id}-jogos`, min: n.at(-1).min }; });
    marcas.forEach(m => ja.add(m)); falhou = false; await salva('enviados/' + id, { s: [...ja].join('') });
  } finally { enviando = false; }
}

function inicioAtleta() {
  const l = proximos(), meu = l.filter(e => valendo(e).length), ant = eventos.filter(e => e.data < hojeISO()).slice(0, 12);
  const opcao = (t, n, d, vazio) => { const q = l.filter(e => tipo(e) === t).length; return `<button data-a="secao" data-x="${SECAO[t]}"><b>${n}</b><span>${d}</span><small>${q ? t === 'S' ? plural(q, 'grupo', 'grupos') : plural(q, 'próximo evento', 'próximos eventos') : vazio}</small></button>`; };
  return `${eu ? '' : '<div class="sorteio"><h2>Complete o seu cadastro</h2><p>Falta pouco: nome, telefone e CPF. A foto é opcional.</p><div><button class="btn" data-a="perfil">Preencher cadastro</button></div></div>'}
    ${meu.filter(e => e.data === hojeISO()).map(e => telaMeus(e, true)).join('')}
    ${convitePush()}<div class="tres">${opcao('S', 'Super 8', 'Escolha o grupo e a categoria. A inscrição é individual e o parceiro muda a cada rodada.', 'Nenhum grupo aberto agora')}${opcao('R', 'Ranking', 'Etapas que valem pontos e a classificação de cada categoria.', 'Ver a classificação')}${opcao('T', 'Torneios', 'Inscrição em dupla, com grupos e mata-mata.', 'Nenhum torneio marcado agora')}</div>
    ${meu.filter(e => e.data !== hojeISO()).map(e => telaMeus(e, true)).join('')}
    ${meu.length ? `<h2>Minhas inscrições</h2><div class="evs">${meu.map(cartaoAt).join('')}</div>` : ''}
    <h2>${meu.length ? 'Outros eventos' : 'Próximos eventos'}</h2>${l.length > meu.length ? `<div class="evs">${l.filter(e => !meu.includes(e)).map(cartaoAt).join('')}</div>` : `<p class="vazio">${meu.length ? 'Nenhum outro evento aberto agora.' : 'Nenhum evento aberto agora. Quando o Japa abrir um, ele aparece aqui.'}</p>`}
    ${ant.length ? `<h2>Já aconteceram</h2><div class="evs">${ant.map(e => cartaoEv(e, true)).join('')}</div>` : ''}`;
}
// Um grupo do Super 8: a pessoa toca na categoria e já vai para a inscrição.
function cartaoGrupo(e) {
  const pode = livresPara(e), i = k => valendo(e).find(y => chaveCat(y) === k);
  return `<section class="grupo"><h3>${h(e.nome)}</h3><p>${dataBR(e.data)}, ${h(e.hora)}. ${preco(e)}</p>${pode.length ? '<p><b>Escolha a categoria para se inscrever:</b></p>' : ''}
    <div class="cats">${abertas(e).map(k => pode.includes(k) ? `<button data-a="entrarCat" data-x="${h(e.id)}" data-y="${k}">${nomeCat(k)}<small>Inscrição aberta</small></button>` : `<span class="cat ${i(k) ? 'minha' : ''}">${nomeCat(k)}<small>${i(k) ? situacao(i(k), e) : e.draws[k] ? 'Jogos já sorteados' : 'Inscrição encerrada'}</small></span>`).join('')}</div>
    <div><button class="btn b" data-a="evento" data-x="${h(e.id)}">Ver o grupo</button></div></section>`;
}
function listaAtleta() {
  const t = tipoNovo(), l = proximos().filter(e => tipo(e) === t), ant = eventos.filter(e => tipo(e) === t && e.data < hojeISO()).slice(0, 12);
  return `<h2>${t === 'S' ? 'Grupos' : 'Próximos'}</h2>${l.length ? `<div class="evs">${l.map(t === 'S' ? cartaoGrupo : cartaoAt).join('')}</div>` : `<p class="vazio">Nenhum ${t === 'T' ? 'torneio marcado' : 'grupo aberto'} agora. Quando o Japa abrir um, ele aparece aqui.</p>`}
    ${ant.length ? `<h2>Já aconteceram</h2><div class="evs">${ant.map(e => cartaoEv(e)).join('')}</div>` : ''}`;
}
// Categorias em que dá para se inscrever agora: abertas, sem sorteio e em que a pessoa ainda não está.
const livresPara = (e = ev) => comecou(e) ? [] : abertas(e).filter(k => !e.draws[k] && !valendo(e).some(i => chaveCat(i) === k));
function telaAtleta() {
  const minhas = valendo(ev), pode = livresPara(), k = atual(), conf = ins.filter(i => chaveCat(i) === k), fora = Date.now() > prazo();
  const cartao = i => { const s = minhaParte(i), sort = !!ev.draws[chaveCat(i)], falta = ev.valor && !i.pago && !(s && i['pg' + s]);
    return `<div class="sorteio"><h2>${nomeCat(chaveCat(i))}</h2>${i.n1 ? `<p>Dupla: ${h(i.nome)}</p>` : ''}<p><b>${situacao(i, ev)}</b></p><div class="lin">${falta ? `<button class="btn" data-a="pagarEu" data-x="${h(i.id)}">Pagar o Pix</button>` : ''}
      ${fora || sort ? `<a class="btn b" href="${h(zap(ARENA, `Oi! Aqui é ${eu?.nome || ''}. Preciso falar sobre a minha inscrição no ${ev.nome}, ${nomeCat(chaveCat(i))}.`))}" target="_blank" rel="noopener">Falar com a administração</a>` : `<button class="btn p" data-a="cancelaEu" data-x="${h(i.id)}">Cancelar inscrição</button>`}</div></div>`; };
  const dev = (meus[ev.id] || []).filter(i => i.canc);
  return `${telaMeus(ev)}${minhas.map(cartao).join('')}
    ${pode.length ? `<div class="lin"><button class="btn" data-a="inscrever">${minhas.length ? 'Entrar em outra categoria' : 'Quero me inscrever'}</button></div>` : minhas.length ? '' : `<p class="vazio">${comecou(ev) ? 'As inscrições deste evento já encerraram.' : 'As categorias deste evento já foram sorteadas.'}</p>`}
    ${dev.map(i => `<p class="nota">${nomeCat(chaveCat(i))}: inscrição cancelada. ${{ devolver: 'O Japa vai devolver o seu Pix.', devolvido: 'O valor já foi devolvido.', retido: 'Cancelada fora do prazo, sem devolução.' }[i.canc]}</p>`).join('')}
    <dl class="dados"><dt>Formato</dt><dd>${emDuplaEv(ev) ? 'Duplas inscritas juntas' : 'Individual, com parceiro diferente a cada rodada'}</dd><dt>Valor</dt><dd>${preco(ev)}</dd><dt>Categorias</dt><dd style="white-space:pre-line">${h(listaCats(ev))}</dd></dl><p class="nota">${h(regras())}</p>
    ${escolheCat()}${conf.length ? `<div><h2 style="padding-bottom:12px">${tor() ? plural(conf.length, 'dupla confirmada', 'duplas confirmadas') : plural(conf.length, 'confirmado', 'confirmados')}</h2><ul class="ins">${conf.map((i, x) => `<li><span class="n">${x + 1}</span><span class="nm">${avatares(i)}<span>${h(i.nome)}</span></span></li>`).join('')}</ul></div>` : '<p class="nota">Ninguém confirmado ainda.</p>'}`;
}

function telaCadastros() {
  const q = M.semAcento(busca).toLowerCase(), l = Object.values(pessoas).filter(p => M.semAcento(p.nome).toLowerCase().includes(q)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return (l.length ? `<ul class="ins">${l.slice(0, 200).map((p, i) => `<li><span class="n">${i + 1}</span><button class="nm" data-a="pessoa" data-x="${h(p.id)}">${avatar(p)}<span>${h(p.nome)}<small>${h(fone(p.tel))}</small></span></button></li>`).join('')}</ul>${l.length > 200 ? '<p class="nota">Mostrando 200. Use a busca para achar os outros.</p>' : ''}`
    : `<p class="vazio">${busca ? 'Ninguém com esse nome.' : 'Quem se inscrever em um evento aparece aqui e pode ser incluído nos próximos com um toque.'}</p>`)
    + '<p class="nota">CPF, telefone e e-mail aparecem só para os organizadores. A foto e o nome aparecem também para os atletas. Se alguém pedir, exclua o cadastro da pessoa por aqui.</p>';
}

// Botões para escolher a categoria; "so" limita às já sorteadas.
function escolheCat(so) {
  const l = so ? sorteadas() : cats(); if (!l.length || (l.length === 1 && l[0] === 'X')) return '';
  return `<div class="cats" role="group" aria-label="Categoria">${l.map(k => `<button data-a="cat" data-x="${k}" aria-pressed="${k === atualDe(so)}">${nomeCat(k)}<small>${so ? tor() ? uni(ev.draws[k].p.length) : etapa() ? uni(ev.draws[k].p.length) : `Super ${ev.draws[k].p.length}` : tor() ? uni(ins.filter(i => chaveCat(i) === k).length) : plural(ins.filter(i => chaveCat(i) === k).length, 'inscrito', 'inscritos')}</small></button>`).join('')}</div>`;
}
const atualDe = so => { const k = atual(); return !so || ev.draws[k] ? k : sorteadas()[0]; };
// ---------- ranking da temporada ----------
const cfg = () => ({ ...T.PADRAO, ...cfgRank });
const MODELOS = { col: ['Por colocação', 'Cada etapa dá pontos pela posição final, como em um circuito. Fácil de entender e de divulgar.'],
  vit: ['Por vitórias', 'Cada vitória vale 3 pontos e participar vale 1. Premia quem joga sempre.'],
  apr: ['Por aproveitamento', 'Vale a porcentagem de vitórias. Quem joga menos não fica para trás, mas precisa de um mínimo de etapas.'] };
// Resultado final de uma categoria, ou null enquanto faltar jogo. Na etapa em dupla, cada pessoa leva os pontos da dupla.
function linhasDe(e, k, gente, pl) {
  const draw = e.draws[k]; let l;
  if (tor(e)) l = R.colocacao(draw, pl); else { const js = M.jogos(draw, pl); l = js.length && js.every(j => j.res) ? M.classificar(draw.p, js, e.crit) : null; }
  if (!l) return null;
  l = l.flatMap(x => { const i = gente[x.id] || {}; return [[i.pid, i.n1 || i.nome], [i.pid2, i.n2]].filter(y => y[0]).map(([pid, nome]) => ({ pid, nome: pessoas[pid]?.nome || nome, foto: pessoas[pid]?.foto || '', pos: x.pos, v: x.v, j: x.j, sg: x.sg, gp: x.gp })); });
  return l.length ? l : null;
}
// Lê os resumos das etapas terminadas uma vez por visita.
async function buscaEtapas() {
  const v = ++versaoEt, { ini, fim } = T.periodo(cfg().meses, passo, new Date()), out = [];
  etapas = { ini, fim, l: null };
  const s = await db.collection('resumos').get(); if (v !== versaoEt) return;
  for (const d of s.docs) { const e = d.data(); if (e.data >= ini && e.data <= fim) for (const c of e.cats) out.push({ id: d.id, k: c.k, nome: e.nome, data: e.data, linhas: c.linhas.map(l => ({ ...l, nome: pessoas[l.pid]?.nome || l.nome })) }); }
  if (v === versaoEt && etapas) { etapas.l = out.sort((x, y) => x.data.localeCompare(y.data)); pinta(); }
}
function dadosRank() {
  const l = etapas?.l || [], demo = !l.length, ks = demo ? ['F-C'] : TODAS.filter(k => l.some(e => e.k === k)), k = ks.includes(selRank) ? selRank : ks[0];
  const et = demo ? T.demonstracao(M, new Date().getFullYear()) : l.filter(e => e.k === k);
  return { demo, ks, k, et, lista: T.temporada(et, cfg()) };
}
const valorRank = p => cfg().modelo === 'apr' ? `${String(p.pts).replace('.', ',')}%` : `${p.pts}`;
const regraRank = c => (c.modelo === 'col' ? `Pontos por colocação: ${c.tabela.map((n, i) => `${i + 1}º ${n}`).join(', ')}${c.tabela.length < M.MAX ? ', e o último valor para os demais' : ''}.` : c.modelo === 'vit' ? 'Vitória vale 3 pontos e participação vale 1.' : `Porcentagem de vitórias. Entra quem jogou pelo menos ${plural(c.minimo, 'etapa', 'etapas')}.`)
  + (c.modelo !== 'apr' && c.melhores ? ` Contam os ${c.melhores} melhores resultados de cada pessoa.` : '') + (c.modelo === 'apr' ? ' Empate: saldo de games por jogo.' : ' Empate: mais títulos, melhor colocação e saldo de games.');
function telaTemporada() {
  const c = cfg(), p = T.periodo(c.meses, passo, new Date());
  if (!etapas || etapas.ini !== p.ini || etapas.fim !== p.fim) buscaEtapas().catch(e => { console.error(e); erroLeitura(); });
  const opcoesM = `<div class="mods" role="group" aria-label="Forma de pontuar">${Object.entries(MODELOS).map(([k, [n, d]]) => `<button data-a="modelo" data-x="${k}" aria-pressed="${k === c.modelo}"><b>${n}</b>${d}</button>`).join('')}</div>`;
  const barra = `<div class="lin"><button class="btn b" data-a="passo" data-x="-1">Período anterior</button>${passo < 1 ? '<button class="btn b" data-a="passo" data-x="1">Próximo período</button>' : ''}<button class="btn b" data-a="ajusteRank">Ajustar regras</button></div>`;
  if (!etapas.l) return `${barra}${telaEtapas(p)}<p class="vazio">Somando os resultados…</p>`;
  const { demo, ks, k, et, lista: l } = dadosRank();
  if (demo && !ADM) return `${barra}${telaEtapas(p)}<p class="vazio">Nenhuma etapa terminou neste período.</p><p class="nota">${regraRank(c)}</p>`;
  return `${barra}${telaEtapas(p)}
    ${demo ? '<p class="sorteio"><b>Demonstração com pessoas inventadas.</b> Nenhuma etapa terminou neste período. Assim que uma terminar, os resultados de verdade aparecem aqui.</p>' : ks.length > 1 || ks[0] !== 'X' ? `<div class="cats" role="group" aria-label="Categoria">${ks.map(x => `<button data-a="catRank" data-x="${x}" aria-pressed="${x === k}">${nomeCat(x)}</button>`).join('')}</div>` : ''}
    <div class="lin esp"><h2>${demo ? 'Exemplo' : k === 'X' ? 'Geral' : nomeCat(k)}</h2><p>${plural(et.length, 'etapa terminada', 'etapas terminadas')}</p></div>
    <table class="tp"><thead><tr><th>#</th><th>Jogador</th><th>${c.modelo === 'apr' ? 'Aprov.' : 'Pontos'}</th><th>Etapas</th><th>Títulos</th></tr></thead><tbody>${l.map(x => `<tr ${x.fora ? 'class="fora"' : ''}><td><span class="m ${!x.fora && x.pos < 4 ? 'm' + x.pos : ''}">${x.fora ? '-' : x.pos}</span></td><td><button data-a="pessoaRank" data-x="${h(x.pid)}">${avatar({ nome: x.nome, foto: pessoas[x.pid]?.foto || etapas.l?.flatMap(e => e.linhas).findLast(l => l.pid === x.pid)?.foto }, x.nome)}<span>${h(x.nome)}${x.fora ? `<small>Faltam ${plural(c.minimo - x.etapas.length, 'etapa', 'etapas')} para entrar</small>` : ''}</span></button></td><td>${valorRank(x)}</td><td>${x.etapas.length}</td><td>${x.titulos}</td></tr>`).join('')}</tbody></table>
    <p class="nota">${regraRank(c)}</p>${demo ? '' : '<div><button class="btn" data-a="textoRank">Enviar pelo WhatsApp</button></div>'}
    ${ADM ? `<div><h2 style="padding-bottom:12px">Forma de pontuar</h2>${opcoesM}</div>` : ''}`;
}
function telaEtapas(p) {
  const l = eventos.filter(e => etapa(e) && e.data >= p.ini && e.data <= p.fim);
  return `<h2>Etapas</h2>${l.length ? `<div class="evs">${l.map(e => cartaoEv(e)).join('')}</div>` : `<div class="sorteio"><p>${p.nome.length > 4 ? 'Este período' : p.nome} ainda não tem etapas. ${ADM ? 'Crie uma: quando todos os jogos de uma categoria terminarem, os pontos entram sozinhos. Super 8 e Torneio não contam aqui.' : ''}</p></div>`}`;
}

function telaInscritos() {
  const k = atual(), meus = ins.filter(i => chaveCat(i) === k), ok = meus.filter(garantido), falta = meus.filter(i => !garantido(i)), rod = ev.rods?.[k] || 0, draw = ev.draws[k], n = ok.length, f = tor() ? null : M.formato(n, rod), sorteado = !!draw, varias = cats().length > 1;
  const painel = tor() ? painelT(k, ok, falta, meus) : sorteado ? `<div class="sorteio"><h2>${tit(k)}${etapa() ? 'jogos sorteados' : `Super ${draw.p.length} sorteado`}</h2><p>Para trocar alguém que faltou, toque no nome e escolha Substituir.</p><div class="lin"><button class="btn" data-a="aba" data-x="quadras">Ir para as quadras</button><button class="btn b" data-a="ressortear">Desfazer sorteio</button></div></div>`
    : f ? `<div class="sorteio"><h2>${tit(k)}${nomeInd(n)}</h2><p>${plural(f.rodadas, 'rodada', 'rodadas')} e ${plural(f.jogos, 'jogo', 'jogos')}. Cada pessoa joga ${f.porPessoa} vezes, sempre com um parceiro diferente. ${falta.length ? `${plural(falta.length, 'pessoa sem Pix confirmado fica', 'pessoas sem Pix confirmado ficam')} de fora. ` : ''}${f.folga ? `Em cada rodada, ${f.folga === 1 ? 'uma pessoa descansa' : f.folga + ' pessoas descansam'}. ` : ''}Com ${plural(ev.quadras, 'quadra', 'quadras')}, dura cerca de ${estimativa([[n, rod]])}${varias ? ' se jogar sozinha' : ''}.</p>
      ${f.curto && f.cheio > 3 ? `<label>Rodadas<select id="rod" data-c="rod">${Array.from({ length: f.cheio - 2 }, (_, i) => f.cheio - i).map(r => `<option value="${r}" ${r === f.rodadas ? 'selected' : ''}>${r}${r === f.cheio ? ' (todos jogam com todos)' : ''}</option>`).join('')}</select></label>` : ''}
      <div><button class="btn" data-a="sortear">${etapa() ? 'Sortear jogos' : `Sortear Super ${n}`}</button></div></div>`
    : n > M.MAX ? `<div class="sorteio"><h2>${tit(k)}${n} confirmados</h2><p>O limite é ${M.MAX} por categoria. Crie um segundo evento e divida as pessoas entre os dois.</p></div>` : meus.length ? `<div class="sorteio"><h2>${tit(k)}${n ? plural(n, 'confirmado', 'confirmados') : 'ninguém confirmado'}</h2><p>São precisos pelo menos 4 confirmados para sortear. Se não fechar, toque em cada pessoa e troque a categoria dela.</p></div>` : '';
  return `<div class="lin"><button class="btn" data-a="add">${tor() ? 'Adicionar dupla' : 'Adicionar pessoa'}</button><button class="btn b" data-a="convite">Enviar convite</button></div>
    ${escolheCat()}${painel}${tempoTotal()}
    ${grupo(tor() ? plural(n, 'dupla confirmada', 'duplas confirmadas') : plural(n, 'confirmado', 'confirmados'), ev.valor ? `${reais(soma(ok))} recebidos` : '', ok)}
    ${grupo('Aguardando Pix', `${uni(falta.length)}, sem vaga até ${tor() ? 'os dois pagamentos caírem' : 'o pagamento cair'}${soma(falta) ? `. ${reais(soma(falta))} já recebidos` : ''}`, falta)}
    ${devolucoes()}
    ${ins.length ? `<p class="nota">Cancelamento até ${dataHora(prazo())}, 6 horas antes do início.${Date.now() > prazo() ? ' O prazo já terminou.' : ''}</p>` : `<p class="vazio">${tor() ? `Nenhuma dupla inscrita ainda. Com ${R.LIM[cfgJ().fmt][0]} duplas confirmadas já dá para sortear.` : 'Ninguém inscrito ainda. Com 4 pessoas confirmadas já dá para sortear.'}</p>`}`;
}
// Resumo do torneio de uma categoria, antes e depois do sorteio.
function painelT(k, ok, falta, meus) {
  const d = ev.draws[k], c = cfgJ(), n = ok.length, f = R.formato(n, c), [min, max] = R.LIM[c.fmt];
  if (d) return `<div class="sorteio"><h2>${tit(k)}${uni(d.p.length)} no sorteio</h2><p>Se alguém faltar, toque na dupla e escolha Substituir.</p><div class="lin"><button class="btn" data-a="aba" data-x="quadras">Ir para as quadras</button><button class="btn b" data-a="ressortear">Desfazer sorteio</button></div></div>`;
  if (!meus.length) return '';
  if (!f) return `<div class="sorteio"><h2>${tit(k)}${n ? plural(n, 'dupla confirmada', 'duplas confirmadas') : 'nenhuma dupla confirmada'}</h2><p>${n > max ? `Neste formato o limite é ${max} duplas por categoria. ${c.fmt === 'tt' ? 'Troque para grupos e mata-mata em Editar evento.' : 'Crie um segundo torneio e divida as duplas.'}` : `São precisas pelo menos ${min} duplas confirmadas para sortear.`}</p></div>`;
  const g = f.grupos, tam = [...new Set(g)], como = c.fmt === 'mm' ? 'Mata-mata direto: quem perde está fora.' : c.fmt === 'tt' ? 'Cada dupla joga contra todas as outras.'
    : `${plural(g.length, 'grupo', 'grupos')} de ${tam.join(' ou ')} duplas. ${g.length === 1 ? 'As duas melhores fazem a final' : f.adv === 1 ? 'A primeira de cada grupo vai para o mata-mata' : 'As duas primeiras de cada grupo vão para o mata-mata'}${f.ter ? ', com disputa de 3º lugar' : ''}.`;
  return `<div class="sorteio"><h2>${tit(k)}${uni(n)}</h2><p>${como} ${falta.length ? `${plural(falta.length, 'dupla sem Pix confirmado fica', 'duplas sem Pix confirmado ficam')} de fora. ` : ''}São ${plural(f.jogos, 'jogo', 'jogos')} e, com ${plural(ev.quadras, 'quadra', 'quadras')}, cerca de ${estimativa([[n]])}${cats().length > 1 ? ' se jogar sozinha' : ''}.</p><div><button class="btn" data-a="sortear">${c.fmt === 'gm' ? 'Sortear grupos' : c.fmt === 'mm' ? 'Sortear mata-mata' : 'Sortear jogos'}</button></div></div>`;
}
function devolucoes() {
  const l = todos.filter(i => i.canc).sort((a, b) => (a.canc === 'devolver' ? 0 : 1) - (b.canc === 'devolver' ? 0 : 1)), d = l.filter(i => i.canc === 'devolver');
  return l.length ? `<div><div class="lin esp" style="padding-bottom:12px"><h2>Cancelados</h2><p>${d.length ? `${reais(d.reduce((t, i) => t + i.valor, 0))} a devolver` : 'Nada a devolver'}</p></div><ul class="ins">${l.map((i, x) => `<li><span class="n">${x + 1}</span><button class="nm" data-a="devolucao" data-x="${h(i.id)}">${h(i.nome)}<small>${{ devolver: `${tit(chaveCat(i))}${reais(i.valor)} a receber de volta`, devolvido: `${reais(i.valor)} devolvidos`, retido: 'Fora do prazo, sem devolução' }[i.canc]}</small></button>${i.canc === 'devolver' ? `<button class="pg" data-a="devolucao" data-x="${h(i.id)}">Devolver</button>` : ''}</li>`).join('')}</ul></div>` : '';
}
const tit = k => k === 'X' ? '' : `${nomeCat(k)}: `;
const grupo = (tit, sub, l) => l.length ? `<div><div class="lin esp" style="padding-bottom:12px"><h2>${tit}</h2><p>${sub}</p></div><ul class="ins">${l.map((i, x) => `<li><span class="n">${x + 1}</span><button class="nm" data-a="inscrito" data-x="${h(i.id)}">${avatares(i)}<span>${h(i.nome)}<small>${h(fone(pessoas[i.pid]?.tel) || 'Sem telefone')}${ev.draws[chaveCat(i)] && !ev.draws[chaveCat(i)].p.includes(i.id) ? ', fora do sorteio' : ''}</small></span></button>${ev.valor || i.pago ? `<button class="pg ${i.pago ? 'ok' : ''}" data-a="cobrar" data-x="${h(i.id)}">${i.pago ? 'Pago' : pagantes(i).length ? 'Falta 1 Pix' : 'Cobrar'}</button>` : ''}</li>`).join('')}</ul></div>` : '';
// Tempo previsto para uma ou mais categorias: [[pessoas, rodadas], ...].
function estimativa(l) {
  const js = tor() ? l.flatMap(([n], c) => R.previstos(n, cfgT(), 'e' + c)).sort((a, b) => a.r - b.r) : l.flatMap(([n, rod], c) => M.jogos({ v: 'e' + c, p: Array.from({ length: n }, (_, i) => `${c}p${i}`), rod }, {})).sort((a, b) => a.r - b.r);
  return duracao(M.agenda(js, { quadras: ev.quadras, dur: ev.dur, agora: 0, ocupadas: {} }).fim);
}
function tempoTotal() {
  const l = cats().map(k => ev.draws[k] ? [ev.draws[k].p.length, ev.draws[k].rod] : [ins.filter(i => chaveCat(i) === k && garantido(i)).length, ev.rods?.[k] || 0]).filter(([n]) => tor() ? R.formato(n, cfgT()) : M.formato(n));
  return l.length > 1 ? `<p class="nota">As ${l.length} categorias juntas, em ${plural(ev.quadras, 'quadra', 'quadras')}, duram cerca de ${estimativa(l)}.</p>` : '';
}
const semSorteio = () => `<p class="vazio">Os jogos aparecem aqui depois do sorteio.</p><div class="lin" style="justify-content:center"><button class="btn" data-a="aba" data-x="inscritos">Ir para inscritos</button></div>`;

function telaQuadras() {
  if (!sorteadas().length) return semSorteio();
  const js = lista(), { est, ordem } = plano(js), on = {};
  js.forEach(j => { if (est[j.k]?.on) on[est[j.k].c] = j; });
  if (sorteadas().every(acabou)) return sorteadas().map(podio).join('') + '<div class="lin"><button class="btn" data-a="aba" data-x="classificacao">' + (tor() ? 'Ver a tabela' : 'Ver a classificação') + '</button></div>';
  const prontosJ = livres(js, est);
  return `${avisoChave()}<div class="qs">${Array.from({ length: ev.quadras }, (_, i) => i + 1).map(c => {
    const j = on[c];
    return `<div class="q"><h3>Quadra ${c}<span>${j ? `${tit(j.cat)}desde ${hora(est[j.k].t)}` : 'livre'}</span></h3>${j
      ? `<button class="areia" data-a="jogo" data-x="${h(j.k)}" aria-label="Marcar placar da quadra ${c}"><span>${j.a.map(nomeDe).map(h).join('<br>')}</span><span>${j.b.map(nomeDe).map(h).join('<br>')}</span></button>`
      : `<div class="areia livre" style="cursor:default"><span>${prontosJ[0] ? 'Quadra livre' : 'Esperando jogadores'}</span>${prontosJ[0] ? `<button class="btn" data-a="chamar" data-x="${c}">Chamar próximo</button>` : '<span></span>'}</div>`}</div>`;
  }).join('')}</div>
  <p class="nota">Toque na quadra para marcar o placar.</p>
  ${ordem.length ? `<div><h2 style="padding-bottom:10px">Próximos jogos</h2>${ordem.slice(0, 8).map(j => linhaJogo(j, est, true)).join('')}</div>` : ''}`;
}
// Jogos na ordem da fila em que ninguém está em quadra agora.
function livres(js, est) {
  const em = new Set(js.filter(j => est[j.k]?.on).flatMap(gente));
  return plano(js).ordem.filter(j => j.a.length && j.b.length && !gente(j).some(p => em.has(p)));
}
const lado = (j, x) => j[x].length ? dupla(j[x]) : j['l' + x];
const nomeJogo = j => tor() ? `${j.fase}, jogo ${j.n}` : `Jogo ${j.n}`;
// Mata-mata por montar, ou montado antes de uma correção nos grupos.
const avisoChave = () => tor() ? sorteadas().map(k => faltaChave(k) ? `<div class="sorteio"><h2>${tit(k)}grupos terminados</h2><p>Confira a classificação na Tabela e monte o mata-mata com quem passou.</p><div><button class="btn" data-a="montar" data-x="${k}">Montar mata-mata</button></div></div>`
  : chaveVelha(k) ? `<div class="sorteio"><h2>${tit(k)}o placar de um grupo mudou</h2><p>Com a correção, o mata-mata seria diferente do que está montado.</p><div><button class="btn" data-a="montar" data-x="${k}">Refazer mata-mata</button></div></div>` : '').join('') : '';
function linhaJogo(j, est, comCat) {
  const e = est[j.k], r = j.res;
  return `<button class="jg" data-a="jogo" data-x="${h(j.k)}"><span class="d ${r && r.a > r.b ? 'g' : ''}">${h(lado(j, 'a'))}</span><span class="${r ? 'pl' : 'x'}">${r ? `${+r.a} x ${+r.b}` : 'x'}</span><span class="${r && r.b > r.a ? 'g' : ''}">${h(lado(j, 'b'))}</span>
    <small class="${e?.on ? 'on' : ''}">${comCat ? tit(j.cat) : ''}${r ? (r.wo ? `${tor() ? j.fase + ', ' : ''}W.O.` : nomeJogo(j)) : e?.on ? `Jogando na quadra ${e.c}` : `${nomeJogo(j)}, por volta das ${hora(e.t)}, quadra ${e.c}`}</small></button>`;
}
function telaJogos() {
  if (!sorteadas().length) return semSorteio();
  const k = atualDe(true), { est } = plano(lista()), js = jogosDe(k), q = M.semAcento(busca).toLowerCase(), rs = [];
  js.forEach(j => (rs[j.r] ||= []).push(j));
  const nomes = j => [...j.a, ...j.b].map(nomeDe);
  const tem = j => !q || nomes(j).some(n => M.semAcento(n).toLowerCase().includes(q));
  const fases = tor() ? [...js.reduce((m, j) => m.set(j.fase, [...(m.get(j.fase) || []), j]), new Map())] : [];
  const html = tor() ? fases.map(([n, l]) => { const x = l.filter(tem); return x.length ? `<section><h3>${n}</h3>${x.map(j => linhaJogo(j, est)).join('')}</section>` : ''; }).join('') : rs.map((l, r) => {
    const x = l.filter(tem); if (!x.length) return '';
    const folga = ev.draws[k].p.filter(p => !l.some(j => j.a.includes(p) || j.b.includes(p)));
    return `<section><h3>Rodada ${r + 1}${folga.length ? `<span>Descansa: ${h(folga.map(nomeDe).join(', '))}</span>` : ''}</h3>${x.map(j => linhaJogo(j, est)).join('')}</section>`;
  }).join('');
  return `${ADM ? '' : telaMeus(ev)}${escolheCat(true)}${avisoChave()}<div class="lin"><button class="btn b" data-a="texto" data-x="jogos">Enviar tabela de jogos</button></div>${html ? `<div class="rds">${html}</div>` : '<p class="vazio">Nenhum jogo com essa pessoa.</p>'}`;
}
function podio(k) {
  if (tor()) { const p = R.podio(ev.draws[k], placares); return `<div class="camp"><p>${tit(k)}dupla campeã</p><b>${h(nomeDe(p.c))}</b><p>2º lugar: ${h(nomeDe(p.v))}${p.t ? `<br>3º lugar: ${h(nomeDe(p.t))}` : ''}</p></div>`; }
  const l = ranking(k).filter(e => e.pos === 1);
  return `<div class="camp"><p>${l.length > 1 ? `${tit(k)}empate exato no primeiro lugar` : `${tit(k)}${etapa() ? 'venceu a etapa' : `venceu o Super ${ev.draws[k].p.length}`}`}</p><b>${h(l.map(e => nomeDe(e.id)).join(', '))}</b>${l.length > 1 ? '<p>Decidam com um tie-break entre os empatados.</p>' : ''}</div>`;
}
function telaRanking() {
  if (!sorteadas().length) return semSorteio();
  const k = atualDe(true); if (tor()) return telaTabela(k);
  const js = jogosDe(k), algum = js.some(j => j.res);
  return `${escolheCat(true)}${js.every(j => j.res) ? podio(k) : ''}<div class="lin"><button class="btn b" data-a="texto" data-x="ranking">Enviar classificação</button></div>
  <table><thead><tr><th>#</th><th>Jogador</th><th>Vit.</th><th>Saldo</th><th>Games</th><th>Jogos</th></tr></thead><tbody>${ranking(k).map(e => `<tr><td><span class="m ${algum && e.pos < 4 ? 'm' + e.pos : ''}">${algum ? e.pos : '-'}</span></td><td>${h(nomeDe(e.id))}</td><td>${e.v}</td><td>${e.sg > 0 ? '+' : ''}${e.sg}</td><td>${e.gp}</td><td>${e.j}</td></tr>`).join('')}</tbody></table>
  <p class="nota">${criterio()} Empate exato divide a posição.</p>`;
}

function telaTabela(k) {
  const d = ev.draws[k], { colunas, terceiro } = R.chave(d, placares), gs = R.grupos(d, placares);
  const vaga = (j, x) => `<span class="${j.res && (x === 'a') === (j.res.a > j.res.b) ? 'g' : ''} ${j[x].length ? '' : 'esp2'}"><i>${h(lado(j, x))}</i>${j.res ? `<b>${+j.res[x]}</b>` : ''}</span>`;
  const caixa = j => j.bye ? `<div class="cj"><span><i>${h(dupla(j.a))}</i></span><small>Passa direto</small></div>` : `<button class="cj" data-a="jogo" data-x="${h(j.k)}">${vaga(j, 'a')}${vaga(j, 'b')}<small>Jogo ${j.n}${j.res?.wo ? ', W.O.' : ''}</small></button>`;
  return `${escolheCat(true)}${acabou(k) ? podio(k) : ''}${avisoChave()}<div class="lin"><button class="btn b" data-a="texto" data-x="ranking">Enviar tabela</button></div>
  ${colunas.length ? `<div><h2 style="padding-bottom:12px">Mata-mata</h2><div class="chave" tabindex="0" role="region" aria-label="Chave do mata-mata">${colunas.map(c => `<div class="col"><h3>${c[0].fase}</h3><div>${c.map(caixa).join('')}</div></div>`).join('')}</div>${terceiro ? `<div class="ter"><h3>${terceiro.fase}</h3>${caixa(terceiro)}</div>` : ''}</div>` : ''}
  ${gs.length ? `<div class="gs">${gs.map(g => `<section><h3>${g.nome}</h3><table><thead><tr><th>#</th><th>Dupla</th><th>Vit.</th><th>Saldo</th><th>Games</th><th>Jogos</th></tr></thead><tbody>${g.l.map(e => `<tr><td><span class="m ${e.j && e.pos <= (d.adv || 1) ? 'm1' : ''}">${e.j ? e.pos : '-'}</span></td><td>${h(nomeDe(e.id))}</td><td>${e.v}</td><td>${e.sg > 0 ? '+' : ''}${e.sg}</td><td>${e.gp}</td><td>${e.j}</td></tr>`).join('')}</tbody></table></section>`).join('')}</div>
  <p class="nota">${d.fmt === 'gm' ? `${d.adv === 1 ? 'Passa a primeira' : 'Passam as duas primeiras'} de cada grupo. ` : ''}${regraGrupo}</p>` : ''}`;
}
const regraGrupo = 'Vale mais: vitórias. Empate de duas duplas vai pelo confronto direto; de três ou mais, pelo saldo de games e depois games feitos. Se continuar igual, vale a ordem do sorteio.';

// ---------- janelas ----------
const cab = t => `<div class="cab"><h2 id="dt">${t}</h2><button type="button" data-a="fechar" aria-label="Fechar">×</button></div>`;
const err = '<p class="erro" id="erro" role="alert"></p>';
const campo = (id, rot, val, extra = '', aj = '') => `<label>${rot}<input id="${id}" value="${h(val ?? '')}" ${extra}>${aj ? `<small>${aj}</small>` : ''}</label>`;
const opcoes = (l, v) => l.map(([k, n]) => `<option value="${h(k)}" ${String(k) === String(v) ? 'selected' : ''}>${h(n)}</option>`).join('');
const camposCat = k => { const l = TODAS.filter(x => x !== 'X' && (x === k || abertas(ev).includes(x))); return `<label>Categoria<select id="cat">${opcoes([['', 'Escolha'], ...l.map(x => [x, nomeCat(x)])], l.includes(k) ? k : l.length === 1 ? l[0] : '')}</select></label>`; };
const campoFoto = (p, s) => assets ? `<div class="ft"><span id="ft${s}">${avatar(p, '')}</span><div class="lin"><label class="btn b">${p.foto ? 'Trocar foto' : 'Colocar foto'}<input type="file" accept="image/*" data-foto="${s}"></label><button type="button" class="btn b" data-a="tiraFoto" data-x="${s}" ${p.foto ? '' : 'hidden'}>Tirar foto</button></div></div>` : '';
const camposPessoa = (p, s = '') => campoFoto(p, s) + campo('nome' + s, 'Nome completo', p.nome, 'autocomplete="off" maxlength="80"') + `<div class="g2">${campo('tel' + s, 'Telefone com DDD', fone(p.tel), 'inputmode="tel" autocomplete="off"')}${campo('cpf' + s, 'CPF', cpfF(p.cpf), 'inputmode="numeric" autocomplete="off"')}</div>` + campo('email' + s, 'E-mail', p.email, 'inputmode="email" autocomplete="off"');

// Uma pessoa da dupla: escolhida entre os cadastros ou digitada agora.
const blocoPessoa = (s, titulo, l, pid) => `<fieldset class="bl"><legend>${titulo}</legend>${l.length ? `<label>Já tem cadastro?<select id="pid${s}" data-novos="novos${s}">${opcoes([['', 'Não, vou cadastrar agora'], ...l.map(p => [p.id, p.nome])], pid || '')}</select></label>` : ''}<div id="novos${s}" class="bl">${camposPessoa({}, s)}</div></fieldset>`;

const JANELAS = {
  evento(x) {
    const ab = x ? abertas(ev) : [], tp = x ? tipo() : tipoNovo(), t = tp === 'T', rk = tp === 'R', gm = t || rk;
    const e = x ? ev : { nome: '', data: hojeISO(), hora: '09:00', quadras: 2, dur: t ? 30 : 20, games: 6, crit: 'v', valor: 0, pix: eventos.find(y => y.pix?.chave)?.pix };
    const px = e.pix || {}, sup = tp === 'S';
    const cats = `${[['F', 'Categorias femininas'], ['M', 'Categorias masculinas']].map(([g, n]) => `<fieldset><legend>${n}${sup ? '' : ' abertas'}</legend><div class="num">${CATS.map(([c, r]) => `<label><input type="checkbox" id="ab-${g}-${c}" ${ab.includes(`${g}-${c}`) ? 'checked' : ''}><span>${r}</span></label>`).join('')}</div></fieldset>`).join('')}<p class="nota">${sup ? 'Marque uma ou mais. O atleta escolhe entre as marcadas, e cada categoria tem o seu sorteio.' : 'Só as marcadas aparecem para o atleta.'}</p>`;
    return `<form data-f="evento">${cab(x ? (sup ? 'Editar grupo' : 'Editar evento') : { S: 'Novo grupo do Super 8', T: 'Novo torneio', R: 'Nova etapa do ranking' }[tp])}${campo('nome', sup ? 'Nome do grupo' : 'Nome do evento', e.nome, `maxlength="60" placeholder="${{ S: 'Grupo de quinta à noite', T: 'Torneio de verão', R: '1ª etapa' }[tp]}"`)}
    ${sup ? cats : ''}
    <div class="g2">${campo('data', 'Data', e.data, 'type="date"')}${campo('hora', 'Início', e.hora, 'type="time"')}</div>
    <div class="g2"><label>Quadras<select id="quadras">${opcoes([1, 2, 3, 4, 5, 6, 7].map(n => [n, n]), e.quadras)}</select></label>${campo('dur', 'Minutos por jogo', e.dur, 'inputmode="numeric"')}</div>
    <div class="g2"><label>Cada jogo<select id="games">${opcoes([4, 5, 6, 8].map(n => [n, `Até ${n} games`]), e.games)}</select></label>${gm ? `<label>Formato<select id="fmt">${opcoes(rk ? [['ind', 'Individual'], ...FORMATOS.map(([k, n]) => [k, `Duplas: ${n.toLowerCase()}`])] : FORMATOS, rk ? e.fmt || 'ind' : cfgT(e).fmt)}</select></label>` : ''}${t ? '' : `<label id="soInd">Classificação por<select id="crit">${opcoes([['v', 'Vitórias'], ['g', 'Games feitos']], e.crit)}</select></label>`}</div>
    ${rk ? '<p class="nota" id="notaFmt"></p>' : ''}${gm ? `<div class="g2" id="soGm"><label>Duplas por grupo<select id="tam">${opcoes([1, 2, 3, 4, 5, 6].map(n => [n, plural(n, 'dupla', 'duplas')]), cfgT(e).tam)}</select></label><label id="soAdv">Passam de cada grupo<select id="adv">${opcoes([[1, '1 dupla'], [2, '2 duplas']], cfgT(e).adv)}</select></label></div><p class="nota" id="notaTam"></p>
    <label class="ck" id="soKo"><input type="checkbox" id="ter" ${cfgT(e).ter ? 'checked' : ''}><span>Ter disputa de 3º lugar</span></label>${x && sorteadas().length ? '<p class="nota">O formato novo vale só para as categorias que ainda não foram sorteadas.</p>' : ''}` : ''}
    ${sup ? '' : cats}
    ${campo('valor', 'Valor da inscrição por pessoa (R$)', e.valor ? e.valor.toFixed(2).replace('.', ',') : '', 'inputmode="decimal" placeholder="Deixe vazio se for grátis"', gm ? 'Em dupla, cada pessoa paga este valor. O Pix pode ser separado ou um só pelas duas.' : '')}
    <div class="g2"><label>Tipo da chave Pix<select id="tipo">${opcoes([['cnpj', 'CNPJ'], ['cpf', 'CPF'], ['tel', 'Telefone'], ['email', 'E-mail'], ['ale', 'Aleatória']], px.tipo || 'cnpj')}</select></label>${campo('chave', 'Chave Pix', px.chave, 'autocomplete="off"')}</div>
    <div class="g2">${campo('recebe', 'Nome de quem recebe', px.nome, 'maxlength="25" autocomplete="off"')}${campo('cidade', 'Cidade da conta', px.cidade ?? 'S J Rio Preto', 'maxlength="15"')}</div>
    <p class="nota">Antes de divulgar, leia um QR Code com o seu banco e confira se aparece o nome certo.</p>
    ${err}<button class="btn">${x ? 'Salvar' : sup ? 'Abrir inscrição' : NOVO[tp]}</button>${x ? '<button type="button" class="btn p" data-a="excluirEvento">${sup ? "Excluir grupo" : "Excluir evento"}</button>' : ''}</form>`;
  },
  add(x) {
    if (tor()) {
      const i = ins.find(y => y.id === x), l = Object.values(pessoas).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      return `<form data-f="add">${cab(i ? `Substituir em ${h(i.nome)}` : 'Adicionar dupla')}${i ? '<p>Troque uma ou as duas pessoas. A dupla continua com os mesmos jogos, resultados e pagamento.</p>' : camposCat(atual())}
      ${blocoPessoa('', i ? h(i.n1) : 'Primeira pessoa', l, i?.pid)}${blocoPessoa('2', i ? h(i.n2) : 'Segunda pessoa', l, i?.pid2)}${i ? '' : '<p class="nota">Cada pessoa pode receber a sua cobrança no próprio telefone.</p>'}${err}<button class="btn">${i ? 'Salvar' : 'Inscrever dupla'}</button></form>`;
    }
    const no = new Set(ins.filter(i => chaveCat(i) === (x ? chaveCat(ins.find(y => y.id === x)) : atual())).map(i => i.pid)), l = Object.values(pessoas).filter(p => !no.has(p.id)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    return `<form data-f="add">${cab(x ? `Substituir ${h(nomeDe(x))}` : 'Adicionar pessoa')}${x ? '' : camposCat(atual())}
    ${l.length ? `<label>Já tem cadastro?<select id="pid">${opcoes([['', 'Não, vou cadastrar agora'], ...l.map(p => [p.id, p.nome])], '')}</select></label>` : ''}<div id="novos" style="display:grid;gap:16px">${camposPessoa({})}</div>
    ${x ? `<p class="nota">A nova pessoa assume os jogos e os pontos de quem saiu.</p>${ev.valor && ins.find(i => i.id === x)?.pago ? `<label>Devolver o valor de quem saiu?<select id="dev">${opcoes([['devolver', `Sim, ${reais(ev.valor)}`], ['retido', 'Não, cancelou fora do prazo']], Date.now() > prazo() ? 'retido' : 'devolver')}</select></label>` : ''}` : ''}${err}<button class="btn">${x ? 'Substituir' : 'Inscrever'}</button></form>`;
  },
  colar: () => `<form data-f="colar">${cab('Colar do WhatsApp')}<p>No WhatsApp, copie a mensagem de inscrição e cole aqui. Pode colar várias de uma vez, de qualquer categoria: cada ${tor() ? 'dupla' : 'pessoa'} vai para a que escolheu na ficha.</p><label>Mensagens<textarea id="txt"></textarea></label>${err}<button class="btn">Inscrever</button></form>`,
  inscrito(x) {
    const i = ins.find(y => y.id === x); if (!i) return ''; const p = pessoas[i.pid] || {}, dentro = ev.draws[chaveCat(i)]?.p.includes(x), q = pessoas[i.pid2] || {}, dois = tor();
    const dados = (p, n) => `${n ? `<dt>Jogador</dt><dd><b>${h(n)}</b></dd>` : ''}<dt>Telefone</dt><dd>${h(fone(p.tel)) || 'Não informado'}</dd><dt>CPF</dt><dd>${h(cpfF(p.cpf)) || 'Não informado'}</dd><dt>E-mail</dt><dd>${h(p.email) || 'Não informado'}</dd>`;
    return `<div class="cx">${cab(h(i.nome))}<dl class="dados"><dt>Categoria</dt><dd>${nomeCat(chaveCat(i))}</dd>${dados(p, i.n1)}${dois ? dados(q, i.n2) : ''}<dt>Pagamento</dt><dd>${i.pago ? 'Pix confirmado' : !ev.valor ? 'Evento sem taxa' : pagantes(i).length ? `Falta o Pix de ${h(pagou(i, '1') ? i.n2 : i.n1)}` : 'Aguardando Pix, sem vaga'}</dd><dt>Cancelamento</dt><dd>${Date.now() > prazo() ? 'Prazo encerrado em' : 'Até'} ${dataHora(prazo())}</dd></dl>
    <div class="lin">${[[p, i.n1 || i.nome], [q, i.n2]].map(([p, n], o) => p.tel ? `<a class="btn ${o ? 'b' : ''}" href="${h(zap(p.tel, `Oi, ${n.split(' ')[0]}! Aqui é do Japa Beach Tennis.`))}" target="_blank" rel="noopener">${dois ? `WhatsApp de ${h(n.split(' ')[0])}` : 'Abrir WhatsApp'}</a>` : '').join('')}${[p, q].map(p => p.id ? `<button class="btn b" data-a="pessoa" data-x="${h(p.id)}">Editar ${dois ? h(p.nome.split(' ')[0]) : 'cadastro'}</button>` : '').join('')}
    ${dentro ? '' : `<button class="btn b" data-a="mudaCat" data-x="${h(x)}">Trocar categoria</button>`}${dentro ? `<button class="btn b" data-a="substituir" data-x="${h(x)}">Substituir</button></div><p class="nota">Esta ${dois ? 'dupla' : 'pessoa'} já está no sorteio. Para cancelar, coloque outra no lugar ou desfaça o sorteio.</p><div>` : `<button class="btn p" data-a="cancelar" data-x="${h(x)}">Cancelar inscrição</button>`}</div></div>`;
  },
  mudaCat(x) { const i = ins.find(y => y.id === x); return i ? `<form data-f="mudaCat">${cab(`Categoria de ${h(i.nome)}`)}${camposCat(chaveCat(i))}${err}<button class="btn">Salvar</button></form>` : ''; },
  cancela(x) {
    const i = ins.find(y => y.id === x); if (!i) return ''; const fora = Date.now() > prazo();
    const bt = (v, t) => `<button class="btn ${(v === 'retido') === fora ? '' : 'b'}" data-a="cancelaPago" data-x="${h(x)}" data-y="${v}">${t}</button>`, l = [bt('devolver', `Cancelar e devolver ${reais(recebido(i))}`), bt('retido', 'Cancelar sem devolver')];
    return `<div class="cx">${cab(`Cancelar ${h(i.nome)}`)}<p>${fora ? `O prazo terminou em ${dataHora(prazo())}. Se a ${tor() ? 'dupla' : 'pessoa'} avisou antes disso, ela tem direito ao valor de volta.` : `Dentro do prazo, que vai até ${dataHora(prazo())}. A ${tor() ? 'dupla' : 'pessoa'} recebe o valor de volta.`}</p>${(fora ? l.reverse() : l).join('')}<p class="nota">Vale o horário da mensagem no WhatsApp. A devolução é feita por você, no seu banco.</p></div>`;
  },
  devolucao(x) {
    const i = todos.find(y => y.id === x); if (!i?.canc) return ''; const p = pessoas[i.pid] || {}, d = i.canc === 'devolver';
    const duas = i.n1 ? ['1', '2'].filter(s => pagou(i, s)).map(s => s === '1' ? [pessoas[i.pid], i.n1] : [pessoas[i.pid2], i.n2]) : [];
    const msgD = n => d ? `Oi, ${n}! A inscrição da dupla no ${noEvento(i)} foi cancelada e vou devolver o valor. Qual é a sua chave Pix?` : `Oi, ${n}! O valor da inscrição no ${noEvento(i)} foi devolvido por Pix.`;
    const msg = d ? `Oi, ${primeiro(i)}! Sua inscrição no ${noEvento(i)} foi cancelada e vou devolver ${reais(i.valor)}. Qual é a sua chave Pix?` : `Oi, ${primeiro(i)}! O valor da sua inscrição no ${noEvento(i)}, ${reais(i.valor)}, foi devolvido por Pix.`;
    return `<div class="cx">${cab(h(i.nome))}<p>${{ devolver: `Devolva <b>${reais(i.valor)}</b> pelo seu banco e depois marque aqui.${duas.length > 1 ? ' É o valor das duas pessoas.' : ''}`, devolvido: `${reais(i.valor)} já devolvidos.`, retido: 'Cancelou fora do prazo, sem devolução.' }[i.canc]}</p>
    ${i.canc === 'retido' ? '' : duas.length ? duas.filter(x => x[0]?.tel).map(([q, n]) => `<a class="btn b" href="${h(zap(q.tel, msgD(n.split(' ')[0])))}" target="_blank" rel="noopener">${d ? 'Pedir a chave Pix de' : 'Avisar'} ${h(n.split(' ')[0])}</a>`).join('') : p.tel ? `<a class="btn b" href="${h(zap(p.tel, msg))}" target="_blank" rel="noopener">${d ? 'Pedir a chave Pix' : 'Avisar que foi devolvido'}</a>` : ''}
    <button class="btn ${d ? '' : 'b'}" data-a="devolvido" data-x="${h(x)}" data-y="${d ? 'devolvido' : 'devolver'}">${d ? 'Já devolvi o valor' : 'Voltar para a devolver'}</button></div>`;
  },
  pessoa(x) { const p = pessoas[x]; return p ? `<form data-f="pessoa">${cab('Editar cadastro')}${camposPessoa(p)}${err}<button class="btn">Salvar</button><button type="button" class="btn p" data-a="excluirPessoa" data-x="${h(x)}">Excluir cadastro</button></form>` : ''; },
  // x é o inscrito; na dupla vem com ".1", ".2" ou ".d", que cobra as duas pessoas em um Pix só.
  cobrar(x) {
    const [id, quer] = x.split('.'), i = ins.find(y => y.id === id); if (!i) return '';
    const dois = tor(), pg = pagantes(i), s = !dois ? '' : quer === 'd' && pg.length === 1 ? (pagou(i, '1') ? '2' : '1') : quer || (pagou(i, '1') && !i.pago ? '2' : '1');
    const p = pessoas[s === '2' ? i.pid2 : i.pid] || {}, nome = (s === '2' ? i.n2 : i.n1 || i.nome).split(' ')[0], valor = ev.valor * (s === 'd' ? 2 : 1), pago = s === 'd' ? !!i.pago : pagou(i, s), pix = codigoPix(i, s, valor);
    const msg = `Oi, ${nome}! ${dois ? 'A inscrição' : 'Sua inscrição'} no ${noEvento(i)} (${dataBR(ev.data)}, ${ev.hora}) está quase pronta.\n\n${dois ? 'A vaga da dupla só é garantida depois que o Pix das duas pessoas for confirmado.\n' + regras().split('\n').slice(1).join('\n') : regras()}\n\nValor: ${reais(valor)}${s === 'd' ? ', das duas pessoas' : dois ? ', a sua parte' : ''}\n\nPix copia e cola:\n${pix}\n\nDepois de pagar, me mande o comprovante por aqui.`;
    const conf = i.pago ? `Oi, ${nome}! Pix confirmado: ${dois ? 'a vaga da dupla' : 'sua vaga'} no ${noEvento(i)} está garantida.\n\nData: ${dataBR(ev.data)}, ${ev.hora}\n${regras()}` : `Oi, ${nome}! Recebi o seu Pix da inscrição no ${noEvento(i)}. Falta o da outra pessoa para garantir a vaga da dupla.`;
    return `<div class="cx">${cab(`Pagamento de ${h(i.nome)}`)}
    ${dois ? `<div class="cats" role="group" aria-label="Quem paga">${[['1', i.n1], ['2', i.n2], ...(pg.length === 1 ? [] : [['d', 'As duas']])].map(([k, n]) => `<button data-a="cobrar" data-x="${h(id)}.${k}" aria-pressed="${k === s}">${h(k === 'd' ? n : n.split(' ')[0])}<small>${(k === 'd' ? i.pago : pagou(i, k)) ? 'Pago' : reais(ev.valor * (k === 'd' ? 2 : 1))}</small></button>`).join('')}</div>` : ''}
    ${pago ? `<p>${i.pago ? 'Pix confirmado. A vaga está garantida.' : `Pix de ${h(nome)} confirmado. Falta o da outra pessoa.`}</p><a class="btn" href="${h(zap(p.tel, conf))}" target="_blank" rel="noopener">${i.pago ? 'Avisar que a vaga está garantida' : 'Avisar que recebeu'}</a>` : pix ? `<p>${s === 'd' ? 'Inscrição das duas pessoas:' : dois ? `Parte de ${h(nome)}:` : 'Inscrição de'} <b>${reais(valor)}</b></p><div class="qr" role="img" aria-label="QR Code do Pix">${qr(pix)}</div><p class="cod" id="pix">${h(pix)}</p>
      <div class="lin"><a class="btn" href="${h(zap(p.tel, msg))}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button class="btn b" data-a="copiar" data-x="pix">Copiar código Pix</button></div>`
      : '<p>Para gerar a cobrança, preencha o valor da inscrição e a chave Pix do evento.</p><button class="btn" data-a="editar">Editar dados</button>'}
    <button class="btn b" data-a="pagar" data-x="${h(s ? `${id}.${s}` : id)}" data-y="${pago ? '' : 'sim'}">${pago ? 'Desmarcar pagamento' : 'Confirmar que o Pix caiu'}</button>
    <p class="nota">Só confirme depois de ver o dinheiro na conta. O aplicativo não vê o seu banco.</p></div>`;
  },
  envio() {
    const lig = !!carteiro?.url;
    return `<form data-f="envio">${cab('Avisos no celular')}${lig ? `<p><b>O envio está ligado.</b> ${plural(aparelhos.length, 'aparelho ativado', 'aparelhos ativados')}. Durante o evento, deixe este aplicativo aberto no evento: é ele que manda os avisos.</p>${estadoPush() === 'instalar' || estadoPush() === 'nao' || estadoPush() === 'negado' ? caixaPush() : '<div><button type="button" class="btn" data-a="testaPush">Mandar um teste para este aparelho</button></div>'}`
      : '<p>Com o envio ligado, os atletas recebem horário, chamada, placar e fase nova mesmo com o aplicativo fechado.</p>'}
      <details ${lig ? '' : 'open'}><summary>${lig ? 'Trocar o endereço do script' : 'Ligar o envio'}</summary><div class="cx" style="padding-top:12px"><p>1. Copie o código abaixo e cole em um projeto novo do Google Apps Script.</p><textarea id="codigo" readonly rows="5">${h(PU.SCRIPT)}</textarea><div><button type="button" class="btn b" data-a="copiar" data-x="codigo">Copiar código</button></div>
      <p>2. Implante como app da Web e cole aqui o endereço que o Google mostrar.</p>${campo('url', 'Endereço do app da Web', carteiro?.url || '', 'type="url" autocomplete="off"')}</div></details>
      ${err}<button class="btn ${lig ? 'b' : ''}">Salvar endereço</button>${lig ? '<div><button type="button" class="btn p" data-a="desligaEnvio">Desligar envio</button></div>' : ''}</form>`;
  },
  avisos() {
    const l = avisos.slice().reverse(), novos = new Set(avisos.filter(a => !a.lido).map(a => a.k)); avisos.forEach(a => { a.lido = 1; }); guardaAvisos(); pinta();
    return `<div class="cx">${cab('Avisos')}${caixaPush()}${l.length ? `<ul class="lavs">${l.map(a => `<li><button data-a="abreAviso" data-x="${h(a.e)}" class="${novos.has(a.k) ? 'nv' : ''}"><b>${h(a.n)}</b><span>${h(a.t)}</span><small>${dataHora(a.at)}</small></button></li>`).join('')}</ul>` : '<p>Nenhum aviso ainda. Depois do sorteio, os seus horários, placares e mudanças de fase aparecem aqui.</p>'}<p class="nota">${sub ? '' : 'Neste aparelho, os avisos chegam só com o aplicativo aberto. '}O horário dos jogos é uma previsão e muda conforme as partidas terminam.</p></div>`;
  },
  perfil() {
    const novo = !eu, p = eu || { email: N.user.email };
    return `<form data-f="perfil">${novo ? (COMO ? cab('Seu cadastro') : '<h2 id="dt">Seu cadastro</h2>') + '<p>O nome e a foto aparecem para os outros atletas. Telefone, CPF e e-mail só a organização do Japa vê.</p>' : cab('Meu perfil')}${camposPessoa(p)}
    ${novo ? '<label class="ck"><input type="checkbox" id="aceite"><span>Autorizo o Japa Beach a usar estes dados para as minhas inscrições</span></label>' : `<div class="cod2"><span>Seu código de dupla</span><b id="cod">${h(eu.cod || '')}</b><button type="button" class="btn b" data-a="copiar" data-x="cod">Copiar</button></div><p class="nota">Passe este código para quem for inscrever você em uma dupla.</p>`}
    ${err}<button class="btn">${novo ? 'Concluir cadastro' : 'Salvar'}</button><div class="lin"><button type="button" class="btn b" data-a="sair">Sair da conta</button>${novo || COMO ? '' : '<button type="button" class="btn p" data-a="excluirConta">Excluir minha conta</button>'}</div></form>`;
  },
  excluirConta: () => `<form data-f="excluirConta">${cab('Excluir minha conta')}<p>Seu cadastro, sua foto e seu login são apagados de vez. Seu nome continua nos eventos em que você já se inscreveu. Se tiver uma inscrição aberta, cancele antes.</p><label>Digite a sua senha para confirmar<input id="senha" type="password" autocomplete="current-password"></label>${err}<button class="btn p">Excluir minha conta</button></form>`,
  inscrever: x => { const l = livresPara(); return `<form data-f="inscrever">${cab(h(ev.nome))}<label>Categoria<select id="cat">${opcoes([...(l.length === 1 ? [] : [['', 'Escolha']]), ...l.map(k => [k, nomeCat(k)])], l.includes(x) ? x : '')}</select></label>
    ${tor() ? campo('parceiro', 'Código de dupla do seu parceiro', '', 'autocomplete="off" autocapitalize="characters" maxlength="8"', 'São 6 letras e números. A outra pessoa cria a conta e acha o código em Meu perfil.') : ''}
    <div class="regras"><p><b>${preco(ev)}</b></p><p>${h(regras()).replace(/\n/g, '<br>')}</p><label class="ck"><input type="checkbox" id="aceite"><span>Li e aceito estas regras</span></label></div>${err}<button class="btn">Fazer inscrição</button></form>`; },
  // x vem como "inscrição" ou "inscrição.d", para pagar pelas duas pessoas.
  pagarEu(x) {
    const [id, q] = x.split('.'), i = valendo(ev).find(y => y.id === id); if (!i) return ''; const s = minhaParte(i), pg = i.pago || (s && i['pg' + s]), outra = s && i['pg' + (s === '1' ? '2' : '1')], d = q === 'd' && !outra, v = ev.valor * (d ? 2 : 1), pix = codigoPix(i, d ? 'd' : s, v);
    if (pg) return `<div class="cx">${cab('Pix confirmado')}<p>${i.pago ? 'A sua vaga está garantida.' : 'O seu Pix foi confirmado. Falta o da outra pessoa da dupla.'}</p></div>`;
    return `<div class="cx">${cab('Pagar a inscrição')}${s && !outra ? `<div class="cats" role="group" aria-label="Quem você vai pagar"><button data-a="pagarEu" data-x="${h(id)}" aria-pressed="${!d}">Só a minha parte<small>${reais(ev.valor)}</small></button><button data-a="pagarEu" data-x="${h(id)}.d" aria-pressed="${d}">Pelas duas pessoas<small>${reais(ev.valor * 2)}</small></button></div>` : ''}
    ${pix ? `<p>Valor: <b>${reais(v)}</b></p><div class="qr" role="img" aria-label="QR Code do Pix">${qr(pix)}</div><p class="cod" id="pix">${h(pix)}</p><div class="lin"><button class="btn" data-a="copiar" data-x="pix">Copiar código Pix</button><a class="btn b" href="${h(zap(ARENA, `Oi! Aqui é ${eu?.nome || ''}. Paguei ${reais(v)} da inscrição no ${noEvento(i)}. Segue o comprovante.`))}" target="_blank" rel="noopener">Enviar comprovante</a></div><p class="nota">Copie o código e pague no aplicativo do seu banco. A vaga é garantida quando o Japa confirmar o Pix.</p>` : '<p>O Japa ainda não colocou a chave Pix deste evento.</p>'}</div>`;
  },
  jogo(x) {
    const js = lista(), j = js.find(y => y.k === x); if (!j || !j.a.length || !j.b.length) return ''; const { est } = plano(js), e = est[x], r = j.res, max = ev.games + 1;
    const games = (n, l, v) => `<fieldset><legend>${h(dupla(l))}</legend><div class="num">${Array.from({ length: max + 1 }, (_, i) => `<label><input type="radio" id="${n}${i}" name="${n}" value="${i}" ${r && !r.wo && v === i ? 'checked' : ''}><span>${i}</span></label>`).join('')}</div></fieldset>`;
    const usadas = new Set(js.filter(y => est[y.k]?.on).map(y => est[y.k].c)), vagas = Array.from({ length: ev.quadras }, (_, i) => i + 1).filter(c => !usadas.has(c));
    return `<form data-f="jogo">${cab(`${tit(j.cat)}jogo ${j.n}, ${tor() ? j.fase : `rodada ${j.r + 1}`}`.replace(/^j/, 'J'))}${games('ga', j.a, r?.a)}${games('gb', j.b, r?.b)}${err}<button class="btn">Salvar placar</button>
    <div class="lin"><button type="button" class="btn b" data-a="wo" data-x="${h(x)}" data-y="0">W.O. para ${h(dupla(j.a))}</button><button type="button" class="btn b" data-a="wo" data-x="${h(x)}" data-y="1">W.O. para ${h(dupla(j.b))}</button></div><p class="aj">W.O. dá vitória de ${ev.games} a 0 para a dupla escolhida.</p>
    ${r ? `<button type="button" class="btn p" data-a="limpar" data-x="${h(x)}">Apagar placar</button>` : e?.on ? `<button type="button" class="btn b" data-a="devolver" data-x="${e.c}">Tirar da quadra ${e.c}</button>` : vagas.length ? `<div class="lin">${vagas.map(c => `<button type="button" class="btn b" data-a="mandar" data-x="${h(x)}" data-y="${c}">Quadra ${c}</button>`).join('')}</div>` : ''}</form>`;
  },
  texto(x) {
    const k = atualDe(x !== 'convite'), js = x === 'convite' ? [] : jogosDe(k), cabeca = `*${ev.nome}${x === 'convite' || k === 'X' ? '' : `, ${nomeCat(k)}`}*\n${dataBR(ev.data)}, ${ev.hora}\n`; let t, titulo;
    if (x === 'convite') {
      titulo = 'Convite';
      t = `${cabeca}\n${tor() ? (etapa() ? 'Etapa do ranking em duplas' : 'Torneio de duplas') + { gm: ', com fase de grupos e mata-mata.', mm: ' em mata-mata.', tt: ', todos contra todos.' }[cfgJ().fmt] + ' Uma pessoa inscreve a dupla com o código do parceiro.' : (etapa() ? 'Etapa do ranking, individual' : 'Super individual') + ': você se inscreve sem dupla e joga cada partida com um parceiro diferente.'}\n\nCategorias:\n${listaCats(ev)}\n\n${ev.valor ? `Inscrição: ${reais(ev.valor)}${tor() ? ' por pessoa' : ''} no Pix\n` : ''}${regras()}\n\nInscreva-se: ${location.origin}${location.pathname}#e-${ev.id}-inscritos`;
    } else if (x === 'jogos') {
      const { est } = plano(lista()); titulo = 'Tabela de jogos'; t = cabeca; let r = -1; const secao = j => tor() ? j.fase : `Rodada ${j.r + 1}`;
      (tor() ? [...new Set(js.map(secao))].flatMap(f => js.filter(j => j.fase === f)) : js).forEach(j => { if (secao(j) !== r) { r = secao(j); t += `\n*${r}*\n`; } t += `${lado(j, 'a')} ${j.res ? `${j.res.a} x ${j.res.b}` : 'x'} ${lado(j, 'b')}${j.res ? '' : est[j.k].on ? ` (quadra ${est[j.k].c}, agora)` : ` (${hora(est[j.k].t)}, quadra ${est[j.k].c})`}\n`; });
      if (js.some(j => !j.res)) t += '\nHorários previstos, podem mudar.';
    } else if (tor()) {
      const d = ev.draws[k], p = R.podio(d, placares), { colunas, terceiro } = R.chave(d, placares); titulo = 'Tabela'; t = cabeca;
      if (p) t += `\nCampeões: ${nomeDe(p.c)}\n2º lugar: ${nomeDe(p.v)}${p.t ? `\n3º lugar: ${nomeDe(p.t)}` : ''}\n`;
      R.grupos(d, placares).forEach(g => { t += `\n*${g.nome}*\n` + g.l.map(e => `${e.pos}. ${nomeDe(e.id)}: ${plural(e.v, 'vitória', 'vitórias')}, saldo ${e.sg > 0 ? '+' : ''}${e.sg}`).join('\n') + '\n'; });
      [...colunas, terceiro ? [terceiro] : []].forEach(c => { const l = c.filter(j => !j.bye); if (l.length) t += `\n*${l[0].fase}*\n` + l.map(j => `${lado(j, 'a')} ${j.res ? `${j.res.a} x ${j.res.b}` : 'x'} ${lado(j, 'b')}`).join('\n') + '\n'; });
      t = t.trimEnd();
    } else { titulo = 'Classificação'; t = `${cabeca}${js.filter(j => j.res).length} de ${js.length} jogos feitos\n\n` + ranking(k).map(e => `${e.pos}. ${nomeDe(e.id)}: ${plural(e.v, 'vitória', 'vitórias')}, saldo ${e.sg > 0 ? '+' : ''}${e.sg}`).join('\n'); }
    return `<div class="cx">${cab(titulo)}<label>Mensagem<textarea id="msg" readonly>${h(t)}</textarea></label>${x === 'convite' ? '<p class="nota">Quem abrir o link entra com a própria conta, ou cria uma, e cai direto neste evento.</p>' : ''}<div class="lin"><a class="btn" href="${h(zap('', t))}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button class="btn b" data-a="copiar" data-x="msg">Copiar</button></div></div>`;
  },
  ajusteRank() {
    const c = cfg();
    return `<form data-f="ajusteRank">${cab('Regras do ranking')}<label>O ranking recomeça a cada<select id="meses">${opcoes([[12, 'Ano'], [6, 'Semestre'], [3, 'Trimestre'], [1, 'Mês']], c.meses)}</select></label>
    ${c.modelo === 'col' ? campo('tabela', 'Pontos do 1º ao último', c.tabela.join(', '), 'inputmode="text" autocomplete="off"', 'Separe por vírgula. O último valor vale para todas as posições seguintes.') : ''}
    ${c.modelo === 'apr' ? `<label>Mínimo de etapas para entrar<select id="minimo">${opcoes([1, 2, 3, 4, 5, 6, 8].map(n => [n, n]), c.minimo)}</select></label>` : `<label>Resultados que contam<select id="melhores">${opcoes([[0, 'Todos'], ...[3, 4, 5, 6, 8, 10].map(n => [n, `Os ${n} melhores de cada pessoa`])], c.melhores)}</select><small>Contar só os melhores não prejudica quem falta de vez em quando.</small></label>`}
    ${err}<button class="btn">Salvar</button></form>`;
  },
  pessoaRank(x) {
    const p = dadosRank().lista.find(y => y.pid === x), c = cfg(); if (!p) return '';
    return `<div class="cx">${cab(h(p.nome))}<p>${c.modelo === 'apr' ? `${valorRank(p)} de vitórias` : plural(p.pts, 'ponto', 'pontos')}, com ${plural(p.v, 'vitória', 'vitórias')} em ${plural(p.j, 'jogo', 'jogos')}.</p><ul>${p.etapas.map(e => `<li class="et"><span><b>${h(e.nome)}</b><small>${dataBR(e.data)}</small></span><span>${e.pos}º lugar<small>${c.modelo === 'apr' ? `${e.v} de ${e.j} vitórias` : `${plural(e.pts, 'ponto', 'pontos')}${e.conta ? '' : ', não conta'}`}</small></span></li>`).join('')}</ul></div>`;
  },
  textoRank() {
    const { k, et, lista: l } = dadosRank(), c = cfg(), ok = l.filter(p => !p.fora);
    const t = `*Ranking Japa Beach Tennis ${T.periodo(c.meses, passo, new Date()).nome}*\n${k === 'X' ? '' : nomeCat(k) + ', '}${plural(et.length, 'etapa terminada', 'etapas terminadas')}\n\n${ok.map(p => `${p.pos}. ${p.nome}: ${valorRank(p)}${c.modelo === 'apr' ? '' : p.pts === 1 ? ' ponto' : ' pontos'}`).join('\n') || 'Ninguém atingiu o mínimo de etapas ainda.'}\n\n${regraRank(c)}`;
    return `<div class="cx">${cab('Enviar ranking')}<label>Mensagem<textarea id="msg" readonly>${h(t)}</textarea></label><div class="lin"><a class="btn" href="${h(zap('', t))}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button class="btn b" data-a="copiar" data-x="msg">Copiar</button></div></div>`;
  },
  confirma: x => `<div class="cx">${cab(h(x.t))}<p>${h(x.p)}</p><div class="lin"><button class="btn p" data-a="sim">${h(x.b)}</button><button class="btn b" data-a="fechar">Cancelar</button></div></div>`
};
function qr(t) { if (!window.qrcode) return '<p style="color:#103058">Use o código abaixo.</p>'; const q = window.qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }

function mostra(t, x, vals) {
  const html = JANELAS[t](x); if (!html) return fecha();
  fotos = {}; dlg = { t, x }; const d = $('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0;
  if (vals) for (const [id, v] of Object.entries(vals)) { const e = document.getElementById(id); if (e) { if (/radio|checkbox/.test(e.type)) e.checked = v; else e.value = v; } }
  trocaPid(); trocaFmt();
}
$('#dlg').addEventListener('cancel', e => { if (!ADM && !eu && !COMO) e.preventDefault(); });
const fecha = () => { dlg = null; const d = $('#dlg'); if (d.open) d.close(); };
$('#dlg').addEventListener('close', () => { dlg = null; });
function trocaPid() { for (const s of ['', '2']) { const e = document.getElementById('pid' + s); if (e) $('#novos' + s).hidden = !!e.value; } }
function trocaFmt() { const f = val('fmt'); if (f) { $('#soGm').hidden = f !== 'gm'; $('#soKo').hidden = /tt|ind/.test(f); if ($('#soInd')) $('#soInd').hidden = f !== 'ind';
  const g = +val('tam'); $('#soAdv').hidden = g === 1; $('#notaTam').hidden = f !== 'gm';
  $('#notaTam').textContent = g === 1 ? 'Com 1 dupla por grupo não há jogos de grupo: o torneio começa direto no mata-mata.' : g === 2 && val('adv') === '2' ? 'Com 2 duplas por grupo e 2 passando, ninguém sai nos grupos: eles só definem a ordem do mata-mata.' : 'Se o número de duplas não fechar certo, os grupos ficam com tamanhos parecidos. Você vê a divisão antes de sortear.';
  if ($('#notaFmt')) $('#notaFmt').textContent = f === 'ind' ? 'Cada pessoa se inscreve sozinha e troca de parceiro a cada rodada. A classificação da etapa é individual.' : 'As duplas se inscrevem juntas, e cada pessoa leva os pontos da posição da dupla.'; } }
let tAviso; function avisar(t) { clearTimeout(tAviso); $('#aviso').textContent = t; tAviso = setTimeout(() => { $('#aviso').textContent = ''; }, 3000 + t.length * 60); }
let aoSim; const confirma = (t, p, b, fn) => { aoSim = fn; mostra('confirma', { t, p, b }); };
const val = id => (document.getElementById(id)?.value ?? '').trim();
const erro = t => { $('#erro').textContent = t; $('#erro').scrollIntoView({ block: 'nearest' }); };

// ---------- foto ----------
// Recorta o centro em um quadrado pequeno; só sobe quando o cadastro é salvo.
async function escolheFoto(campo) {
  const s = campo.dataset.foto, f = campo.files[0]; campo.value = ''; if (!f) return; const aberta = dlg;
  let c; try {
    const im = await createImageBitmap(f), l = Math.min(im.width, im.height), t = Math.min(320, l); c = document.createElement('canvas'); c.width = c.height = t;
    c.getContext('2d').drawImage(im, (im.width - l) / 2, (im.height - l) / 2, l, l, 0, 0, t, t);
  } catch { return erro('Não consegui abrir essa foto. Tente uma imagem JPG ou PNG.'); }
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8)); if (dlg !== aberta || !blob) return;
  fotos[s] = blob; const im = new Image(); im.alt = 'Foto escolhida'; im.src = c.toDataURL('image/jpeg', .85); $('#ft' + s + ' .av').replaceChildren(im); $(`[data-a=tiraFoto][data-x="${s}"]`).hidden = false;
}
// Devolve o que gravar no cadastro: foto nova, foto antiga ou nenhuma. Só apaga a antiga depois de gravar.
const sobeFoto = async (f, antiga, dono) => f === undefined ? antiga || '' : f ? (await assets.upload(f, dono)).id : '';
const largaFoto = async id => { if (id && assets) try { await assets.delete(id); } catch (e) { console.warn(e); } };

// ---------- ações ----------
// Confere a ficha. Telefone, CPF e e-mail são pedidos sempre.
function lePessoa(s = '') {
  const p = { nome: val('nome' + s).replace(/\s+/g, ' '), tel: M.telefone(val('tel' + s)), cpf: M.digitos(val('cpf' + s)), email: val('email' + s) };
  return p.nome.length < 2 ? { erro: 'Digite o nome.' } : !p.tel ? { erro: 'Confira o telefone, com DDD.' } : !M.cpfValido(p.cpf) ? { erro: 'Confira o CPF: os números não batem.' } : !M.emailValido(p.email) ? { erro: 'Confira o e-mail.' } : { p };
}
// Mesmo CPF é a mesma pessoa: atualiza o cadastro em vez de duplicar.
async function guardaPessoa(p, f) {
  const ja = p.cpf && Object.values(pessoas).find(y => y.cpf === p.cpf), id = ja ? ja.id : novoId();
  const d = { nome: p.nome, tel: p.tel || ja?.tel || '', cpf: p.cpf, email: p.email || ja?.email || '', foto: await sobeFoto(f, ja?.foto, id) };
  await salva('pessoas/' + id, d); if (ja?.foto && ja.foto !== d.foto) await largaFoto(ja.foto); return { id, ...d };
}
const nomeDupla = (a, b) => `${a} / ${b}`;
const dadosDupla = (p, q) => ({ nome: nomeDupla(p.nome, q.nome), pid: p.id, n1: p.nome, pid2: q.id, n2: q.nome });
const prontaPessoa = (p, f) => p.novo ? guardaPessoa({ nome: p.nome, tel: p.tel, cpf: p.cpf, email: p.email }, f) : p;
const inscreve = (eid, p, n, k, q) => salva(`eventos/${eid}/inscritos/${novoId()}`, { gen: k.split('-')[0], cat: k.split('-')[1], ...(q ? dadosDupla(p, q) : { nome: p.nome, pid: p.id }), n, pago: '' });
// Quem das pessoas dadas já joga na categoria, fora o inscrito "menos".
const jaJoga = (k, pids, menos) => pids.find(pid => pid && ins.some(i => i.id !== menos && chaveCat(i) === k && [i.pid, i.pid2].includes(pid)));
const proxN = () => Math.max(0, ...todos.map(i => i.n)) + 1;
async function marca(k, res) { await corrige(k, res, () => gravaPlacar(k, res)); }
// Mudar quem passou no mata-mata apaga os jogos seguintes que já tinham placar ou estavam em quadra.
async function corrige(k, res, fn) {
  const js = tor() ? lista() : [], j = js.find(y => y.k === k);
  if (!j?.res || (res && res.a > res.b === j.res.a > j.res.b)) return fn();
  const id = ev.id, dep = R.dependentes(js, k), pl = dep.filter(d => placares[d]), qs = Object.keys(ocup).filter(q => dep.includes(ocup[q].k));
  if (!pl.length && !qs.length) return fn();
  confirma('Mudar quem passou?', `${plural(pl.length + qs.length, 'jogo seguinte perde', 'jogos seguintes perdem')} o placar ou a quadra, porque as duplas mudam.`, 'Mudar mesmo assim', async () => { for (const d of pl) await apaga(`eventos/${id}/placares/${d}`); for (const q of qs) await apaga(`eventos/${id}/quadras/${q}`); await fn(); });
}
async function gravaPlacar(k, res) {
  const id = ev.id, c = Object.keys(ocup).find(q => ocup[q].k === k);
  fecha(); await salva(`eventos/${id}/placares/${k}`, res); if (c) await apaga(`eventos/${id}/quadras/${c}`);
}
// v limita a limpeza a um sorteio; sem v, apaga os jogos de todas as categorias.
async function limpaJogos(id, v = '') {
  const c = Object.keys(ocup).filter(q => ocup[q].k.startsWith(v)), l = Object.keys(placares).filter(k => k.startsWith(v));
  for (const k of l) await apaga(`eventos/${id}/placares/${k}`);
  for (const q of c) await apaga(`eventos/${id}/quadras/${q}`);
}

const ENVIA = {
  async envio() {
    const url = val('url').trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) return erro('O endereço começa com https://script.google.com/macros/s/ e termina com /exec.');
    try { const c = carteiro?.priv ? carteiro : await PU.chaves(); const n = { url, pub: c.pub, priv: c.priv }; await db.doc('painel/push').set(n); await db.doc('config/push').set({ pub: c.pub }); carteiro = n; cfgPush = { pub: c.pub }; }
    catch (e) { console.warn(e); return erro(e.code === 'permission-denied' ? 'O banco recusou. Atualize as regras do Firestore e tente de novo.' : 'Não consegui salvar. Confira a internet e tente de novo.'); }
    avisar('Envio ligado. Mande um teste para conferir.'); mostra('envio');
  },
  async perfil() {
    const r = lePessoa(); if (r.erro) return erro(r.erro); if (r.p.nome.split(' ').length < 2) return erro('Digite nome e sobrenome.');
    if (!eu && !document.getElementById('aceite').checked) return erro('Marque a autorização para continuar.');
    const novo = !eu, antes = eu?.foto || '', foto = await sobeFoto(fotos[''], antes, EU), cod = eu?.cod || await N.novoCodigo();
    await salva('pessoas/' + EU, { ...r.p, foto, cod }); eu = { ...r.p, foto, cod }; if (antes && antes !== foto) await largaFoto(antes);
    fecha(); avisar(novo ? 'Cadastro pronto. Agora é só escolher um evento.' : 'Perfil salvo.'); pinta();
  },
  async excluirConta() {
    if (Object.keys(meus).some(id => { const e = eventos.find(y => y.id === id); return e && !comecou(e) && valendo(e).length; })) return erro('Você tem inscrição aberta. Cancele ou fale com a administração antes de excluir a conta.');
    try { await N.excluirConta(document.getElementById('senha').value, eu); location.reload(); } catch (e) { erro(/wrong-password|invalid-credential|missing-password/.test(e.code) ? 'A senha não confere.' : 'Não consegui excluir agora. Tente de novo.'); }
  },
  async inscrever() {
    const k = val('cat'); if (!k) return erro('Escolha a categoria.'); let q = null;
    if (tor()) {
      const c = val('parceiro').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 6) return erro('O código do parceiro tem 6 letras e números.');
      q = await N.parceiro(c); if (!q) return erro('Não achei esse código. Confira com o seu parceiro.'); if (q.id === EU) return erro('Esse é o seu próprio código. Peça o do seu parceiro.');
      if (jaJoga(k, [q.id])) return erro(`${q.nome} já está em outra dupla desta categoria.`);
    }
    if (!document.getElementById('aceite').checked) return erro('Marque que você leu e aceita as regras.');
    if (valendo(ev).some(i => chaveCat(i) === k)) return erro('Você já está nesta categoria.');
    const id = novoId(), [gen, cat] = k.split('-');
    try { await salva(`eventos/${ev.id}/inscritos/${id}`, { gen, cat, ...(q ? dadosDupla({ id: EU, nome: eu.nome }, q) : { nome: eu.nome, pid: EU }), n: Date.now(), pago: '' }); }
    catch (e) { if (e.code === 'permission-denied') return erro('As inscrições desta categoria acabaram de fechar.'); throw e; }
    fecha(); if (ev.valor) { for (let n = 0; n < 20 && !valendo(ev).some(i => i.id === id); n++) await espera(100); mostra('pagarEu', id); } avisar(q ? `Dupla com ${q.nome} inscrita.` : 'Inscrição feita.');
  },
  async ajusteRank() {
    const c = cfg(), d = { ...c, meses: +val('meses') };
    if (c.modelo === 'col') { d.tabela = T.lerTabela(val('tabela')); if (!d.tabela) return erro('Use números inteiros separados por vírgula, do maior para o menor.'); }
    if (c.modelo === 'apr') d.minimo = +val('minimo'); else d.melhores = +val('melhores');
    if (d.meses !== c.meses) passo = 0;
    await salva('config/ranking', d); fecha();
  },
  async evento(x) {
    const tp = x ? tipo() : tipoNovo(), fmt = val('fmt'), bruto = val('chave'), pix = { tipo: val('tipo'), chave: M.chavePix(val('tipo'), bruto), nome: val('recebe'), cidade: val('cidade') }, dur = Number(val('dur')), valor = dinheiro(val('valor'));
    if (!val('nome')) return erro(tp === 'S' ? 'Dê um nome ao grupo.' : 'Dê um nome ao evento.');
    const abre = TODAS.filter(k => document.getElementById('ab-' + k)?.checked); if (!abre.length) return erro('Marque pelo menos uma categoria.');
    if (!val('data') || !val('hora')) return erro('Escolha data e horário.');
    if (!(dur >= 5 && dur <= 180)) return erro('Os minutos por jogo vão de 5 a 180.'); if (bruto && !pix.chave) return erro('A chave Pix não combina com o tipo escolhido.');
    if (valor && !pix.chave) return erro('Coloque a chave Pix: a vaga só é garantida com o pagamento.');
    if (pix.chave && (!M.semAcento(pix.nome) || !pix.cidade)) return erro('Preencha o nome de quem recebe e a cidade da conta.');
    if (x && tp === 'R' && emDupla('R', fmt) !== tor() && (todos.length || sorteadas().length)) return erro('Já há inscritos: não dá para trocar entre individual e duplas. Crie outra etapa.');
    const d = { nome: val('nome'), abertas: abre, data: val('data'), hora: val('hora'), quadras: +val('quadras'), dur, games: +val('games'), crit: val('crit') || 'v', valor, pix, prazo: dataDe(val('data'), val('hora')).getTime() - LIMITE, ...(tp !== 'S' ? { tipo: tp, fmt, tam: +val('tam'), adv: +val('adv'), ter: $('#ter').checked } : {}) };
    if (x) { await grava(() => db.doc('eventos/' + x).update(d)); fecha(); } else { const id = novoId(); await salva('eventos/' + id, { ...d, rods: {}, draws: {} }); fecha(); vai(`e-${id}-inscritos`); if (tp === 'S') avisar('Inscrição aberta. O grupo já aparece para os atletas.'); }
  },
  async add(x) {
    if (!x && !val('cat')) return erro('Escolha a categoria.');
    if (tor()) {
      const k = x ? chaveCat(ins.find(i => i.id === x)) : val('cat'), par = [];
      for (const s of ['', '2']) {
        let p = pessoas[val('pid' + s)]; if (!p) { const r = lePessoa(s); if (r.erro) return erro(`${s ? 'Segunda' : 'Primeira'} pessoa: ${r.erro}`); p = Object.values(pessoas).find(y => y.cpf === r.p.cpf); p = { ...p, ...r.p, novo: true }; }
        par.push(p);
      }
      if ((par[0].id && par[0].id === par[1].id) || (par[0].cpf && par[0].cpf === par[1].cpf)) return erro('A dupla precisa de duas pessoas diferentes.');
      const ja = jaJoga(k, par.map(p => p.id), x); if (ja) return erro(`${pessoas[ja].nome} já está em outra dupla desta categoria.`);
      const ft = fotos, p = await prontaPessoa(par[0], ft['']), q = await prontaPessoa(par[1], ft['2']);
      if (x) await grava(() => db.doc(`eventos/${ev.id}/inscritos/${x}`).update(dadosDupla(p, q))); else { await inscreve(ev.id, p, proxN(), k, q); sel = k; }
      fecha(); return avisar(x ? 'Dupla atualizada.' : ev.valor ? 'Dupla na lista. A vaga fica garantida quando o Pix das duas pessoas for confirmado.' : 'Dupla inscrita.');
    }
    const k = x ? chaveCat(ins.find(i => i.id === x)) : val('cat'), repete = pid => ins.some(i => i.pid === pid && i.id !== x && chaveCat(i) === k);
    let p = pessoas[val('pid')];
    if (!p) { const r = lePessoa(); if (r.erro) return erro(r.erro); const ja = Object.values(pessoas).find(y => y.cpf === r.p.cpf); if (ja && repete(ja.id)) return erro('Esse CPF já está inscrito nesta categoria.'); p = await guardaPessoa(r.p, fotos['']); } else if (repete(p.id)) return erro('Essa pessoa já está nesta categoria.');
    const sai = x && ins.find(i => i.id === x), dev = val('dev');
    if (sai && dev) await salva(`eventos/${ev.id}/inscritos/${novoId()}`, { gen: sai.gen || '', cat: sai.cat || '', nome: sai.nome, pid: sai.pid, n: proxN(), pago: sai.pago, canc: dev, valor: ev.valor });
    if (x) await grava(() => db.doc(`eventos/${ev.id}/inscritos/${x}`).update({ nome: p.nome, pid: p.id, pago: '' })); else { await inscreve(ev.id, p, proxN(), k); sel = k; }
    fecha(); avisar(ev?.valor ? `${p.nome} entrou na lista. A vaga fica garantida quando o Pix for confirmado.` : `${p.nome} está no evento.`);
  },
  async colar() {
    const l = M.lerFichas(val('txt')); if (!l.length) return erro('Não achei nenhuma ficha. A mensagem precisa ter uma linha começando com "Nome:".');
    const no = new Set(ins.flatMap(i => [i.pid, i.pid2].filter(Boolean).map(p => p + chaveCat(i)))), id = ev.id, dois = tor(), errada = []; let n = proxN(), ok = 0, rep = 0; const rever = [], sem = [], fechada = [];
    for (const f of l) {
      const k = deNome(f.cat); if (!k) { sem.push(f.nome); continue; }
      if (!abertas(ev).includes(k)) { fechada.push(`${f.nome} (${f.cat})`); continue; }
      if (dois !== !!f.par) { errada.push(f.nome); continue; }
      if (dois) {
        const l = [f, f.par], ok2 = l.map(p => M.cpfValido(p.cpf)); if (ok2[0] && f.cpf === f.par.cpf) { rever.push(`${f.nome}: o CPF das duas pessoas é o mesmo, não incluí`); continue; }
        const antes = l.map((p, i) => ok2[i] && Object.values(pessoas).find(y => y.cpf === p.cpf)?.id); if (antes.some(p => p && no.has(p + k))) { rep++; continue; }
        const [p, q] = [await guardaPessoa({ ...f, cpf: ok2[0] ? f.cpf : '' }), await guardaPessoa({ ...f.par, cpf: ok2[1] ? f.par.cpf : '' })];
        no.add(p.id + k).add(q.id + k); await inscreve(id, p, n++, k, q); ok++; sel = k; l.forEach((p, i) => { if (!ok2[i] || !p.tel || !M.emailValido(p.email)) rever.push(p.nome); }); continue;
      }
      const cpfOk = M.cpfValido(f.cpf), ja = Object.values(pessoas).find(y => cpfOk && y.cpf === f.cpf);
      if (ja && no.has(ja.id + k)) { rep++; continue; }
      const p = await guardaPessoa({ ...f, cpf: cpfOk ? f.cpf : '' }); if (no.has(p.id + k)) { rep++; continue; }
      no.add(p.id + k); await inscreve(id, p, n++, k); ok++; sel = k; if (!cpfOk || !f.tel || !M.emailValido(f.email)) rever.push(f.nome);
    }
    fecha(); avisar(`${dois ? plural(ok, 'dupla inscrita', 'duplas inscritas') : plural(ok, 'pessoa inscrita', 'pessoas inscritas')}.${errada.length ? (dois ? ` Ficha sem parceiro, não incluí: ${errada.join(', ')}. Peça os dados da outra pessoa e use Adicionar dupla.` : ` Ficha de dupla não entra em evento individual, não incluí: ${errada.join(', ')}.`) : ''}${rep ? ` ${rep} já estava${rep > 1 ? 'm' : ''} no evento.` : ''}${fechada.length ? ` Categoria fechada neste evento, não incluí: ${fechada.join(', ')}.` : ''}${sem.length ? ` Sem categoria na mensagem, não incluí: ${sem.join(', ')}. Use ${dois ? 'Adicionar dupla' : 'Adicionar pessoa'}.` : ''}${rever.length ? ` Confira os dados de ${rever.join(', ')}.` : ''}`);
  },
  async mudaCat(x) {
    const i = ins.find(y => y.id === x), k = val('cat'); if (!k) return erro('Escolha a categoria.');
    if (jaJoga(k, [i.pid, i.pid2], x)) return erro(tor() ? 'Alguém desta dupla já está nessa categoria.' : 'Essa pessoa já está nessa categoria.');
    await grava(() => db.doc(`eventos/${ev.id}/inscritos/${x}`).update({ gen: k.split('-')[0], cat: k.split('-')[1] })); sel = k; fecha(); pinta();
  },
  async pessoa(x) {
    const r = lePessoa(); if (r.erro) return erro(r.erro); if (Object.values(pessoas).some(y => y.id !== x && y.cpf === r.p.cpf)) return erro('Outro cadastro já usa esse CPF.');
    const antes = pessoas[x]?.foto || '', foto = await sobeFoto(fotos[''], antes, x); await salva('pessoas/' + x, { ...r.p, foto }); if (antes && antes !== foto) await largaFoto(antes); if (ev) for (const i of todos.filter(i => i.pid === x || i.pid2 === x)) {
      const n = r.p.nome, d = tor() ? (([a, b]) => ({ n1: a, n2: b, nome: nomeDupla(a, b) }))([i.pid === x ? n : i.n1, i.pid2 === x ? n : i.n2]) : { nome: n };
      if (d.nome !== i.nome) await grava(() => db.doc(`eventos/${ev.id}/inscritos/${i.id}`).update(d));
    }
    fecha();
  },
  async jogo(x) {
    const a = $('input[name=ga]:checked'), b = $('input[name=gb]:checked');
    if (!a || !b) return erro('Escolha os games das duas duplas.'); if (a.value === b.value) return erro('O jogo não pode terminar empatado.');
    await marca(x, { a: +a.value, b: +b.value });
  }
};
const FAZ = {
  avisos: () => mostra('avisos'), ligaPush: async () => { if (await ligaPush()) { avisar('Avisos ativados neste celular.'); if (dlg) mostra(dlg.t); pinta(); } },
  desligaPush: async () => { await desligaPush(); avisar('Avisos desativados neste celular.'); if (dlg) mostra(dlg.t); pinta(); }, depoisPush: () => { localStorage.setItem('depois-' + EU, 1); avisar('Quando quiser ativar, toque no sino.'); pinta(); },
  envio: () => mostra('envio'),
  async testaPush() {
    if (!sub && !await ligaPush()) return; avisar('Mandando o teste…');
    const x = { id: localStorage.getItem(MARCA), u: sub.endpoint, p: PU.url64(new Uint8Array(sub.getKey('p256dh'))), a: PU.url64(new Uint8Array(sub.getKey('auth'))) };
    let c; try { [c] = await entrega([x], () => ({ t: 'Japa Beach', b: 'Teste do organizador: os avisos estão funcionando.', k: 'teste', h: '', min: 10 })); } catch (e) { console.warn(e); return erro('O script não respondeu. Confira o endereço e se Quem pode acessar está em Qualquer pessoa.'); }
    if (c >= 200 && c < 300) avisar('Teste enviado. Deve chegar em alguns segundos.'); else erro(`O serviço de avisos recusou o teste (código ${c}).`);
  },
  desligaEnvio: () => confirma('Desligar o envio?', 'Os atletas deixam de receber avisos com o aplicativo fechado. Os avisos dentro do aplicativo continuam.', 'Desligar envio', async () => { await grava(() => db.doc('painel/push').update({ url: '' })); avisar('Envio desligado.'); }),
  abreAviso: x => { fecha(); if (eventos.some(e => e.id === x)) vai(`e-${x}-jogos`); },
  perfil: () => mostra('perfil'), sair: async () => { await desligaPush(); sessionStorage.removeItem('visao'); return N.sair(); },
  // Espera a cópia dos atletas ser gravada antes de trocar de visão.
  async visao() { if (!N.admin) return; if (ADM && ev) { avisar('Abrindo como atleta…'); await new Promise(f => setTimeout(f, 1500)); } if (ADM) sessionStorage.setItem('visao', 'atleta'); else sessionStorage.removeItem('visao'); location.reload(); }, excluirConta: () => mostra('excluirConta'), pagarEu: x => mostra('pagarEu', x),
  inscrever: () => eu ? mostra('inscrever') : mostra('perfil'),
  entrarCat: (x, k) => { if (!eu) return mostra('perfil'); sel = k; pendente = { t: 'inscrever', x: k, id: x }; vai(`e-${x}-inscritos`); },
  cancelaEu: x => {
    const i = valendo(ev).find(y => y.id === x), id = ev.id, pagou = i.pago || i.pg1 || i.pg2;
    confirma('Cancelar a inscrição?', `${i.n1 ? `A dupla ${i.nome} sai do evento.` : 'Você sai do evento.'} ${pagou ? 'Você está dentro do prazo, e o Japa devolve o valor pago.' : ''}`, 'Cancelar inscrição', async () => {
      try { if (pagou) await grava(() => db.doc(`eventos/${id}/inscritos/${x}`).update({ canc: 'devolver' })); else await apaga(`eventos/${id}/inscritos/${x}`); avisar('Inscrição cancelada.'); }
      catch (e) { if (e.code !== 'permission-denied') throw e; avisar('O prazo terminou ou a categoria já foi sorteada. Fale com a administração.'); }
    });
  },
  fechar: fecha, inicio: () => vai('inicio'), secao: x => { if (x === 'temporada') passo = 0; vai(x); }, cadastros: () => vai('cadastros'), ajusteRank: () => mostra('ajusteRank'), textoRank: () => mostra('textoRank'), pessoaRank: x => mostra('pessoaRank', x),
  modelo: x => salva('config/ranking', { ...cfg(), modelo: x }), passo: x => { passo += +x; pinta(); }, catRank: x => { selRank = x; pinta(); }, novo: () => mostra('evento'), editar: () => mostra('evento', ev.id),
  evento: x => { const e = eventos.find(y => y.id === x); vai(`e-${x}-${e && Object.values(e.draws).some(Boolean) ? 'quadras' : 'inscritos'}`); }, cat: x => { sel = x; pinta(); }, mudaCat: x => mostra('mudaCat', x), aba: x => vai(`e-${ev.id}-${x}`),
  add: () => mostra('add'), substituir: x => mostra('add', x), colar: () => mostra('colar'), convite: () => mostra('texto', 'convite'), texto: x => mostra('texto', x),
  inscrito: x => mostra('inscrito', x), pessoa: x => mostra('pessoa', x), cobrar: x => mostra('cobrar', x), jogo: x => { const j = lista().find(y => y.k === x); if (j && !(j.a.length && j.b.length)) return avisar(`Este jogo espera o resultado de outro: ${[j.la, j.lb].filter(Boolean).join(' e ').toLowerCase()}.`); mostra('jogo', x); },
  sim: async () => { const f = aoSim; fecha(); if (f) await f(); },
  async pagar(x, y) {
    const [id, s] = x.split('.'), i = ins.find(z => z.id === id); if (!i) return fecha(); let d = { pago: y };
    if (s) { const v = k => s === 'd' || s === k ? y : pagou(i, k) ? 'sim' : ''; d = { pg1: v('1'), pg2: v('2') }; d.pago = d.pg1 && d.pg2 ? 'sim' : ''; }
    await grava(() => db.doc(`eventos/${ev.id}/inscritos/${id}`).update(d)); Object.assign(i, d); if (y) mostra('cobrar', x); else fecha();
  },
  cancelar: x => {
    const i = todos.find(y => y.id === x), id = ev.id; if (recebido(i)) return mostra('cancela', x);
    confirma(`Cancelar a inscrição de ${i.nome}?`, tor() ? 'A dupla sai deste evento e os cadastros continuam guardados.' : 'A pessoa sai deste evento e o cadastro continua guardado.', 'Cancelar inscrição', () => apaga(`eventos/${id}/inscritos/${x}`));
  },
  async cancelaPago(x, y) { const valor = recebido(ins.find(i => i.id === x)); fecha(); await grava(() => db.doc(`eventos/${ev.id}/inscritos/${x}`).update({ canc: y, valor })); },
  devolucao: x => mostra('devolucao', x),
  async devolvido(x, y) { fecha(); await grava(() => db.doc(`eventos/${ev.id}/inscritos/${x}`).update({ canc: y })); },
  excluirPessoa: x => confirma(`Excluir ${pessoas[x].nome}?`, 'Foto, telefone, CPF e e-mail são apagados de vez. O nome continua nos eventos em que a pessoa já jogou.', 'Excluir cadastro', async () => { const f = pessoas[x]?.foto; await apaga('pessoas/' + x); await N.soltaAparelhos(x); await largaFoto(f); }),
  tiraFoto: s => { fotos[s] = null; $('#ft' + s + ' .av').textContent = iniciais(val('nome' + s)); $(`[data-a=tiraFoto][data-x="${s}"]`).hidden = true; },
  excluirEvento: () => { const id = ev.id, volta = SECAO[tipo()], rk = etapa(), l = todos.map(i => i.id), nome = ev.nome, dev = todos.filter(i => i.canc === 'devolver').length; confirma(`Excluir ${nome}?`, `${dev ? `Atenção: ainda há ${plural(dev, 'devolução pendente', 'devoluções pendentes')}. ` : ''}Inscritos, jogos, placares e pagamentos deste evento são apagados de vez${rk ? ', e os pontos dele saem do ranking' : ''}. Os cadastros das pessoas continuam.`, 'Excluir evento', async () => { avisar('Excluindo…'); await limpaJogos(id); for (const i of l) await apaga(`eventos/${id}/inscritos/${i}`); await apaga('vista/' + id); if (carteiro) await apaga('enviados/' + id); if (rk) await apaga('resumos/' + id); await apaga('eventos/' + id); vai(volta); avisar(`${nome} foi excluído.`); }); },
  async sortear() {
    const k = atual(), l = ins.filter(i => chaveCat(i) === k && garantido(i)).map(i => i.id); sel = k;
    const p = M.embaralhar(l), draw = tor() ? R.sortear(novoId(), p, cfgT()) : { v: novoId(), p, rod: M.formato(l.length, ev.rods?.[k]).rodadas };
    await grava(() => db.doc('eventos/' + ev.id).update({ draws: { [k]: draw } })); vai(`e-${ev.id}-${tor() ? 'classificacao' : 'jogos'}`);
  },
  async montar(k) {
    const id = ev.id, d = ev.draws[k], pre = d.ko ? `${d.v}.${d.ko.v}-` : '', n = pre ? Object.keys(placares).filter(y => y.startsWith(pre)).length : 0;
    const faz = async () => {
      const s = R.chaveDosGrupos(ev.draws[k], placares); sel = k;
      await grava(() => db.doc('eventos/' + id).update({ draws: { [k]: { ko: { v: novoId(), s } } } })); if (pre) await limpaJogos(id, pre); vai(`e-${id}-classificacao`);
    };
    if (n) confirma('Refazer o mata-mata?', `${plural(n, 'placar do mata-mata será apagado', 'placares do mata-mata serão apagados')}. Os jogos dos grupos continuam.`, 'Refazer mata-mata', faz); else await faz();
  },
  ressortear: () => { const id = ev.id, k = atual(), v = ev.draws[k].v + '.', n = Object.keys(placares).filter(y => y.startsWith(v)).length; confirma('Desfazer o sorteio?', n ? `${plural(n, 'placar marcado será apagado', 'placares marcados serão apagados')}. Os inscritos continuam.` : 'A tabela atual some e você pode sortear de novo.', 'Desfazer sorteio', async () => { await grava(() => db.doc('eventos/' + id).update({ draws: { [k]: null } })); await limpaJogos(id, v); }); },
  async chamar(c) { const js = lista(), { est } = plano(js), j = livres(js, est)[0]; if (j) await salva(`eventos/${ev.id}/quadras/${c}`, { k: j.k, at: Date.now() }); },
  async mandar(k, c) {
    const js = lista(), { est } = plano(js), j = js.find(y => y.k === k), em = js.filter(y => est[y.k]?.on).flatMap(gente), q = [...j.a, ...j.b].find(p => quem(p).some(x => em.includes(x)));
    if (q) return erro(`${nomeDe(q)} está jogando agora em outra quadra.`); fecha(); await salva(`eventos/${ev.id}/quadras/${c}`, { k, at: Date.now() });
  },
  async devolver(c) { fecha(); await apaga(`eventos/${ev.id}/quadras/${c}`); },
  wo: (k, y) => marca(k, { a: y === '0' ? ev.games : 0, b: y === '0' ? 0 : ev.games, wo: true }),
  async limpar(k) { const id = ev.id; fecha(); await corrige(k, null, () => apaga(`eventos/${id}/placares/${k}`)); },
  async copiar(x) { const e = document.getElementById(x), t = e.value ?? e.textContent; try { await navigator.clipboard.writeText(t); avisar('Copiado.'); } catch { avisar('Não consegui copiar. Selecione o texto e copie.'); } },
  async exemplo() {
    avisar('Montando o exemplo…'); const id = novoId(), nomes = ['Ana', 'Bia', 'Carla', 'Dani', 'Elisa', 'Flávia', 'Gabi', 'Helena'], ids = nomes.map(novoId), v = novoId();
    for (let i = 0; i < 8; i++) await salva(`eventos/${id}/inscritos/${ids[i]}`, { gen: 'F', cat: 'C', nome: `${nomes[i]} (exemplo)`, pid: '', n: i + 1, pago: '' });
    const pl = [[6, 3], [4, 6], [6, 2], [7, 5]]; for (let i = 0; i < 4; i++) await salva(`eventos/${id}/placares/${v}.${i >> 1}-${i % 2}`, { a: pl[i][0], b: pl[i][1] });
    await salva('eventos/' + id, { nome: 'Super 8 de exemplo', abertas: ['F-C'], data: hojeISO(), hora: '09:00', quadras: 2, dur: 20, games: 6, crit: 'v', valor: 0, pix: null, prazo: dataDe(hojeISO(), '09:00').getTime() - LIMITE, rods: {}, draws: { 'F-C': { v, p: ids, rod: 7 } } });
    vai(`e-${id}-quadras`); avisar('Pessoas inventadas, só para testar. Exclua em Editar evento.');
  },
  async exemploT() {
    avisar('Montando o exemplo…'); const id = novoId(), v = novoId(), pares = [['Ana', 'Bia'], ['Carla', 'Dani'], ['Elisa', 'Flávia'], ['Gabi', 'Helena'], ['Iara', 'Joana'], ['Karen', 'Laura'], ['Marina', 'Nina'], ['Olívia', 'Paula']], ids = pares.map(novoId);
    const cfg = { fmt: 'gm', tam: 4, adv: 2, ter: true }, draw = R.sortear(v, ids, cfg), pl = [[6, 3], [4, 6], [6, 2], [7, 5], [3, 6], [6, 1]];
    for (let i = 0; i < 8; i++) await salva(`eventos/${id}/inscritos/${ids[i]}`, { gen: 'F', cat: 'C', nome: `${pares[i].join(' / ')} (exemplo)`, n1: pares[i][0], n2: pares[i][1], pid: '', pid2: '', n: i + 1, pago: '' });
    for (const [i, j] of R.jogos(draw, {}).slice(0, 6).entries()) await salva(`eventos/${id}/placares/${j.k}`, { a: pl[i][0], b: pl[i][1] });
    await salva('eventos/' + id, { tipo: 'T', nome: 'Torneio de exemplo', abertas: ['F-C'], data: hojeISO(), hora: '09:00', quadras: 2, dur: 30, games: 6, crit: 'v', valor: 0, pix: null, prazo: dataDe(hojeISO(), '09:00').getTime() - LIMITE, rods: {}, draws: { 'F-C': draw }, ...cfg });
    vai(`e-${id}-quadras`); avisar('Duplas inventadas, só para testar. Exclua em Editar evento.');
  }
};
let ocupado = false;
async function roda(fn) { if (ocupado) return; ocupado = true; try { await fn(); } catch (e) { console.error(e); falha(e); } finally { ocupado = false; } }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const f = FAZ[b.dataset.a]; if (f && (ADM || LIVRE.has(b.dataset.a))) roda(() => f(b.dataset.x, b.dataset.y)); });
document.addEventListener('submit', e => { if (e.target.id === 'login') return; e.preventDefault(); const t = e.target.dataset.f; if (t) roda(() => ENVIA[t](dlg?.x)); });
document.addEventListener('input', e => { const er = $('#erro'); if (er) er.textContent = ''; if (e.target.id === 'busca') { busca = e.target.value; pinta(); } if (/^pid2?$/.test(e.target.id)) trocaPid(); if (/^(fmt|tam|adv)$/.test(e.target.id)) trocaFmt(); });
document.addEventListener('change', e => { if (e.target.dataset.foto !== undefined) return void escolheFoto(e.target); if (e.target.dataset.c === 'rod') { const r = +e.target.value, k = atual(); roda(() => grava(() => db.doc('eventos/' + ev.id).update({ rods: { [k]: r } }))); } });
setInterval(() => { confereAvisos(); if (ev && !enviando) preparaEnvio(); }, 20000);
setInterval(() => { if (rota.t === 'evento' && ev && sorteadas().length && ['quadras', 'jogos'].includes(rota.aba) && !document.hidden && !$('#c')?.contains(document.activeElement)) pinta(); }, 30000);

// Uma versão nova recarrega a página: devolve a janela aberta e o que estava digitado.
window.claude?.hot?.snapshot?.(() => dlg && !/confirma|Rank/.test(dlg.t) ? { ...dlg, id: ev?.id || null, vals: Object.fromEntries([...$('#dlg').querySelectorAll('input,select,textarea')].filter(e => e.id && !e.readOnly).map(e => [e.id, /radio|checkbox/.test(e.type) ? e.checked : e.value])) } : {});
const comeca = d => { if (d?.t) pendente = d; inicia().catch(e => { console.error(e); erroLeitura(); }); };
if (window.claude?.hot?.ready) window.claude.hot.ready(comeca); else comeca(window.claude?.hot?.data);
}
