'use strict';
/* ==========================================================================
   OK3D — Motor de Correos Transaccionales (Resend REST API, sin dependencias)
   Envía comprobante al comprador y alerta interna al administrador tras pago.
   ========================================================================== */
const ok3d = require('../../app.js');

const TIMEOUT_MS = 8000;

function mailerConfig() {
  const apiKey = process.env.RESEND_API_KEY || '';
  if (!apiKey) return null;
  return {
    apiKey: apiKey,
    from: process.env.EMAIL_FROM || 'OK3D <notificaciones@ok3d.cl>',
    adminTo: process.env.ADMIN_NOTIFICATION_EMAIL || 'ventas@ok3d.cl'
  };
}

async function sendResendEmail(cfg, payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + cfg.apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!res.ok) {
    throw new Error('RESEND_HTTP_' + res.status);
  }
  return res.json();
}

async function sendOrderPaidEmails(paidOrder) {
  const cfg = mailerConfig();
  if (!cfg || !paidOrder || !paidOrder.buyer) {
    return { sent: false, reason: 'MAILER_NO_CONFIGURADO' };
  }

  const ticketLabel = '#' + String(paidOrder.ticketNumber || 0).padStart(3, '0');
  const buyerName = ok3d.escapeHtml(paidOrder.buyer.name || 'Cliente OK3D');
  const buyerEmail = String(paidOrder.buyer.email || '');
  const buyerPhone = ok3d.escapeHtml(paidOrder.buyer.phone || 'No informado');
  const summary = ok3d.escapeHtml(paidOrder.summary || 'Compra Catálogo OK3D');
  const totalClp = '$' + Number(paidOrder.total || 0).toLocaleString('es-CL') + ' CLP';
  const ticketHash = ok3d.escapeHtml(paidOrder.ticketHash || paidOrder.code || '');
  const orderCode = ok3d.escapeHtml(paidOrder.code || '');

  const buyerHtml = [
    '<div style="font-family:Arial,sans-serif;background:#0a0e1a;color:#e2e8f0;padding:24px;border-radius:12px;">',
    '<h2 style="color:#14b8a6;margin:0 0 12px;">✅ ¡Gracias por tu compra en OK3D!</h2>',
    '<p>Hola <strong>' + buyerName + '</strong>, tu pago fue verificado correctamente.</p>',
    '<p><strong>Detalle:</strong> ' + summary + ' (' + totalClp + ')</p>',
    '<div style="background:#111827;border:1px solid #14b8a6;padding:16px;border-radius:8px;margin:16px 0;">',
    '<p style="margin:0 0 6px;font-size:12px;color:#94a3b8;">TU NÚMERO TICKET OFICIAL DEL SORTEO</p>',
    '<p style="margin:0;font-size:28px;font-weight:bold;color:#14b8a6;">' + ticketLabel + '</p>',
    '<p style="margin:8px 0 0;font-size:13px;">Código Verificador: <code>' + ticketHash + '</code> • Orden: <code>' + orderCode + '</code></p>',
    '</div>',
    '<p style="font-size:13px;color:#94a3b8;">Dudas o coordinación de despacho: WhatsApp oficial +56 9 6895 9553.</p>',
    '</div>'
  ].join('');

  const adminHtml = [
    '<div style="font-family:Arial,sans-serif;padding:16px;">',
    '<h3>💰 Nueva Venta Aprobada + Ticket ' + ticketLabel + '</h3>',
    '<ul>',
    '<li><strong>Orden:</strong> ' + orderCode + '</li>',
    '<li><strong>Cliente:</strong> ' + buyerName + '</li>',
    '<li><strong>Correo:</strong> ' + ok3d.escapeHtml(buyerEmail) + '</li>',
    '<li><strong>WhatsApp:</strong> ' + buyerPhone + '</li>',
    '<li><strong>Compra:</strong> ' + summary + ' (' + totalClp + ')</li>',
    '<li><strong>Ticket:</strong> ' + ticketLabel + ' (' + ticketHash + ')</li>',
    '</ul>',
    '</div>'
  ].join('');

  try {
    await Promise.all([
      sendResendEmail(cfg, {
        from: cfg.from,
        to: [buyerEmail],
        subject: '✅ Compra confirmada + Ticket ' + ticketLabel + ' — OK3D',
        html: buyerHtml
      }),
      sendResendEmail(cfg, {
        from: cfg.from,
        to: [cfg.adminTo],
        subject: '💰 [PAGO APROBADO + TICKET ' + ticketLabel + '] ' + (paidOrder.buyer.name || 'Cliente'),
        html: adminHtml
      })
    ]);
    return { sent: true };
  } catch (err) {
    console.error('[OK3D Mailer] Fallo al enviar correos:', err.message);
    return { sent: false, reason: 'MAILER_ERROR' };
  }
}

module.exports = {
  mailerConfig: mailerConfig,
  sendOrderPaidEmails: sendOrderPaidEmails
};
