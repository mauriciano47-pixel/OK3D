'use strict';
/* ==========================================================================
   OK3D — Núcleo de Pagos (lógica pura, testeable sin red)
   Fuente única de precios: CATALOG de app.js (validación en servidor).
   ========================================================================== */
const crypto = require('crypto');
const ok3d = require('../../app.js');

const MAX_ITEMS = 30;
const NON_PURCHASABLE = new Set(['ok3d-doom']); // Premio del sorteo: no se vende
const ORDER_CODE_RE = /^OK3D-ORD-[0-9A-F]{6}$/;

function buildOrderFromCart(ids) {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_ITEMS) {
    throw new Error('CARRITO_INVALIDO');
  }
  const lines = new Map();
  for (const rawId of ids) {
    const id = String(rawId || '');
    const product = ok3d.CATALOG.find((p) => p.id === id);
    if (!product || NON_PURCHASABLE.has(id)) throw new Error('PRODUCTO_INVALIDO');
    const line = lines.get(id) || { id: id, title: product.shortName, unit_price: product.priceCLP, quantity: 0 };
    line.quantity += 1;
    lines.set(id, line);
  }
  const items = Array.from(lines.values());
  const total = items.reduce((acc, l) => acc + l.unit_price * l.quantity, 0);
  const summary = items.map((l) => (l.quantity > 1 ? l.quantity + 'x ' : '') + l.title).join(', ');
  return { items: items, total: total, summary: summary };
}

function validateBuyer(buyer) {
  const b = buyer || {};
  const name = ok3d.sanitizeText(b.name, 80);
  const email = ok3d.sanitizeText(b.email, 120).toLowerCase();
  const phone = ok3d.sanitizeText(b.phone, 32);
  if (name.length < 2) throw new Error('NOMBRE_INVALIDO');
  if (!ok3d.validateEmailSyntax(email)) throw new Error('EMAIL_INVALIDO');
  if (!ok3d.validatePhoneSyntax(phone)) throw new Error('TELEFONO_INVALIDO');
  return { name: name, email: email, phone: phone };
}

function generateOrderCode() {
  return 'OK3D-ORD-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

function isValidOrderCode(code) {
  return typeof code === 'string' && ORDER_CODE_RE.test(code);
}

/**
 * Verifica la cabecera x-signature de Mercado Pago.
 * Manifest oficial: "id:{data.id};request-id:{x-request-id};ts:{ts};"
 */
function verifyMpSignature(xSignature, xRequestId, dataId, secret) {
  if (!xSignature || !secret || !dataId) return false;
  const parts = {};
  String(xSignature).split(',').forEach((seg) => {
    const idx = seg.indexOf('=');
    if (idx > 0) parts[seg.slice(0, idx).trim()] = seg.slice(idx + 1).trim();
  });
  if (!parts.ts || !parts.v1) return false;
  const id = /^[a-z0-9]+$/i.test(String(dataId)) ? String(dataId).toLowerCase() : String(dataId);
  let manifest = 'id:' + id + ';';
  if (xRequestId) manifest += 'request-id:' + xRequestId + ';';
  manifest += 'ts:' + parts.ts + ';';
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(parts.v1), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** El pago solo acredita si coincide referencia, monto y moneda con la orden guardada. */
function isPaymentValidForOrder(payment, order) {
  if (!payment || !order) return false;
  return payment.status === 'approved'
    && payment.external_reference === order.code
    && payment.currency_id === 'CLP'
    && Number(payment.transaction_amount) === Number(order.total);
}

function maskBuyerName(name) {
  const parts = ok3d.sanitizeText(name, 80).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Cliente';
  return parts[0] + (parts[1] ? ' ' + parts[1].charAt(0).toUpperCase() + '.' : '');
}

module.exports = {
  buildOrderFromCart: buildOrderFromCart,
  validateBuyer: validateBuyer,
  generateOrderCode: generateOrderCode,
  isValidOrderCode: isValidOrderCode,
  verifyMpSignature: verifyMpSignature,
  isPaymentValidForOrder: isPaymentValidForOrder,
  maskBuyerName: maskBuyerName
};
