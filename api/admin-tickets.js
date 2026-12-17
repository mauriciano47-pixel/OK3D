'use strict';
/* POST /api/admin-tickets — Operaciones administrativas autenticadas por hash SHA-256 en Vercel KV */
const crypto = require('crypto');
const ok3d = require('../app.js');
const pay = require('./_lib/payments.js');
const store = require('./_lib/store.js');
const mailer = require('./_lib/mailer.js');

const ADMIN_SALT = 'OK3D-LATVERIA-2026:';

function verifyAdminPinHeader(pin) {
  const expected = String(process.env.ADMIN_ACCESS_HASH || '').trim().toLowerCase();
  if (!expected || expected.length !== 64) return { configured: false, ok: false };
  const cleanPin = String(pin || '').trim();
  if (!cleanPin) return { configured: true, ok: false };
  const digest = crypto.createHash('sha256').update(ADMIN_SALT + cleanPin).digest('hex');
  const a = Buffer.from(digest, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return { configured: true, ok: a.length === b.length && crypto.timingSafeEqual(a, b) };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METODO_NO_PERMITIDO' });
  }

  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  const pin = req.headers['x-admin-pin'] || body.pin || '';
  const auth = verifyAdminPinHeader(pin);

  if (!auth.configured) {
    return res.status(503).json({ error: 'ADMIN_NO_CONFIGURADO' });
  }
  if (!auth.ok) {
    return res.status(401).json({ error: 'NO_AUTORIZADO' });
  }
  if (!store.kvConfig()) {
    return res.status(503).json({ error: 'KV_NO_CONFIGURADO' });
  }

  const action = String(body.action || 'verify');
  try {
    if (action === 'verify') {
      return res.status(200).json({ ok: true, kvEnabled: true });
    }

    if (action === 'register') {
      const buyerName = ok3d.sanitizeText(body.buyerName, 80);
      const buyerEmail = ok3d.sanitizeText(body.buyerEmail, 120).toLowerCase();
      const productDesc = ok3d.sanitizeText(body.productDesc, 140) || 'Compra Directa Verificada';
      if (buyerName.length < 2 || !ok3d.validateEmailSyntax(buyerEmail)) {
        return res.status(400).json({ error: 'DATOS_COMPRADOR_INVALIDOS' });
      }
      const code = pay.generateOrderCode();
      const ticket = await store.registerManualTicket({
        code: code,
        buyerName: buyerName,
        publicBuyer: pay.maskBuyerName(buyerName),
        buyerEmail: buyerEmail,
        productDesc: productDesc
      });
      await mailer.sendOrderPaidEmails({
        code: code,
        buyer: { name: buyerName, email: buyerEmail, phone: 'Verificado Admin' },
        summary: productDesc,
        total: 0,
        ticketNumber: ticket.number,
        ticketHash: ticket.hash
      });
      return res.status(200).json({ ok: true, ticket: ticket });
    }

    if (action === 'reset') {
      await store.resetTicketsBoard();
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'ACCION_INVALIDA' });
  } catch (e) {
    console.error('[OK3D Admin API] Error:', e.message);
    return res.status(502).json({ error: 'ERROR_SERVIDOR' });
  }
};

function safeJson(s) {
  try { return JSON.parse(s); } catch (e) { return {}; }
}
