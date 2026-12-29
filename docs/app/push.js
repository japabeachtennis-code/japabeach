// Avisos com o aplicativo fechado (Web Push). O texto sai daqui já cifrado: só o aparelho do atleta consegue ler.
// O navegador não pode falar direto com o serviço de avisos, então um script na conta Google do organizador repassa o pacote.
(function (root) {
  const C = globalThis.crypto.subtle, enc = new TextEncoder(), EC = { name: 'ECDH', namedCurve: 'P-256' }, ES = { name: 'ECDSA', namedCurve: 'P-256' };
  const junta = (...l) => { const r = new Uint8Array(l.reduce((t, x) => t + x.length, 0)); let o = 0; for (const x of l) { r.set(x, o); o += x.length; } return r; };
  const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
  const url64 = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const DONOS = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

  // Par de chaves que identifica quem envia. A pública vai para os atletas; a privada só os organizadores leem.
  async function chaves() {
    const k = await C.generateKey(ES, true, ['sign', 'verify']);
    return { pub: url64(new Uint8Array(await C.exportKey('raw', k.publicKey))), priv: JSON.stringify(await C.exportKey('jwk', k.privateKey)) };
  }
  async function assina(endereco, ch, site) {
    const jwk = JSON.parse(ch.priv), k = await C.importKey('jwk', { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d }, ES, false, ['sign']);
    const p = o => url64(enc.encode(JSON.stringify(o))), t = `${p({ typ: 'JWT', alg: 'ES256' })}.${p({ aud: new URL(endereco).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site })}`;
    return `vapid t=${t}.${url64(new Uint8Array(await C.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(t))))}, k=${ch.pub}`;
  }
  const hkdf = async (sal, ikm, info, n) => new Uint8Array(await C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, await C.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  // Cifra no padrão aes128gcm (RFC 8291).
  async function cifra(ap, texto) {
    const ua = de64(ap.p), meu = await C.generateKey(EC, true, ['deriveBits']), pub = new Uint8Array(await C.exportKey('raw', meu.publicKey));
    const ecdh = new Uint8Array(await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', ua, EC, false, []) }, meu.privateKey, 256));
    const ikm = await hkdf(de64(ap.a), ecdh, junta(enc.encode('WebPush: info\0'), ua, pub), 32), sal = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const k = await C.importKey('raw', await hkdf(sal, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(sal, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
    const c = new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv }, k, junta(enc.encode(texto), Uint8Array.of(2))));
    return junta(sal, Uint8Array.of(0, 0, 16, 0, pub.length), pub, c);
  }
  // ap: { u: endereço, p: chave pública, a: segredo } do aparelho. Devolve o pacote que o script repassa.
  const pacote = async (ap, ch, site, msg, ttl) => ({ u: ap.u, a: await assina(ap.u, ch, site), t: ttl, b: b64(await cifra(ap, JSON.stringify(msg))) });

  // Manda em grupos e devolve o código de resposta de cada um. Lança erro se o script não responder.
  async function manda(script, l) {
    const out = [];
    for (let i = 0; i < l.length; i += 40) {
      const parte = l.slice(i, i + 40), r = await fetch(script, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(parte), redirect: 'follow' }), c = await r.json();
      if (!Array.isArray(c) || c.length !== parte.length) throw new Error('resposta do script'); out.push(...c);
    }
    return out;
  }

  // O que vai colado no Google Apps Script. Só repassa para os serviços de aviso dos navegadores e não guarda nada.
  const SCRIPT = `// Japa Beach: repassa os avisos para o celular dos atletas.
function doPost(e) {
  var donos = ${DONOS};
  var pedidos = JSON.parse(e.postData.contents).slice(0, 40).map(function (p) {
    if (!donos.test(p.u)) throw new Error('Endereço não aceito');
    return {
      url: p.u, method: 'post', contentType: 'application/octet-stream', payload: Utilities.base64Decode(p.b),
      headers: { 'TTL': String(p.t), 'Urgency': 'high', 'Content-Encoding': 'aes128gcm', 'Authorization': p.a },
      muteHttpExceptions: true, followRedirects: false
    };
  });
  var codigos = UrlFetchApp.fetchAll(pedidos).map(function (r) { return r.getResponseCode(); });
  return ContentService.createTextOutput(JSON.stringify(codigos)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Japa Beach: o envio de avisos está ligado.'); }
`;
  const P = { chaves, pacote, manda, url64, de64, DONOS, SCRIPT };
  if (typeof module !== 'undefined') module.exports = P; else root.Push = P;
})(this);
