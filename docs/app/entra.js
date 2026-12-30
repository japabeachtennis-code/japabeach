// Tela de entrada: login, conta nova e senha esquecida. Depois do login, carrega o aplicativo.
{
const $ = s => document.querySelector(s), N = window.Nuvem;
let modo = 'entrar', aberto = false;
const TX = { entrar: ['Entrar', 'Entrar', 'Entre para ver os eventos e se inscrever.'], criar: ['Criar conta', 'Criar conta', 'Comece pelo e-mail e pela senha. Na próxima tela você preenche o seu cadastro e pode colocar a sua foto.'], senha: ['Esqueci a senha', 'Enviar link', 'Digite o seu e-mail. Você recebe um link para criar uma senha nova.'] };
function mostra(m) {
  modo = m; const email = $('#lemail')?.value || '';
  $('#topo').innerHTML = '<div class="logo"><div class="in"><img src="logo.png" alt="Japa Beach e Bar" width="420" height="252"></div></div><div id="cena"></div>'; Cena.poe($('#cena'), m === 'criar' ? 'Vem jogar com a gente!' : m === 'senha' ? 'Calma, a gente resolve.' : 'Oi! Bora jogar?', true);
  $('#v').innerHTML = `<div class="in"><form id="login" class="login" novalidate><h2>${TX[m][0]}</h2><p>${TX[m][2]}</p>
    <label>E-mail<input id="lemail" type="email" autocomplete="email"></label>
    ${m === 'senha' ? '' : `<label>Senha<input id="lsenha" type="password" autocomplete="${m === 'criar' ? 'new-password' : 'current-password'}">${m === 'criar' ? '<small>Pelo menos 8 caracteres.</small>' : ''}</label>`}
    <p class="erro" id="lerro" role="alert"></p><button class="btn">${TX[m][1]}</button>
    <div class="lin">${m === 'entrar' ? '<button type="button" class="btn b" data-m="criar">Criar conta</button><button type="button" class="btn b" data-m="senha">Esqueci a senha</button>' : '<button type="button" class="btn b" data-m="entrar">Já tenho conta</button>'}</div></form></div>`;
  $('#lemail').value = email;
}
const ERROS = { 'auth/invalid-email': 'Confira o e-mail.', 'auth/missing-email': 'Digite o e-mail.', 'auth/missing-password': 'Digite a senha.', 'auth/email-already-in-use': 'Esse e-mail já tem conta. Toque em Já tenho conta.', 'auth/weak-password': 'Use uma senha com pelo menos 8 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.', 'auth/network-request-failed': 'Sem internet. Confira a conexão e tente de novo.' };
document.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) mostra(b.dataset.m); });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'login') return; e.preventDefault();
  const b = $('#login .btn'), email = $('#lemail').value.trim(), senha = $('#lsenha')?.value || ''; $('#lerro').textContent = '';
  if (modo === 'criar' && senha.length < 8) return void ($('#lerro').textContent = ERROS['auth/weak-password']);
  b.disabled = true;
  try {
    if (modo === 'senha') { await N.recuperar(email); mostra('entrar'); $('#aviso').textContent = 'Se esse e-mail tiver conta, o link chega em alguns minutos. Olhe também o spam.'; setTimeout(() => { $('#aviso').textContent = ''; }, 8000); }
    else await N[modo](email, senha);
  } catch (x) { const el = $('#lerro'); if (el) el.textContent = ERROS[x.code] || (modo === 'entrar' ? 'E-mail ou senha errados.' : 'Não deu certo. Tente de novo.'); }
  finally { b.disabled = false; }
});
N.escuta(u => {
  if (!u) { if (aberto) return location.reload(); return mostra('entrar'); }
  if (aberto) return; aberto = true; $('#v').innerHTML = '<p class="vazio">Carregando…</p>'; $('#topo').innerHTML = '';
  const s = document.createElement('script'); s.src = 'app.js?v=e1ff901a'; document.body.append(s);
});
}
