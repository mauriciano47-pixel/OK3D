'use strict';
/* ==========================================================================
   OK3D — Persistencia de órdenes y tickets (Vercel KV / Upstash Redis REST)
   Sin dependencias: usa fetch nativo con timeout de 8 s.
   ========================================================================== */
const TIMEOUT_MS = 8000;

function kvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url, token: token } : null;
}

async function redis(command) {
  const cfg = kvConfig();
  if (!cfg) throw new Error('KV_NO_CONFIGURADO');
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error('KV_ERROR');
  return json.result;
}

async function saveOrder(order) {
  // Órdenes pendientes expiran a los 30 días
  await redis(['SET', 'ok3d:order:' + order.code, JSON.stringify(order), 'EX', 60 * 60 * 24 * 30]);
}

async function getOrder(code) {
  const raw = await redis(['GET', 'ok3d:order:' + code]);
  return raw ? JSON.parse(raw) : null;
}

/** Idempotente: si el webhook llega repetido, el ticket se asigna una sola vez. */
async function markPaidAndAssignTicket(order, paymentId, publicBuyer) {
  const locked = await redis(['SET', 'ok3d:paidlock:' + order.code, String(paymentId), 'NX']);
  if (locked === null) return { alreadyProcessed: true };

  const ticketNumber = await redis(['INCR', 'ok3d:ticket:counter']);
  const ticketHash = 'OK3D-' + order.code.slice(-6) + '-' + String(ticketNumber).padStart(3, '0');
  const paidOrder = Object.assign({}, order, {
    status: 'paid',
    paymentId: String(paymentId),
    ticketNumber: ticketNumber,
    ticketHash: ticketHash,
    paidAt: new Date().toISOString()
  });
  await redis(['SET', 'ok3d:order:' + order.code, JSON.stringify(paidOrder)]);
  await redis(['RPUSH', 'ok3d:tickets', JSON.stringify({
    number: ticketNumber,
    buyer: publicBuyer,
    product: order.summary + ' ($' + Number(order.total).toLocaleString('es-CL') + ')',
    hash: ticketHash
  })]);
  return { alreadyProcessed: false, order: paidOrder };
}

async function listPublicTickets() {
  const rows = await redis(['LRANGE', 'ok3d:tickets', 0, -1]);
  return (rows || []).map((r) => { try { return JSON.parse(r); } catch (e) { return null; } }).filter(Boolean);
}

async function registerManualTicket(opts) {
  const ticketNumber = await redis(['INCR', 'ok3d:ticket:counter']);
  const code = opts.code;
  const ticketHash = 'OK3D-' + code.slice(-6) + '-' + String(ticketNumber).padStart(3, '0');
  const record = {
    number: ticketNumber,
    buyer: opts.publicBuyer,
    product: opts.productDesc,
    hash: ticketHash
  };
  await redis(['RPUSH', 'ok3d:tickets', JSON.stringify(record)]);
  return {
    number: ticketNumber,
    buyer: opts.buyerName,
    publicBuyer: opts.publicBuyer,
    email: opts.buyerEmail,
    product: opts.productDesc,
    hash: ticketHash,
    code: code
  };
}

async function resetTicketsBoard() {
  await redis(['DEL', 'ok3d:tickets', 'ok3d:ticket:counter']);
}

module.exports = {
  kvConfig: kvConfig,
  saveOrder: saveOrder,
  getOrder: getOrder,
  markPaidAndAssignTicket: markPaidAndAssignTicket,
  listPublicTickets: listPublicTickets,
  registerManualTicket: registerManualTicket,
  resetTicketsBoard: resetTicketsBoard
};
