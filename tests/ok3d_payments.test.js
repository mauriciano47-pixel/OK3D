'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');

const pay = require(path.resolve(__dirname, '..', 'api', '_lib', 'payments.js'));

test('1. buildOrderFromCart recalcula precios en servidor y agrupa cantidades', () => {
  const order = pay.buildOrderFromCart(['ok3d-001', 'ok3d-001', 'ok3d-004']);
  assert.equal(order.total, 9000); // 2 x 2000 + 5000
  assert.equal(order.items.length, 2);
  assert.equal(order.items[0].quantity, 2);
});

test('2. buildOrderFromCart rechaza carrito vacío, IDs falsos y el premio Doctor Doom', () => {
  assert.throws(() => pay.buildOrderFromCart([]), /CARRITO_INVALIDO/);
  assert.throws(() => pay.buildOrderFromCart(['id-inventado']), /PRODUCTO_INVALIDO/);
  assert.throws(() => pay.buildOrderFromCart(['ok3d-doom']), /PRODUCTO_INVALIDO/);
});

test('3. validateBuyer valida nombre, correo y teléfono chileno', () => {
  const b = pay.validateBuyer({ name: '  Ana Soto ', email: 'ANA@OK3D.CL', phone: '+56 9 1234 5678' });
  assert.equal(b.name, 'Ana Soto');
  assert.equal(b.email, 'ana@ok3d.cl');
  assert.throws(() => pay.validateBuyer({ name: 'A', email: 'ana@ok3d.cl', phone: '+56912345678' }), /NOMBRE_INVALIDO/);
  assert.throws(() => pay.validateBuyer({ name: 'Ana', email: 'mal-correo', phone: '+56912345678' }), /EMAIL_INVALIDO/);
});

test('4. verifyMpSignature valida firma HMAC-SHA256 oficial de Mercado Pago', () => {
  const secret = 'secreto_prueba_mp';
  const dataId = '123456789';
  const reqId = 'req-abc-001';
  const ts = '1700000000';
  const manifest = `id:${dataId};request-id:${reqId};ts:${ts};`;
  const v1 = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  assert.equal(pay.verifyMpSignature(`ts=${ts},v1=${v1}`, reqId, dataId, secret), true);
  assert.equal(pay.verifyMpSignature(`ts=${ts},v1=${v1}`, reqId, dataId, 'otro_secreto'), false);
  assert.equal(pay.verifyMpSignature(`ts=${ts},v1=deadbeef`, reqId, dataId, secret), false);
});

test('5. isPaymentValidForOrder exige estado approved, referencia, moneda CLP y monto exacto', () => {
  const order = { code: 'OK3D-ORD-A1B2C3', total: 15000 };
  assert.equal(pay.isPaymentValidForOrder({
    status: 'approved', external_reference: 'OK3D-ORD-A1B2C3', currency_id: 'CLP', transaction_amount: 15000
  }, order), true);

  assert.equal(pay.isPaymentValidForOrder({
    status: 'pending', external_reference: 'OK3D-ORD-A1B2C3', currency_id: 'CLP', transaction_amount: 15000
  }, order), false);

  assert.equal(pay.isPaymentValidForOrder({
    status: 'approved', external_reference: 'OK3D-ORD-A1B2C3', currency_id: 'CLP', transaction_amount: 1
  }, order), false);

  assert.equal(pay.isPaymentValidForOrder({
    status: 'approved', external_reference: 'OK3D-ORD-FFFFFF', currency_id: 'CLP', transaction_amount: 15000
  }, order), false);
});

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[String(name).toLowerCase()] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

function signMpWebhook(dataId, requestId, ts, secret) {
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const v1 = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  return `ts=${ts},v1=${v1}`;
}

test('6. E2E flujo completo de pagos: preferencia, rechazo firma/monto adulterado, acreditación única y lectura pública sin PII', async () => {
  const createPreference = require(path.resolve(__dirname, '..', 'api', 'create-preference.js'));
  const mpWebhook = require(path.resolve(__dirname, '..', 'api', 'mp-webhook.js'));
  const orderStatus = require(path.resolve(__dirname, '..', 'api', 'order-status.js'));
  const ticketsHandler = require(path.resolve(__dirname, '..', 'api', 'tickets.js'));

  const prevFetch = global.fetch;
  const envKeys = [
    'MP_ACCESS_TOKEN',
    'MP_WEBHOOK_SECRET',
    'KV_REST_API_URL',
    'KV_REST_API_TOKEN',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN'
  ];
  const prevEnv = {};
  for (const k of envKeys) prevEnv[k] = process.env[k];

  const kvUrl = 'https://mock-upstash.example.test';
  const kvToken = 'mock-kv-token';
  const mpToken = 'mock-mp-access-token';
  const mpSecret = 'mock-mp-webhook-secret';

  const kvStore = new Map();
  const listStore = new Map();
  const mpPayments = new Map();
  let incrCalls = 0;

  try {
    process.env.KV_REST_API_URL = kvUrl;
    process.env.KV_REST_API_TOKEN = kvToken;
    process.env.MP_ACCESS_TOKEN = mpToken;
    process.env.MP_WEBHOOK_SECRET = mpSecret;

    global.fetch = async (url, options = {}) => {
      const target = String(url);

      // Mock Upstash Redis REST
      if (target === kvUrl) {
        const cmd = JSON.parse(options.body || '[]');
        const op = String(cmd[0] || '').toUpperCase();
        const key = String(cmd[1] || '');
        let result = null;

        if (op === 'SET') {
          const val = cmd[2];
          const flag = cmd[3] ? String(cmd[3]).toUpperCase() : null;
          if (flag === 'NX') {
            if (kvStore.has(key)) {
              result = null;
            } else {
              kvStore.set(key, String(val));
              result = 'OK';
            }
          } else {
            kvStore.set(key, String(val));
            result = 'OK';
          }
        } else if (op === 'GET') {
          result = kvStore.has(key) ? kvStore.get(key) : null;
        } else if (op === 'INCR') {
          incrCalls += 1;
          const next = (Number(kvStore.get(key)) || 0) + 1;
          kvStore.set(key, String(next));
          result = next;
        } else if (op === 'RPUSH') {
          const arr = listStore.get(key) || [];
          arr.push(String(cmd[2]));
          listStore.set(key, arr);
          result = arr.length;
        } else if (op === 'LRANGE') {
          const arr = listStore.get(key) || [];
          const start = Number(cmd[2]) || 0;
          const stop = Number(cmd[3]);
          result = stop === -1 ? arr.slice(start) : arr.slice(start, stop + 1);
        }

        return {
          ok: true,
          status: 200,
          async json() {
            return { result: result };
          }
        };
      }

      // Mock Mercado Pago Checkout Preferences
      if (target === 'https://api.mercadopago.com/checkout/preferences') {
        const payload = JSON.parse(options.body || '{}');
        return {
          ok: true,
          status: 201,
          async json() {
            return {
              id: 'pref-ok3d-test-001',
              init_point: 'https://www.mercadopago.cl/checkout/v1/redirect?pref_id=pref-ok3d-test-001&ref=' + payload.external_reference
            };
          }
        };
      }

      // Mock Mercado Pago Payments Lookup
      if (target.startsWith('https://api.mercadopago.com/v1/payments/')) {
        const paymentId = decodeURIComponent(target.slice('https://api.mercadopago.com/v1/payments/'.length));
        const payment = mpPayments.get(paymentId);
        if (!payment) {
          return { ok: false, status: 404, async json() { return { error: 'not_found' }; } };
        }
        return { ok: true, status: 200, async json() { return payment; } };
      }

      throw new Error('UNEXPECTED_FETCH_URL: ' + target);
    };

    // a) POST create-preference con ['ok3d-001', 'ok3d-004'] -> 200, orderCode válido e initPoint
    const prefRes = createMockRes();
    await createPreference({
      method: 'POST',
      body: {
        items: ['ok3d-001', 'ok3d-004'],
        buyer: { name: 'Camila Rojas', email: 'camila@ok3d.cl', phone: '+56 9 8765 4321' }
      }
    }, prefRes);

    assert.equal(prefRes.statusCode, 200);
    assert.ok(pay.isValidOrderCode(prefRes.body.orderCode));
    assert.match(prefRes.body.initPoint, /^https:\/\/www\.mercadopago\.cl\/checkout\//);
    const orderCode = prefRes.body.orderCode;

    // b) POST mp-webhook con firma x-signature inválida -> 401 FIRMA_INVALIDA
    const badSigRes = createMockRes();
    await mpWebhook({
      method: 'POST',
      query: { type: 'payment', 'data.id': '888001' },
      headers: { 'x-signature': 'ts=1700000000,v1=deadbeef', 'x-request-id': 'req-bad-1' },
      body: {}
    }, badSigRes);

    assert.equal(badSigRes.statusCode, 401);
    assert.equal(badSigRes.body.error, 'FIRMA_INVALIDA');

    // c) POST mp-webhook con firma válida pero monto adulterado ($1 en vez de $7.000) -> orden sigue pending y ticketNumber: null
    mpPayments.set('888001', {
      id: 888001,
      status: 'approved',
      external_reference: orderCode,
      currency_id: 'CLP',
      transaction_amount: 1
    });
    const tamperedSig = signMpWebhook('888001', 'req-tamper-1', '1700000001', mpSecret);
    const tamperedRes = createMockRes();
    await mpWebhook({
      method: 'POST',
      query: { type: 'payment', 'data.id': '888001' },
      headers: { 'x-signature': tamperedSig, 'x-request-id': 'req-tamper-1' },
      body: {}
    }, tamperedRes);

    assert.equal(tamperedRes.statusCode, 200);
    const pendingStatusRes = createMockRes();
    await orderStatus({ method: 'GET', query: { ref: orderCode } }, pendingStatusRes);
    assert.equal(pendingStatusRes.statusCode, 200);
    assert.equal(pendingStatusRes.body.status, 'pending');
    assert.equal(pendingStatusRes.body.ticketNumber, null);
    assert.equal(incrCalls, 0);

    // d) POST mp-webhook con firma válida y pago aprobado exacto (7000 CLP) -> 200, alreadyProcessed: false, incrementa ticket una vez
    mpPayments.set('888002', {
      id: 888002,
      status: 'approved',
      external_reference: orderCode,
      currency_id: 'CLP',
      transaction_amount: 7000
    });
    const validSig = signMpWebhook('888002', 'req-valid-1', '1700000002', mpSecret);
    const validRes = createMockRes();
    await mpWebhook({
      method: 'POST',
      query: { type: 'payment', 'data.id': '888002' },
      headers: { 'x-signature': validSig, 'x-request-id': 'req-valid-1' },
      body: {}
    }, validRes);

    assert.equal(validRes.statusCode, 200);
    assert.equal(validRes.body.ok, true);
    assert.equal(validRes.body.alreadyProcessed, false);
    assert.equal(incrCalls, 1);

    // e) Reintento duplicado del mismo webhook -> 200, alreadyProcessed: true, no duplica ticket
    const dupRes = createMockRes();
    await mpWebhook({
      method: 'POST',
      query: { type: 'payment', 'data.id': '888002' },
      headers: { 'x-signature': validSig, 'x-request-id': 'req-valid-1' },
      body: {}
    }, dupRes);

    assert.equal(dupRes.statusCode, 200);
    assert.equal(dupRes.body.ok, true);
    assert.equal(dupRes.body.alreadyProcessed, true);
    assert.equal(incrCalls, 1);

    // f) GET order-status -> status: 'paid', ticketNumber, ticketHash, sin PII; GET tickets -> comprador enmascarado ("Camila R.")
    const paidStatusRes = createMockRes();
    await orderStatus({ method: 'GET', query: { ref: orderCode } }, paidStatusRes);

    assert.equal(paidStatusRes.statusCode, 200);
    assert.equal(paidStatusRes.body.code, orderCode);
    assert.equal(paidStatusRes.body.status, 'paid');
    assert.equal(paidStatusRes.body.ticketNumber, 1);
    assert.equal(paidStatusRes.body.ticketHash, 'OK3D-' + orderCode.slice(-6) + '-001');
    assert.equal(Object.prototype.hasOwnProperty.call(paidStatusRes.body, 'email'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(paidStatusRes.body, 'phone'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(paidStatusRes.body, 'buyer'), false);

    const ticketsRes = createMockRes();
    await ticketsHandler({ method: 'GET' }, ticketsRes);

    assert.equal(ticketsRes.statusCode, 200);
    assert.equal(ticketsRes.body.tickets.length, 1);
    assert.equal(ticketsRes.body.tickets[0].number, 1);
    assert.equal(ticketsRes.body.tickets[0].buyer, 'Camila R.');
    assert.equal(ticketsRes.body.tickets[0].hash, paidStatusRes.body.ticketHash);
  } finally {
    global.fetch = prevFetch;
    for (const k of envKeys) {
      if (prevEnv[k] === undefined) delete process.env[k];
      else process.env[k] = prevEnv[k];
    }
  }
});

test('7. mailer.js omite envío sin API key y envía comprobantes comprador/admin con XSS escapado', async () => {
  const mailer = require(path.resolve(__dirname, '..', 'api', '_lib', 'mailer.js'));
  const prevKey = process.env.RESEND_API_KEY;
  const prevFetch = global.fetch;
  const sentPayloads = [];

  try {
    delete process.env.RESEND_API_KEY;
    const skipped = await mailer.sendOrderPaidEmails({
      code: 'OK3D-ORD-112233',
      buyer: { name: 'Ana', email: 'ana@ok3d.cl', phone: '+56911112222' },
      summary: 'Llavero',
      total: 2000,
      ticketNumber: 1,
      ticketHash: 'OK3D-112233-001'
    });
    assert.equal(skipped.sent, false);
    assert.equal(skipped.reason, 'MAILER_NO_CONFIGURADO');

    process.env.RESEND_API_KEY = 're_test_mock_key';
    global.fetch = async (url, options = {}) => {
      assert.equal(url, 'https://api.resend.com/emails');
      sentPayloads.push(JSON.parse(options.body));
      return { ok: true, status: 200, async json() { return { id: 'mail_1' }; } };
    };

    const okRes = await mailer.sendOrderPaidEmails({
      code: 'OK3D-ORD-112233',
      buyer: { name: 'Ana <script>', email: 'ana@ok3d.cl', phone: '+56911112222' },
      summary: 'Llavero Cobresal',
      total: 2000,
      ticketNumber: 7,
      ticketHash: 'OK3D-112233-007'
    });
    assert.equal(okRes.sent, true);
    assert.equal(sentPayloads.length, 2);
    assert.equal(sentPayloads[0].to[0], 'ana@ok3d.cl');
    assert.equal(sentPayloads[0].html.includes('<script>'), false);
    assert.ok(sentPayloads[0].html.includes('#007'));
  } finally {
    global.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevKey;
  }
});

test('8. admin-tickets.js exige ADMIN_ACCESS_HASH, rechaza PIN inválido y registra/reinicia tickets en KV', async () => {
  const adminHandler = require(path.resolve(__dirname, '..', 'api', 'admin-tickets.js'));
  const prevFetch = global.fetch;
  const envKeys = ['ADMIN_ACCESS_HASH', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'RESEND_API_KEY'];
  const prevEnv = {};
  for (const k of envKeys) prevEnv[k] = process.env[k];

  const kvUrl = 'https://mock-upstash-admin.example.test';
  const kvStore = new Map();
  const listStore = new Map();
  const testPin = 'AdminTestPin#99';
  const testHash = crypto.createHash('sha256').update('OK3D-LATVERIA-2026:' + testPin).digest('hex');

  try {
    delete process.env.ADMIN_ACCESS_HASH;
    delete process.env.RESEND_API_KEY;
    const unconfRes = createMockRes();
    await adminHandler({ method: 'POST', headers: {}, body: { action: 'verify' } }, unconfRes);
    assert.equal(unconfRes.statusCode, 503);

    process.env.ADMIN_ACCESS_HASH = testHash;
    process.env.KV_REST_API_URL = kvUrl;
    process.env.KV_REST_API_TOKEN = 'mock-kv-admin';

    global.fetch = async (url, options = {}) => {
      assert.equal(url, kvUrl);
      const cmd = JSON.parse(options.body || '[]');
      const op = String(cmd[0] || '').toUpperCase();
      const key = String(cmd[1] || '');
      let result = null;
      if (op === 'INCR') {
        const next = (Number(kvStore.get(key)) || 0) + 1;
        kvStore.set(key, String(next));
        result = next;
      } else if (op === 'RPUSH') {
        const arr = listStore.get(key) || [];
        arr.push(String(cmd[2]));
        listStore.set(key, arr);
        result = arr.length;
      } else if (op === 'DEL') {
        for (let i = 1; i < cmd.length; i++) {
          kvStore.delete(String(cmd[i]));
          listStore.delete(String(cmd[i]));
        }
        result = 1;
      }
      return { ok: true, status: 200, async json() { return { result: result }; } };
    };

    const badPinRes = createMockRes();
    await adminHandler({ method: 'POST', headers: { 'x-admin-pin': 'wrong' }, body: { action: 'verify' } }, badPinRes);
    assert.equal(badPinRes.statusCode, 401);

    const regRes = createMockRes();
    await adminHandler({
      method: 'POST',
      headers: { 'x-admin-pin': testPin },
      body: { action: 'register', buyerName: 'Matias Soto', buyerEmail: 'matias@ok3d.cl', productDesc: 'Pantera Rosa ($15.000)' }
    }, regRes);
    assert.equal(regRes.statusCode, 200);
    assert.equal(regRes.body.ok, true);
    assert.equal(regRes.body.ticket.number, 1);
    assert.equal(listStore.get('ok3d:tickets').length, 1);

    const resetRes = createMockRes();
    await adminHandler({
      method: 'POST',
      headers: { 'x-admin-pin': testPin },
      body: { action: 'reset' }
    }, resetRes);
    assert.equal(resetRes.statusCode, 200);
    assert.equal(listStore.has('ok3d:tickets'), false);
  } finally {
    global.fetch = prevFetch;
    for (const k of envKeys) {
      if (prevEnv[k] === undefined) delete process.env[k];
      else process.env[k] = prevEnv[k];
    }
  }
});
