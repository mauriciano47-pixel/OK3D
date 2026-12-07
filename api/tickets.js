'use strict';
/* GET /api/tickets — Tablero público de tickets pagados (nombres enmascarados) */
const store = require('./_lib/store.js');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METODO_NO_PERMITIDO' });
  if (!store.kvConfig()) return res.status(503).json({ error: 'NO_CONFIGURADO' });
  try {
    const tickets = await store.listPublicTickets();
    res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=15');
    return res.status(200).json({ tickets: tickets });
  } catch (e) {
    return res.status(502).json({ error: 'ERROR_CONSULTA' });
  }
};
