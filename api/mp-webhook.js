'use strict';
/* POST /api/mp-webhook — Notificaciones de Mercado Pago. Emite el ticket SOLO con pago aprobado y verificado. */
const pay = require('./_lib/payments.js');
const store = require('./_lib/store.js');
const mailer = require('./_lib/mailer.js');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'METODO_NO_PERMITIDO' });

  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  const query = req.query || {};
  const type = query.type || query.topic || body.type;
  const dataId = query['data.id'] || (body.data && body.data.id);

  if (type !== 'payment' || !dataId) return res.status(200).json({ ignored: true });

  // Firma: obligatoria si el secreto está configurado
  if (process.env.MP_WEBHOOK_SECRET) {
    const ok = pay.verifyMpSignature(req.headers['x-signature'], req.headers['x-request-id'], dataId, process.env.MP_WEBHOOK_SECRET);
    if (!ok) return res.status(401).json({ error: 'FIRMA_INVALIDA' });
  }
  if (!process.env.MP_ACCESS_TOKEN || !store.kvConfig()) return res.status(503).json({ error: 'NO_CONFIGURADO' });

  try {
    // Fuente de verdad: se consulta el pago directamente a la API de Mercado Pago
    const mpRes = await fetch('https://api.mercadopago.com/v1/payments/' + encodeURIComponent(String(dataId)), {
      headers: { Authorization: 'Bearer ' + process.env.MP_ACCESS_TOKEN },
      signal: AbortSignal.timeout(8000)
    });
    if (!mpRes.ok) return res.status(502).json({ error: 'CONSULTA_PAGO_FALLIDA' });
    const payment = await mpRes.json();

    const code = payment.external_reference;
    if (!pay.isValidOrderCode(code)) return res.status(200).json({ ignored: true });
    const order = await store.getOrder(code);
    if (!order) return res.status(200).json({ ignored: true });

    if (!pay.isPaymentValidForOrder(payment, order)) {
      return res.status(200).json({ status: payment.status || 'desconocido' });
    }

    const result = await store.markPaidAndAssignTicket(order, payment.id, pay.maskBuyerName(order.buyer.name));
    if (!result.alreadyProcessed && result.order) {
      await mailer.sendOrderPaidEmails(result.order);
    }
    return res.status(200).json({ ok: true, alreadyProcessed: result.alreadyProcessed });
  } catch (e) {
    console.error('[OK3D Webhook] Error', e.message);
    return res.status(500).json({ error: 'ERROR_INTERNO' }); // MP reintentará
  }
};

function safeJson(s) { try { return JSON.parse(s); } catch (e) { return {}; } }
