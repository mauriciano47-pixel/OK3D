'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const ok3d = require(path.join(ROOT, 'app.js'));

test('1. Escape XSS estricto neutraliza cargas HTML y scripts maliciosos', () => {
  const payload = '<img src=x onerror="alert(1)"><script>fetch(`//evil`)</script>';
  const escaped = ok3d.escapeHtml(payload);
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('"'), false);
  assert.equal(escaped.includes('`'), false);
});

test('2. Validador Zero-Trust de localStorage descarta registros corruptos o manipulados', () => {
  const input = [
    { number: 10, buyer: 'Ana S.', email: 'ana@ok3d.cl', phone: '+56911112222', product: 'Llavero', hash: 'OK3D-A1B2C3-010' },
    { number: -5, buyer: 'Malicioso', hash: 'OK3D-BAD-1' },
    { number: 11, buyer: 'Hacker', hash: '<script>alert(1)</script>' },
    { number: 10, buyer: 'Duplicado', product: 'Dup', hash: 'OK3D-FFFF00-010' },
    null,
    'invalid'
  ];
  const validated = ok3d.validateTicketList(input);
  assert.equal(validated.length, 1);
  assert.equal(validated[0].number, 10);
});

test('3. Entropía CSPRNG (crypto.getRandomValues) genera enteros en rango y códigos válidos', () => {
  for (let i = 0; i < 40; i++) {
    const idx = ok3d.getSecureRandomInt(25);
    assert.ok(Number.isInteger(idx) && idx >= 0 && idx < 25);
  }
  const orderCode = ok3d.generateSecureCode('OK3D-ORD');
  assert.match(orderCode, /^OK3D-ORD-[0-9A-F]{6}$/);

  const ticketCode = ok3d.generateSecureCode('OK3D', 42);
  assert.match(ticketCode, /^OK3D-[0-9A-F]{6}-042$/);
});

test('4. Verificación criptográfica SHA-256 con sal y comparación constant-time', async () => {
  const crypto = require('node:crypto');
  const syntheticSecret = 'ClaveSinteticaPrueba#2026';
  const expectedDigest = crypto
    .createHash('sha256')
    .update('OK3D-LATVERIA-2026:' + syntheticSecret)
    .digest('hex');
  const h1 = await ok3d.computeSaltedSha256(syntheticSecret);
  const h2 = await ok3d.computeSaltedSha256('ClaveIncorrecta');
  assert.equal(h1.length, 64);
  assert.equal(ok3d.timingSafeHexEqual(h1, expectedDigest), true);
  assert.equal(ok3d.timingSafeHexEqual(h1, h2), false);
});

test('5. Política Strict CSP y cero JS/CSS/handlers/Base64 inline en index.html', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), false, 'No debe existir <script> inline');
  assert.equal(/\bon[a-z]+\s*=/i.test(html), false, 'No deben existir atributos onclick/oninput inline');
  assert.equal(/\sstyle\s*=/i.test(html), false, 'No deben existir estilos inline');
  assert.equal(/data:image\//i.test(html), false, 'No deben existir imágenes Base64 embebidas');
  assert.equal(html.includes("'unsafe-inline'"), false, 'CSP no debe incluir unsafe-inline');
  assert.equal(html.includes('STAGING DEMO'), false, 'No debe mostrarse etiqueta STAGING DEMO en producción');
});

test('6. Estándar Form Shield en todos los inputs de correo y presencia de cabeceras DAST', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const emailInputs = html.match(/<input[^>]*type="email"[^>]*>/gi) || [];
  assert.equal(emailInputs.length, 3);
  emailInputs.forEach((tag) => {
    assert.ok(tag.includes('name="email"'), `Falta name="email" en ${tag}`);
    assert.ok(tag.includes('autocomplete="email"'), `Falta autocomplete="email" en ${tag}`);
    assert.ok(tag.includes('autocapitalize="none"'), `Falta autocapitalize="none" en ${tag}`);
  });

  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const hdrs = vercel.headers[0].headers.map((h) => h.key);
  ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']
    .forEach((required) => assert.ok(hdrs.includes(required), `Falta cabecera HTTP ${required} en vercel.json`));
});

test('7. Performance Budget (<800 KB) y cero Math.random() en app.js', () => {
  const appSource = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.equal(appSource.includes('Math.random'), false, 'Prohibido usar Math.random() en runtime');

  const assetsDir = path.join(ROOT, 'assets');
  const files = fs.readdirSync(assetsDir);
  assert.ok(files.length >= 21, 'Deben existir los activos WebP optimizados');
  for (const fname of files) {
    const st = fs.statSync(path.join(assetsDir, fname));
    assert.ok(st.size < 800 * 1024, `${fname} excede 800 KB (${st.size} bytes)`);
  }
  const htmlSize = fs.statSync(path.join(ROOT, 'index.html')).size;
  assert.ok(htmlSize < 150 * 1024, `index.html debe pesar <150 KB (actual: ${htmlSize})`);
});

test('8. Tablero continuo expande dinámicamente celdas por encima del boleto #100 en múltiplos de 10', () => {
  assert.equal(ok3d.computeBoardMaxCell([]), 100);
  assert.equal(ok3d.computeBoardMaxCell([{ number: 5 }]), 100);
  assert.equal(ok3d.computeBoardMaxCell([{ number: 100 }]), 100);
  assert.equal(ok3d.computeBoardMaxCell([{ number: 101 }]), 110);
  assert.equal(ok3d.computeBoardMaxCell([{ number: 125 }]), 130);
  assert.equal(ok3d.computeBoardMaxCell([{ number: 'invalid' }, null]), 100);
});

test('9. Toast flotante de carrito resume ítems/total y bases legales no exponen símbolos internos JS', () => {
  const single = ok3d.buildCartToastSummary([{ priceCLP: 2000 }], { shortName: 'Llavero Iron Man' });
  assert.equal(single.count, 1);
  assert.equal(single.total, 2000);
  assert.match(single.title, /Llavero Iron Man/);
  assert.match(single.sub, /1 artículo/);

  const multi = ok3d.buildCartToastSummary([{ priceCLP: 2000 }, { priceCLP: 5000 }], { shortName: 'Llavero <script>' });
  assert.equal(multi.count, 2);
  assert.equal(multi.total, 7000);
  assert.match(multi.sub, /2 artículos/);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="cart-toast"'), 'Debe existir #cart-toast en index.html');
  assert.ok(html.includes('id="checkout-panel"'), 'Debe existir #checkout-panel para navegación desde el toast');
  assert.equal(html.includes('runLiveWinnerDraw'), false, 'No deben exponerse nombres internos de funciones JS en #modal-legal');
});

test('10. Premio Doctor Doom no es comprable y tablero base no mezcla datos demo con KV', () => {
  assert.equal(ok3d.isPurchasableProduct('ok3d-doom'), false);
  assert.equal(ok3d.isPurchasableProduct('ok3d-001'), true);
  assert.equal(ok3d.isPurchasableProduct('inexistente'), false);
  assert.equal(Array.isArray(ok3d.DEFAULT_ASSIGNED), true);
  assert.equal(ok3d.DEFAULT_ASSIGNED.length, 0);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="lightbox-ticket-pill"'), 'Debe existir #lightbox-ticket-pill');
  assert.equal(/14 de diciembre/i.test(html), false, 'No deben quedar fechas vencidas del 14 de diciembre');
});
