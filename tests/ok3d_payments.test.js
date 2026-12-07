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
