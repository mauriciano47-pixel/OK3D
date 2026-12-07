'use strict';
/* POST /api/create-preference — Crea la orden y el link de pago de Mercado Pago Checkout Pro */
const pay = require('./_lib/payments.js');
const store = require('./_lib/store.js');

const SITE_URL = (process.env.SITE_URL || 'https://ok3d.cl').replace(/\/+$/, '');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METODO_NO_PERMITIDO' });
  }
  if (!process.env.MP_ACCESS_TOKEN || !store.kvConfig()) {
    return res.status(503).json({ error: 'PASARELA_NO_CONFIGURADA' });
  }

  let order;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const cart = pay.buildOrderFromCart(body.items);
    const buyer = pay.validateBuyer(body.buyer);
    order = {
      code: pay.generateOrderCode(),
      status: 'pending',
      buyer: buyer,
      items: cart.items,
      summary: cart.summary,
      total: cart.total,
      createdAt: new Date().toISOString()
    };
  } catch (e) {
    return res.status(400).json({ error: e.message || 'SOLICITUD_INVALIDA' });
  }

  try {
    await store.saveOrder(order);

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.MP_ACCESS_TOKEN,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': order.code
      },
      body: JSON.stringify({
        items: order.items.map((l) => ({ id: l.id, title: l.title, quantity: l.quantity, unit_price: l.unit_price, currency_id: 'CLP' })),
        payer: { name: order.buyer.name, email: order.buyer.email },
        external_reference: order.code,
        statement_descriptor: 'OK3D',
        notification_url: SITE_URL + '/api/mp-webhook',
        back_urls: {
          success: SITE_URL + '/?pago=exito&ref=' + order.code,
          pending: SITE_URL + '/?pago=pendiente&ref=' + order.code,
          failure: SITE_URL + '/?pago=fallido&ref=' + order.code
        },
        auto_return: 'approved'
      }),
      signal: AbortSignal.timeout(8000)
    });
    const pref = await mpRes.json();
    if (!mpRes.ok || !pref.init_point) {
      console.error('[OK3D MP] Error creando preferencia', mpRes.status);
      return res.status(502).json({ error: 'PASARELA_ERROR' });
    }
    return res.status(200).json({ orderCode: order.code, initPoint: pref.init_point });
  } catch (e) {
    console.error('[OK3D MP] Fallo de red/KV', e.message);
    return res.status(502).json({ error: 'PASARELA_ERROR' });
  }
};
