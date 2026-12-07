'use strict';
/* GET /api/order-status?ref=OK3D-ORD-XXXXXX — Estado público (sin datos personales) */
const pay = require('./_lib/payments.js');
const store = require('./_lib/store.js');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METODO_NO_PERMITIDO' });
  const ref = String((req.query && req.query.ref) || '');
  if (!pay.isValidOrderCode(ref)) return res.status(400).json({ error: 'REFERENCIA_INVALIDA' });
  if (!store.kvConfig()) return res.status(503).json({ error: 'NO_CONFIGURADO' });
  try {
    const order = await store.getOrder(ref);
    if (!order) return res.status(404).json({ error: 'ORDEN_NO_ENCONTRADA' });
    return res.status(200).json({
      code: order.code,
      status: order.status,
      summary: order.summary,
      total: order.total,
      ticketNumber: order.ticketNumber || null,
      ticketHash: order.ticketHash || null
    });
  } catch (e) {
    return res.status(502).json({ error: 'ERROR_CONSULTA' });
  }
};
