/* ==========================================================================
   OK3D — 3D Imprimiendo Soluciones (Hardened Client Runtime v1.4.2)
   Estándares: OWASP ASVS (Zero-XSS / Strict CSP), CSPRNG (crypto.getRandomValues),
   Zero-Trust Storage Contracts, Form Shield & Protected Admin Gate.
   ========================================================================== */
(function (root) {
  'use strict';

  const CATALOG = [
    { id: 'ok3d-doom', sku: 'OK3D-FIG-DOOM-PREMIO', name: 'Estatua Gran Premio Doctor Doom 3D (Avengers: Doomsday)', shortName: 'Doctor Doom 35 cm', category: 'Figuras & Esculturas', priceCLP: 65000, dimensions: '35 cm', description: 'Estatua coleccionable oficial de Victor Von Doom (Avengers: Doomsday). Impresión 3D multipart de alta fidelidad sin requerir AMS, con túnica verde texturizada y armadura metálica.', featured: true, imageFile: 'assets/doctor_doom_prize_web.webp', waCatalogUrl: 'https://wa.me/56968959553?text=Hola%20OK3D!%20Quiero%20consultar%20sobre%20el%20sorteo%20de%20la%20Estatua%20de%20Doctor%20Doom' },
    { id: 'ok3d-001', sku: 'OK3D-LLAV-2K-L1', name: 'Llaveros $2.000 (lista 1) — Diseño Cobresal', shortName: 'Llavero Cobresal', category: 'Llaveros $2.000', priceCLP: 2000, dimensions: 'Estándar Llavero', description: '$2.000 pesos cada llavero. Diseño especial Club Deportes Cobresal con casco minero y balón en relieve 3D multicolor.', featured: true, imageFile: 'assets/ok3d-001.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-002', sku: 'OK3D-LLAV-2K-L2', name: 'Llaveros $2.000 (lista 2) — Disco Gym No Pain No Gain', shortName: 'Llavero Disco Gym', category: 'Llaveros $2.000', priceCLP: 2000, dimensions: 'Estándar Llavero', description: '$2.000 pesos cada llavero. Modelo disco de pesas fitness NO PAIN NO GAIN impreso en 3D bicolor.', featured: false, imageFile: 'assets/ok3d-002.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-003', sku: 'OK3D-LLAV-2K-L3', name: 'Llaveros $2.000 (lista 3) — Snoopy Articulado', shortName: 'Llavero Snoopy Articulado', category: 'Llaveros $2.000', priceCLP: 2000, dimensions: 'Articulado Mini', description: '$2.000 pesos cada llavero. Llavero articulado impreso en 3D diseño Snoopy.', featured: false, imageFile: 'assets/ok3d-003.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-004', sku: 'OK3D-LLAV-5K-01', name: 'Llaveros $5.000 — Gengar 3D', shortName: 'Llavero Gengar 3D', category: 'Llaveros $5.000', priceCLP: 5000, dimensions: 'Volumétrico 3D', description: 'Llavero en 3D volumétrico de alta densidad ($5.000 CLP). Diseño Gengar multicolor.', featured: true, imageFile: 'assets/ok3d-004.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-005', sku: 'OK3D-FIG-LULU30', name: 'Pequeña Lulu 30 cm.', shortName: 'Pequeña Lulú 30 cm', category: 'Figuras & Esculturas', priceCLP: 45000, dimensions: '30 cm', description: 'Pequeña Lulu 30 cm, $45.000. Figura coleccionable de gran formato impresa en 3D.', featured: true, imageFile: 'assets/ok3d-005.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-006', sku: 'OK3D-ESC-PORTA15', name: 'Portalapices 3D', shortName: 'Portalápices 3D 15 cm', category: 'Lámparas & Deco', priceCLP: 5000, dimensions: '15 cm', description: 'Portalapices 3D de 15 cm personalizable con nombre (ej. Profesora / Tía / Oficina).', featured: false, imageFile: 'assets/ok3d-006.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-007', sku: 'OK3D-FIG-PEPA45', name: 'Perrita Pepa 3D', shortName: 'Perrita Pepa 3D 45 cm', category: 'Figuras & Esculturas', priceCLP: 35000, dimensions: '45 cm', description: 'Perrita Pepa 3D de 45 cm. Escultura de gran tamaño y alto detalle.', featured: true, imageFile: 'assets/ok3d-007.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-008', sku: 'OK3D-FIG-PANTERA25', name: 'Pantera Rosa', shortName: 'Pantera Rosa 25 cm', category: 'Figuras & Esculturas', priceCLP: 15000, dimensions: '25 cm', description: 'Pantera Rosa de 25 cm en $15.000. Figura decorativa clásica impresa a color.', featured: false, imageFile: 'assets/ok3d-008.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-009', sku: 'OK3D-BUS-BIG15', name: 'Notorius Big', shortName: 'Busto Notorious B.I.G. 15 cm', category: 'Figuras & Esculturas', priceCLP: 10000, dimensions: '15 cm', description: 'Notorius Big de 15 cm en $10.000. Busto de colección con acabado metálico/dorado.', featured: false, imageFile: 'assets/ok3d-009.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-010', sku: 'OK3D-BUS-FREDDIE15', name: 'Freddie Mercury', shortName: 'Busto Freddie Mercury 15 cm', category: 'Figuras & Esculturas', priceCLP: 10000, dimensions: '15 cm', description: 'Freddie Mercury de 15 cm en $10.000. Busto escultórico de alta definición.', featured: false, imageFile: 'assets/ok3d-010.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-011', sku: 'OK3D-PER-FAMILIA20', name: 'Escultura Familiar.', shortName: 'Escultura Familiar 20 cm', category: 'Personalizados a Pedido', priceCLP: 20000, dimensions: '20 cm', description: 'Escultura Familiar de 20cm en $20.000. Modelada e impresa en 3D a partir de una foto familiar o idea.', featured: true, imageFile: 'assets/ok3d-011.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-012', sku: 'OK3D-BUS-C3PO15', name: 'C-3PO', shortName: 'Busto C-3PO 15 cm', category: 'Figuras & Esculturas', priceCLP: 10000, dimensions: '15 cm', description: 'C-3PO de 15 cm en $10.000. Busto Star Wars con acabado bronce/dorado.', featured: false, imageFile: 'assets/ok3d-012.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-013', sku: 'OK3D-FIG-TMNT15', name: 'Tortuga ninja 15 cm.', shortName: 'Tortuga Ninja 15 cm', category: 'Figuras & Esculturas', priceCLP: 10000, dimensions: '15 cm', description: 'Tortuga ninja 15 cm en pose de acción multicolor ($10.000 CLP).', featured: false, imageFile: 'assets/ok3d-013.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-014', sku: 'OK3D-LAMP-CHAMP20', name: 'Lampara Champiñon Colores', shortName: 'Lámpara Champiñón 25 cm', category: 'Lámparas & Deco', priceCLP: 20000, dimensions: '25 cm', description: 'Lampara champiñon de colores $20.000 (25 cm). Diseño orgánico estriado disponible en varios colores.', featured: true, imageFile: 'assets/ok3d-014.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-015', sku: 'OK3D-LAMP-CONO10', name: 'Lampara Cono Colores', shortName: 'Lámpara Cono 25 cm', category: 'Lámparas & Deco', priceCLP: 10000, dimensions: '25 cm', description: 'Lampara cono de colores (25 cm). Diseño moderno minimalista para escritorio o velador.', featured: false, imageFile: 'assets/ok3d-015.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-016', sku: 'OK3D-LAMP-COLOR20', name: 'Lamparas de Colores', shortName: 'Lámpara Espiral Colores', category: 'Lámparas & Deco', priceCLP: 20000, dimensions: 'Estándar', description: 'Lamparas de colores $20.000 c/u. Difusor geométrico torcido impreso en 3D.', featured: false, imageFile: 'assets/ok3d-016.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-017', sku: 'OK3D-DECO-TRIO5', name: 'Trio Portavela', shortName: 'Trío Portavelas 3D', category: 'Lámparas & Deco', priceCLP: 5000, dimensions: 'Set x3', description: 'Trio portavela decorativo texturizado en gama de colores ($5.000 CLP el set).', featured: false, imageFile: 'assets/ok3d-017.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-018', sku: 'OK3D-DECO-VELA2', name: 'Portavela de Colores', shortName: 'Portavela de Colores', category: 'Lámparas & Deco', priceCLP: 2000, dimensions: 'Individual', description: 'Portavela de colores, $2.000 c/u. Diseño de aletas concéntricas.', featured: false, imageFile: 'assets/ok3d-018.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-019', sku: 'OK3D-ESC-ZACA15', name: 'Zacapuntas 15 cm.', shortName: 'Sacapuntas Gigante 15 cm', category: 'Lámparas & Deco', priceCLP: 10000, dimensions: '15 cm', description: 'Zacapuntas de 15 cm, colores $10.000. Organizador de escritorio a escala gigante.', featured: false, imageFile: 'assets/ok3d-019.webp', waCatalogUrl: 'https://wa.me/c/56968959553' },
    { id: 'ok3d-020', sku: 'OK3D-FIG-SILV30', name: 'Silvestre', shortName: 'Gato Silvestre 30 cm', category: 'Figuras & Esculturas', priceCLP: 25000, dimensions: '30 cm', description: 'Silvestre de 30 cm ($25.000 CLP). Figura clásica Looney Tunes impresa en 3D a todo color.', featured: true, imageFile: 'assets/ok3d-020.webp', waCatalogUrl: 'https://wa.me/c/56968959553' }
  ];

  const STORAGE_KEY = 'ok3d_assigned_tickets_v1';
  const WA_BUSINESS_NUMBER = '56968959553';
  const ADMIN_SALT = 'OK3D-LATVERIA-2026:';
  const ADMIN_EXPECTED_SHA256 = '44b183a3e9a298078f713382334bd4515dc868f71385ab55e409e76b25e74ee0';
  const MAX_ADMIN_ATTEMPTS = 5;

  const DEFAULT_ASSIGNED = [];

  let cart = [];
  let assignedTickets = [];
  let currentLightboxIdx = 0;
  let adminAuthorized = false;
  let activeAdminPin = '';
  let failedAdminAttempts = 0;
  let adminLockUntil = 0;
  let activeCategory = 'Todos';
  let activeSearchTerm = '';

  // =========================================================================
  // 1. UTILIDADES DE SEGURIDAD (XSS, CONTRATOS ZERO-TRUST & CSPRNG)
  // =========================================================================

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');
  }

  function sanitizeText(value, maxLen) {
    const clean = String(value == null ? '' : value)
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim();
    return clean.slice(0, maxLen || 140);
  }

  function maskEmailForPublic(email) {
    const clean = sanitizeText(email, 120);
    const parts = clean.split('@');
    if (parts.length !== 2 || !parts[0]) return '***';
    return parts[0].charAt(0) + '***@' + parts[1];
  }

  function validateEmailSyntax(email) {
    const clean = sanitizeText(email, 120).toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
  }

  function validatePhoneSyntax(phone) {
    const clean = sanitizeText(phone, 32);
    return clean.length >= 8 && /^[+0-9()\-\s]+$/.test(clean);
  }

  function sanitizeTicketRecord(item) {
    if (!item || typeof item !== 'object') return null;
    const num = Number(item.number);
    if (!Number.isInteger(num) || num < 1 || num > 999999) return null;
    const buyer = sanitizeText(item.buyer, 80);
    const product = sanitizeText(item.product, 160);
    const hash = sanitizeText(item.hash, 32);
    if (!buyer || !product || !/^OK3D-[A-Z0-9-]{4,24}$/.test(hash)) return null;
    return {
      number: num,
      buyer: buyer,
      email: sanitizeText(item.email || 'protegido@ok3d.cl', 120),
      phone: sanitizeText(item.phone || 'Verificado', 32),
      product: product,
      hash: hash
    };
  }

  function validateTicketList(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const clean = sanitizeTicketRecord(list[i]);
      if (clean && !seen.has(clean.number)) {
        seen.add(clean.number);
        out.push(clean);
      }
    }
    return out;
  }

  function getCryptoProvider() {
    if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
      return globalThis.crypto;
    }
    return null;
  }

  function getSecureRandomInt(maxExclusive) {
    const limit = Number(maxExclusive);
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new RangeError('maxExclusive debe ser un entero positivo');
    }
    if (limit === 1) return 0;
    const cryptoObj = getCryptoProvider();
    if (!cryptoObj) {
      throw new Error('CSPRNG no disponible en este entorno');
    }
    const maxUint32 = 0x100000000;
    const threshold = maxUint32 - (maxUint32 % limit);
    const buf = new Uint32Array(1);
    let rand = 0;
    do {
      cryptoObj.getRandomValues(buf);
      rand = buf[0];
    } while (rand >= threshold);
    return rand % limit;
  }

  function generateSecureCode(prefix, suffixNum) {
    const cryptoObj = getCryptoProvider();
    if (!cryptoObj) {
      throw new Error('CSPRNG no disponible para generar código verificador');
    }
    const bytes = new Uint8Array(4);
    cryptoObj.getRandomValues(bytes);
    const hexToken = Array.from(bytes, function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('').toUpperCase().slice(0, 6);
    const suffix = suffixNum != null ? '-' + String(suffixNum).padStart(3, '0') : '';
    return prefix + '-' + hexToken + suffix;
  }

  async function computeSaltedSha256(secretText) {
    const payload = ADMIN_SALT + String(secretText || '');
    const subtle = typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle;
    if (subtle && typeof TextEncoder !== 'undefined') {
      const encoded = new TextEncoder().encode(payload);
      const digest = await subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest), function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }
    if (typeof require === 'function') {
      const nodeCrypto = require('crypto');
      return nodeCrypto.createHash('sha256').update(payload).digest('hex');
    }
    throw new Error('SHA-256 SubtleCrypto no disponible');
  }

  function timingSafeHexEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  // =========================================================================
  // 2. PERSISTENCIA LOCAL SEGURA (LOCALSTORAGE)
  // =========================================================================

  function loadPersistedTickets() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const validated = validateTicketList(parsed);
          if (validated.length > 0) return validated;
        }
      }
    } catch (e) {
      console.warn('[OK3D Storage] Datos inválidos descartados; restaurando catálogo base.');
    }
    return DEFAULT_ASSIGNED.slice();
  }

  function savePersistedTickets() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(assignedTickets));
      }
    } catch (e) {
      console.warn('[OK3D Storage] No se pudo guardar en localStorage.');
    }
  }

  // =========================================================================
  // 3. NAVEGACIÓN, CATÁLOGO Y RENDERIZADO SEGURO DEL DOM
  // =========================================================================

  function switchTab(tab) {
    if (tab === 'admin' && !adminAuthorized) {
      openAdminAuthModal();
      return;
    }
    ['catalogo', 'concurso', 'correos', 'admin'].forEach(function (t) {
      const v = document.getElementById('view-' + t);
      const b = document.getElementById('tab-btn-' + t);
      if (v) {
        if (t === tab) {
          v.classList.remove('is-hidden');
        } else {
          v.classList.add('is-hidden');
        }
      }
      if (b) {
        b.className = t === tab ? 'btn btn-primary' : 'btn btn-secondary';
      }
    });
  }

  function scrollToPrizeShowcase() {
    switchTab('catalogo');
    const el = document.getElementById('modulo-visualizacion-premios');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('visualizer-pulse-highlight');
      setTimeout(function () {
        el.classList.remove('visualizer-pulse-highlight');
      }, 2000);
    }
  }

  const BASE_BOARD_CELLS = 100;

  function computeBoardMaxCell(tickets) {
    if (!Array.isArray(tickets) || tickets.length === 0) return BASE_BOARD_CELLS;
    let maxNumber = BASE_BOARD_CELLS;
    for (let i = 0; i < tickets.length; i++) {
      const n = tickets[i] && Number(tickets[i].number);
      if (Number.isInteger(n) && n > maxNumber) {
        maxNumber = n;
      }
    }
    return Math.ceil(maxNumber / 10) * 10;
  }

  function createDynamicTicketCell(num) {
    const cell = document.createElement('div');
    cell.id = 'ticket-cell-' + num;
    cell.setAttribute('data-number', String(num));
    cell.setAttribute('data-status', 'AVAILABLE');
    cell.className = 'ticket-cell';

    const spanNum = document.createElement('span');
    spanNum.className = 'ticket-num';
    spanNum.textContent = '#' + String(num).padStart(3, '0');

    const spanOwner = document.createElement('span');
    spanOwner.className = 'ticket-owner';
    spanOwner.textContent = 'LIBRE';

    cell.append(spanNum, spanOwner);
    return cell;
  }

  function ensureTicketCells(maxCell) {
    const grid = document.getElementById('tickets-grid');
    if (!grid) return;

    // Eliminar celdas dinámicas sobrantes (> maxCell) cuando se reinicia el tablero
    const existing = grid.querySelectorAll('.ticket-cell');
    existing.forEach(function (node) {
      const n = Number(node.getAttribute('data-number'));
      if (Number.isInteger(n) && n > maxCell) {
        grid.removeChild(node);
      }
    });

    for (let i = 1; i <= maxCell; i++) {
      if (!document.getElementById('ticket-cell-' + i)) {
        grid.appendChild(createDynamicTicketCell(i));
      }
    }
  }

  function syncBoardFromState() {
    const maxCell = computeBoardMaxCell(assignedTickets);
    ensureTicketCells(maxCell);

    for (let i = 1; i <= maxCell; i++) {
      const cell = document.getElementById('ticket-cell-' + i);
      if (!cell) continue;
      cell.setAttribute('data-status', 'AVAILABLE');
      cell.className = 'ticket-cell';
      if (cell.children[1]) cell.children[1].textContent = 'LIBRE';
      cell.title = 'Ticket #' + String(i).padStart(3, '0') + ' disponible (se asigna tras pago confirmado)';
    }

    assignedTickets.forEach(function (item) {
      let cell = document.getElementById('ticket-cell-' + item.number);
      if (!cell) {
        const grid = document.getElementById('tickets-grid');
        if (grid) {
          cell = createDynamicTicketCell(item.number);
          grid.appendChild(cell);
        }
      }
      if (cell) {
        const fNum = '#' + String(item.number).padStart(3, '0');
        cell.setAttribute('data-status', 'ASSIGNED');
        cell.className = 'ticket-cell is-assigned';
        if (cell.children[1]) cell.children[1].textContent = item.buyer.split(' ')[0];
        cell.title = 'Ticket ' + fNum + ' asignado a ' + item.buyer + ' por ' + item.product + ' (' + item.hash + ')';
      }
    });

    const badge = document.getElementById('assigned-count-badge');
    if (badge) badge.textContent = assignedTickets.length + ' Tickets Emitidos';

    const recentList = document.getElementById('recent-buyers-list');
    if (recentList) {
      recentList.textContent = '';
      if (assignedTickets.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'text-muted';
        emptyLi.textContent = 'Aún no hay tickets acreditados en este sorteo. ¡Realiza tu compra para obtener el #001!';
        recentList.appendChild(emptyLi);
      } else {
        assignedTickets.slice(0, 8).forEach(function (it) {
          const li = document.createElement('li');
          const strong = document.createElement('strong');
          strong.textContent = '#' + String(it.number).padStart(3, '0');
          const code = document.createElement('code');
          code.className = 'mono-code';
          code.textContent = it.hash;
          li.appendChild(strong);
          li.appendChild(document.createTextNode(' — ' + it.buyer + ' (' + it.product + ') • '));
          li.appendChild(code);
          recentList.appendChild(li);
        });
      }
    }

    const tbody = document.getElementById('admin-tickets-tbody');
    if (tbody) {
      tbody.textContent = '';
      if (assignedTickets.length === 0) {
        const emptyTr = document.createElement('tr');
        const emptyTd = document.createElement('td');
        emptyTd.colSpan = 6;
        emptyTd.className = 'text-muted';
        emptyTd.textContent = 'Sin tickets acreditados todavía en este ciclo.';
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      } else {
        assignedTickets.forEach(function (it) {
          const tr = document.createElement('tr');
          const tdNum = document.createElement('td');
          const strong = document.createElement('strong');
          strong.className = 'text-teal';
          strong.textContent = '#' + String(it.number).padStart(3, '0');
          tdNum.appendChild(strong);

          const tdBuyer = document.createElement('td');
          tdBuyer.textContent = it.buyer;

          const tdEmail = document.createElement('td');
          tdEmail.textContent = adminAuthorized ? it.email : maskEmailForPublic(it.email);

          const tdPhone = document.createElement('td');
          tdPhone.textContent = adminAuthorized ? it.phone : 'Protegido';

          const tdProduct = document.createElement('td');
          tdProduct.textContent = it.product;

          const tdHash = document.createElement('td');
          const code = document.createElement('code');
          code.className = 'mono-code';
          code.textContent = it.hash;
          tdHash.appendChild(code);

          tr.append(tdNum, tdBuyer, tdEmail, tdPhone, tdProduct, tdHash);
          tbody.appendChild(tr);
        });
      }
    }

    syncAdminVisibility();
  }

  function syncAdminVisibility() {
    const adminDrawPanel = document.getElementById('admin-draw-controls');
    const publicDrawNotice = document.getElementById('public-draw-notice');
    const adminNavBtn = document.getElementById('tab-btn-admin');
    if (adminDrawPanel && publicDrawNotice) {
      if (adminAuthorized) {
        adminDrawPanel.classList.remove('is-hidden');
        publicDrawNotice.classList.add('is-hidden');
      } else {
        adminDrawPanel.classList.add('is-hidden');
        publicDrawNotice.classList.remove('is-hidden');
      }
    }
    if (adminNavBtn) {
      if (adminAuthorized) {
        adminNavBtn.classList.remove('is-hidden');
      } else {
        adminNavBtn.classList.add('is-hidden');
      }
    }
  }

  function applyCatalogFilters() {
    document.querySelectorAll('.category-pills button').forEach(function (btn) {
      const isMatch = btn.getAttribute('data-category') === activeCategory;
      btn.className = isMatch ? 'btn btn-primary' : 'btn btn-secondary';
    });
    document.querySelectorAll('.product-card').forEach(function (card) {
      const cat = card.getAttribute('data-category') || '';
      const name = (card.getAttribute('data-name') || '').toLowerCase();
      const catMatch = activeCategory === 'Todos' || cat === activeCategory;
      const searchMatch = !activeSearchTerm || name.includes(activeSearchTerm) || cat.toLowerCase().includes(activeSearchTerm);
      if (catMatch && searchMatch) card.classList.remove('is-hidden');
      else card.classList.add('is-hidden');
    });
  }

  function filterCategory(cat) {
    activeCategory = cat || 'Todos';
    applyCatalogFilters();
  }

  function filterSearch(q) {
    activeSearchTerm = sanitizeText(q, 80).toLowerCase();
    applyCatalogFilters();
  }

  let cartToastTimer = null;

  function buildCartToastSummary(cartItems, addedItem) {
    const list = Array.isArray(cartItems) ? cartItems : [];
    const total = list.reduce(function (acc, it) {
      return acc + (it && Number.isFinite(it.priceCLP) ? it.priceCLP : 0);
    }, 0);
    const title = addedItem && addedItem.shortName
      ? '✅ Agregado: ' + sanitizeText(addedItem.shortName, 48)
      : '✅ Producto agregado al carrito';
    const sub = list.length + (list.length === 1 ? ' artículo' : ' artículos') + ' • Total: $' + total.toLocaleString('es-CL') + ' CLP';
    return { title: title, sub: sub, count: list.length, total: total };
  }

  function hideCartToast() {
    const toast = document.getElementById('cart-toast');
    if (toast) toast.classList.add('is-hidden');
    if (cartToastTimer) {
      clearTimeout(cartToastTimer);
      cartToastTimer = null;
    }
  }

  function showCartToast(addedItem) {
    const toast = document.getElementById('cart-toast');
    const titleEl = document.getElementById('cart-toast-title');
    const subEl = document.getElementById('cart-toast-sub');
    if (!toast || !titleEl || !subEl) return;
    const summary = buildCartToastSummary(cart, addedItem);
    titleEl.textContent = summary.title;
    subEl.textContent = summary.sub;
    toast.classList.remove('is-hidden');
    if (cartToastTimer) clearTimeout(cartToastTimer);
    cartToastTimer = setTimeout(function () {
      toast.classList.add('is-hidden');
      cartToastTimer = null;
    }, 6000);
  }

  function goToCheckoutPanel() {
    hideCartToast();
    switchTab('catalogo');
    const panel = document.getElementById('checkout-panel');
    if (panel) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      panel.classList.remove('visualizer-pulse-highlight');
      void panel.offsetWidth;
      panel.classList.add('visualizer-pulse-highlight');
    }
    const nameInput = document.getElementById('order-buyer-name');
    if (nameInput && !nameInput.value.trim()) {
      setTimeout(function () { nameInput.focus({ preventScroll: true }); }, 350);
    }
  }

  function isPurchasableProduct(id) {
    const item = CATALOG.find(function (p) { return p.id === id; });
    return Boolean(item && item.id !== 'ok3d-doom');
  }

  function addToOrder(id) {
    if (!isPurchasableProduct(id)) return;
    const item = CATALOG.find(function (p) { return p.id === id; });
    if (!item) return;
    cart.push(item);
    renderCart();
    showCartToast(item);
  }

  function clearCart() {
    cart = [];
    renderCart();
    hideCartToast();
  }

  function renderCart() {
    const label = document.getElementById('cart-summary-text');
    if (!label) return;
    const total = cart.reduce(function (acc, it) { return acc + it.priceCLP; }, 0);
    if (cart.length === 0) {
      label.textContent = '0 artículos en el carrito • Total: $0 CLP (Al confirmar tu pago recibirás tu Número Ticket oficial)';
    } else {
      const names = cart.map(function (i) { return i.shortName; }).join(', ');
      label.textContent = cart.length + ' artículo(s) (' + names + ') • Total: $' + total.toLocaleString('es-CL') + ' CLP + 🎟️ 1 Ticket al confirmar pago';
    }
  }

  function showCheckoutError(msg) {
    const box = document.getElementById('checkout-error-msg');
    if (!box) return;
    if (!msg) {
      box.textContent = '';
      box.classList.add('is-hidden');
    } else {
      box.textContent = msg;
      box.classList.remove('is-hidden');
    }
  }

  function buildMetaDiv(lines) {
    const meta = document.createElement('div');
    meta.className = 'email-meta';
    lines.forEach(function (pair, idx) {
      const st = document.createElement('strong');
      st.textContent = pair[0] + ' ';
      meta.appendChild(st);
      meta.appendChild(document.createTextNode(pair[1]));
      if (idx < lines.length - 1) meta.appendChild(document.createElement('br'));
    });
    return meta;
  }

  function renderEmailPreviews(opts) {
    const buyerBox = document.getElementById('buyer-email-preview');
    const adminBox = document.getElementById('admin-email-preview');
    if (buyerBox) {
      buyerBox.textContent = '';
      buyerBox.appendChild(buildMetaDiv([
        ['De:', 'OK3D Imprimiendo Soluciones <notificaciones@ok3d.cl>'],
        ['Para:', opts.buyerEmail],
        ['Asunto:', opts.isPending
          ? '⏳ Solicitud de Pedido ' + opts.code + ' — Pendiente de Pago OK3D'
          : '✅ ¡Gracias por tu compra! Se te asignó el Número Ticket ' + opts.ticketLabel + ' — OK3D']
      ]));

      const pGreet = document.createElement('p');
      const strongGreet = document.createElement('strong');
      strongGreet.className = 'text-teal';
      strongGreet.textContent = opts.isPending
        ? '¡Hola ' + opts.buyerName + ', registramos tu solicitud de compra!'
        : '¡Hola ' + opts.buyerName + ', tu pago fue verificado!';
      pGreet.appendChild(strongGreet);
      buyerBox.appendChild(pGreet);

      const pDetail = document.createElement('p');
      pDetail.textContent = 'Detalle: ' + opts.productsSummary + ' • Medio elegido: ' + opts.gateway + '.';
      buyerBox.appendChild(pDetail);

      const card = document.createElement('div');
      card.className = 'email-ticket-card stack-sm';
      const ey = document.createElement('span');
      ey.className = 'eyebrow';
      ey.textContent = opts.isPending
        ? '🧾 CÓDIGO DE PEDIDO PARA CONFIRMAR PAGO EN WHATSAPP'
        : '🎟️ TICKET DE SORTEO OTORGADO POR TU COMPRA';
      const pPrize = document.createElement('p');
      pPrize.textContent = '🏆 Premio vigente: ' + opts.prizeName;
      const pBig = document.createElement('p');
      pBig.className = 'reward-ticket-big';
      pBig.textContent = opts.isPending
        ? 'ORDEN: ' + opts.code
        : 'NÚMERO TICKET: ' + opts.ticketLabel;
      const pCode = document.createElement('p');
      pCode.textContent = opts.isPending
        ? 'Estado: Pendiente de validación de transferencia/pasarela.'
        : 'Código Verificador Oficial: ' + opts.code;
      card.append(ey, pPrize, pBig, pCode);
      buyerBox.appendChild(card);
    }

    if (adminBox) {
      adminBox.textContent = '';
      adminBox.appendChild(buildMetaDiv([
        ['De:', 'Sistema Web OK3D <ventas@ok3d.cl>'],
        ['Para:', opts.adminDest + ' (+56 9 6895 9553)'],
        ['Asunto:', opts.isPending
          ? '🛒 [SOLICITUD DE PEDIDO] ' + opts.code + ' — ' + opts.buyerName
          : '💰 [PAGO APROBADO + TICKET ' + opts.ticketLabel + '] ' + opts.productsSummary + ' — ' + opts.buyerName]
      ]));

      const info = document.createElement('div');
      info.className = 'info-box stack-sm';
      [
        ['Cliente:', opts.buyerName],
        ['Correo Cliente:', opts.buyerEmail],
        ['WhatsApp Cliente:', opts.buyerPhone],
        ['Productos:', opts.productsSummary],
        ['Pasarela:', opts.gateway],
        ['Estado:', opts.isPending ? 'PENDIENTE DE PAGO' : 'APROBADO • Ticket ' + opts.ticketLabel],
        ['Código Verificador:', opts.code]
      ].forEach(function (row) {
        const p = document.createElement('p');
        const st = document.createElement('strong');
        st.textContent = row[0] + ' ';
        p.appendChild(st);
        p.appendChild(document.createTextNode(row[1]));
        info.appendChild(p);
      });
      adminBox.appendChild(info);
    }
  }

  // =========================================================================
  // 4. CHECKOUT DE PEDIDO VERIFICADO (SIN AUTO-EMISIÓN GRATUITA DE BOLETOS)
  // =========================================================================

  async function submitVerifiedOrderRequest() {
    showCheckoutError('');
    if (cart.length === 0) {
      showCheckoutError('Agrega al menos un producto del catálogo 3D antes de generar tu orden.');
      return;
    }

    const buyerName = sanitizeText((document.getElementById('order-buyer-name') || {}).value, 80);
    const buyerEmail = sanitizeText((document.getElementById('order-buyer-email') || {}).value, 120).toLowerCase();
    const buyerPhone = sanitizeText((document.getElementById('order-buyer-phone') || {}).value, 32);
    const gateway = sanitizeText((document.getElementById('gateway-select-catalog') || {}).value, 60) || 'MERCADO_PAGO';

    if (buyerName.length < 2) {
      showCheckoutError('Ingresa tu nombre y apellido para registrar el pedido.');
      return;
    }
    if (!validateEmailSyntax(buyerEmail)) {
      showCheckoutError('Ingresa un correo electrónico válido para enviarte tu comprobante.');
      return;
    }
    if (!validatePhoneSyntax(buyerPhone)) {
      showCheckoutError('Ingresa un número WhatsApp válido (ej. +56 9 1234 5678).');
      return;
    }

    const payBtn = document.getElementById('btn-pay-checkout');
    const prevBtnText = payBtn ? payBtn.textContent : '';

    if (gateway === 'MERCADO_PAGO' && typeof fetch === 'function') {
      try {
        if (payBtn) {
          payBtn.disabled = true;
          payBtn.textContent = '⏳ Conectando con Mercado Pago...';
        }
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;
        const res = await fetch('/api/create-preference', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cart.map(function (i) { return i.id; }),
            buyer: { name: buyerName, email: buyerEmail, phone: buyerPhone }
          }),
          signal: controller ? controller.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.initPoint === 'string' && data.initPoint.indexOf('https://') === 0) {
            clearCart();
            window.location.assign(data.initPoint);
            return;
          }
        } else if (res.status === 400) {
          const errData = await res.json().catch(function () { return {}; });
          showCheckoutError('Revisa los datos del pedido o el carrito (' + sanitizeText(errData.error || 'SOLICITUD_INVALIDA', 40) + ').');
          return;
        }
      } catch (err) {
        console.warn('[OK3D Pago] Pasarela directa no disponible; usando respaldo WhatsApp.');
      } finally {
        if (payBtn) {
          payBtn.disabled = false;
          payBtn.textContent = prevBtnText;
        }
      }
    }

    const total = cart.reduce(function (acc, it) { return acc + it.priceCLP; }, 0);
    const productsSummary = cart.map(function (i) { return i.shortName; }).join(', ') + ' ($' + total.toLocaleString('es-CL') + ' CLP)';
    const orderCode = generateSecureCode('OK3D-ORD');
    const prizeInput = document.getElementById('prize-name-input');
    const prizeName = sanitizeText(prizeInput ? prizeInput.value : 'Estatua Doctor Doom 3D', 140);
    const adminEmailEl = document.getElementById('cfg-admin-email');
    const adminDest = sanitizeText(adminEmailEl ? adminEmailEl.value : 'ventas@ok3d.cl', 120);

    const badge = document.getElementById('reward-status-badge');
    if (badge) badge.textContent = '⏳ SOLICITUD REGISTRADA — CONFIRMA TU PAGO PARA ACTIVAR TU TICKET';
    document.getElementById('reward-headline').textContent =
      'Pedido ' + orderCode + ' preparado para ' + buyerName + '. Completa el pago vía WhatsApp OK3D para acreditar tu ticket del sorteo: ' + prizeName;
    document.getElementById('reward-ticket-number').textContent = orderCode;
    document.getElementById('reward-buyer-info').textContent = buyerName + ' (' + buyerEmail + ')';
    document.getElementById('reward-products-info').textContent = productsSummary;
    document.getElementById('reward-prize-info').textContent = prizeName + ' • Orden: ' + orderCode;

    const waMsg = [
      '🛒 *NUEVA SOLICITUD DE COMPRA OK3D*',
      '• Código Pedido: ' + orderCode,
      '• Cliente: ' + buyerName + ' (' + buyerEmail + ')',
      '• WhatsApp: ' + buyerPhone,
      '• Productos: ' + productsSummary,
      '• Medio de Pago: ' + (gateway === 'MERCADO_PAGO' ? 'Mercado Pago (Link directo por WhatsApp)' : gateway),
      '• Solicito link de pago oficial para acreditar mi Número Ticket en el sorteo.'
    ].join('\n');

    const waBtn = document.getElementById('reward-wa-btn');
    if (waBtn) waBtn.href = 'https://wa.me/' + WA_BUSINESS_NUMBER + '?text=' + encodeURIComponent(waMsg);
    document.getElementById('purchase-reward-banner').classList.remove('is-hidden');

    renderEmailPreviews({
      isPending: true,
      buyerName: buyerName,
      buyerEmail: buyerEmail,
      buyerPhone: buyerPhone,
      productsSummary: productsSummary,
      gateway: gateway,
      prizeName: prizeName,
      adminDest: adminDest,
      code: orderCode,
      ticketLabel: 'PENDIENTE'
    });

    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // 5. OPERACIONES PROTEGIDAS DE ADMINISTRADOR (CON AUTENTICACIÓN SHA-256)
  // =========================================================================

  function allocateNextTicketNumber() {
    const select = document.getElementById('assignment-mode-select');
    const mode = select ? select.value : 'SEQUENTIAL';
    const used = new Set(assignedTickets.map(function (t) { return t.number; }));
    if (mode === 'RANDOM') {
      const pool = [];
      const upper = Math.max(100, assignedTickets.length + 10);
      for (let i = 1; i <= upper; i++) {
        if (!used.has(i)) pool.push(i);
      }
      if (pool.length > 0) return pool[getSecureRandomInt(pool.length)];
    }
    let nextNum = 1;
    while (used.has(nextNum)) nextNum++;
    return nextNum;
  }

  async function registerManualPurchaseTicket() {
    if (!adminAuthorized) {
      openAdminAuthModal();
      return;
    }
    const buyerName = sanitizeText((document.getElementById('manual-buyer-name') || {}).value, 80);
    const buyerEmail = sanitizeText((document.getElementById('manual-buyer-email') || {}).value, 120).toLowerCase();
    const productDesc = sanitizeText((document.getElementById('manual-product-desc') || {}).value, 140) || 'Compra Directa Verificada';
    if (buyerName.length < 2 || !validateEmailSyntax(buyerEmail)) {
      alert('Ingresa nombre y correo electrónico válidos del comprador.');
      return;
    }

    let ticketNum;
    let hash;
    let syncedRemote = false;
    if (activeAdminPin && typeof fetch === 'function') {
      try {
        const res = await fetch('/api/admin-tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-pin': activeAdminPin },
          body: JSON.stringify({ action: 'register', buyerName: buyerName, buyerEmail: buyerEmail, productDesc: productDesc })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ticket) {
            ticketNum = data.ticket.number;
            hash = data.ticket.hash;
            syncedRemote = true;
            await syncRemoteTickets();
          }
        }
      } catch (e) { /* Fallback local si KV no está configurado */ }
    }

    if (!syncedRemote) {
      ticketNum = allocateNextTicketNumber();
      hash = generateSecureCode('OK3D', ticketNum);
      const record = {
        number: ticketNum,
        buyer: buyerName,
        email: buyerEmail,
        phone: 'Verificado Admin',
        product: productDesc,
        hash: hash
      };
      assignedTickets.unshift(record);
      savePersistedTickets();
      syncBoardFromState();
    }

    const formattedTicket = '#' + String(ticketNum).padStart(3, '0');
    const prizeInput = document.getElementById('prize-name-input');
    const prizeName = sanitizeText(prizeInput ? prizeInput.value : 'Estatua Doctor Doom 3D', 140);
    const adminDest = sanitizeText((document.getElementById('cfg-admin-email') || {}).value || 'ventas@ok3d.cl', 120);

    renderEmailPreviews({
      isPending: false,
      buyerName: buyerName,
      buyerEmail: buyerEmail,
      buyerPhone: 'Verificado Admin',
      productsSummary: productDesc,
      gateway: 'Pago Verificado por Administrador OK3D',
      prizeName: prizeName,
      adminDest: adminDest,
      code: hash,
      ticketLabel: formattedTicket
    });

    document.getElementById('manual-buyer-name').value = '';
    document.getElementById('manual-buyer-email').value = '';
    document.getElementById('manual-product-desc').value = '';
  }

  function runLiveWinnerDraw() {
    if (!adminAuthorized) {
      openAdminAuthModal();
      return;
    }
    if (assignedTickets.length === 0) return;
    const win = assignedTickets[getSecureRandomInt(assignedTickets.length)];
    const formatted = '#' + String(win.number).padStart(3, '0');
    const box = document.getElementById('winner-announcement');
    if (box) {
      box.textContent = '🎉 ¡GANADOR OFICIAL (CSPRNG): TICKET ' + formatted + '! Titular: ' + win.buyer + ' (' + win.product + ' • Código: ' + win.hash + ')';
      box.classList.remove('is-hidden');
    }
  }

  function exportTicketsCSV() {
    if (!adminAuthorized) {
      openAdminAuthModal();
      return;
    }
    const rows = [['Numero_Ticket', 'Comprador', 'Correo', 'Estado_Contacto', 'Compra_Realizada', 'Codigo_Verificador']];
    assignedTickets.forEach(function (it) {
      rows.push([
        '#' + String(it.number).padStart(3, '0'),
        '"' + it.buyer.replace(/"/g, '""') + '"',
        '"' + it.email.replace(/"/g, '""') + '"',
        '"' + it.phone.replace(/"/g, '""') + '"',
        '"' + it.product.replace(/"/g, '""') + '"',
        it.hash
      ]);
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(function (r) { return r.join(','); }).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'OK3D_Tickets_Sorteo.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function resetContestBoard() {
    if (!adminAuthorized) {
      openAdminAuthModal();
      return;
    }
    if (!confirm('¿Reiniciar el tablero de boletos para comenzar un nuevo sorteo?')) return;
    if (activeAdminPin && typeof fetch === 'function') {
      try {
        await fetch('/api/admin-tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-pin': activeAdminPin },
          body: JSON.stringify({ action: 'reset' })
        });
      } catch (e) { /* Fallback local */ }
    }
    assignedTickets = [];
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    syncBoardFromState();
  }

  // =========================================================================
  // 6. MODAL DE AUTENTICACIÓN ADMIN (ANTI-MODAL JAIL + BLOQUEO POR INTENTOS)
  // =========================================================================

  function openAdminAuthModal() {
    if (adminAuthorized) {
      switchTab('admin');
      return;
    }
    const modal = document.getElementById('modal-admin-auth');
    if (!modal) return;
    modal.classList.remove('is-hidden');
    const err = document.getElementById('admin-auth-error');
    if (err) err.classList.add('is-hidden');
    const input = document.getElementById('admin-pin-input');
    if (input) {
      input.value = '';
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function closeAdminAuthModal() {
    const modal = document.getElementById('modal-admin-auth');
    if (modal) modal.classList.add('is-hidden');
  }

  async function verifyAdminPinSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    const errBox = document.getElementById('admin-auth-error');
    const now = Date.now();
    if (now < adminLockUntil) {
      const secs = Math.ceil((adminLockUntil - now) / 1000);
      if (errBox) {
        errBox.textContent = 'Demasiados intentos fallidos. Espera ' + secs + ' segundos.';
        errBox.classList.remove('is-hidden');
      }
      return false;
    }
    const input = document.getElementById('admin-pin-input');
    const pin = input ? input.value.trim() : '';
    if (!pin) {
      if (errBox) {
        errBox.textContent = 'Ingresa la clave de operador OK3D.';
        errBox.classList.remove('is-hidden');
      }
      return false;
    }

    let authorized = false;
    if (typeof fetch === 'function') {
      try {
        const res = await fetch('/api/admin-tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
          body: JSON.stringify({ action: 'verify' })
        });
        if (res.ok) {
          authorized = true;
        } else if (res.status === 401) {
          authorized = false;
        } else {
          const digest = await computeSaltedSha256(pin);
          authorized = timingSafeHexEqual(digest, ADMIN_EXPECTED_SHA256);
        }
      } catch (err) {
        const digest = await computeSaltedSha256(pin);
        authorized = timingSafeHexEqual(digest, ADMIN_EXPECTED_SHA256);
      }
    } else {
      const digest = await computeSaltedSha256(pin);
      authorized = timingSafeHexEqual(digest, ADMIN_EXPECTED_SHA256);
    }

    if (authorized) {
      adminAuthorized = true;
      activeAdminPin = pin;
      failedAdminAttempts = 0;
      closeAdminAuthModal();
      syncBoardFromState();
      switchTab('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }

    failedAdminAttempts += 1;
    if (failedAdminAttempts >= MAX_ADMIN_ATTEMPTS) {
      adminLockUntil = Date.now() + 30000;
      failedAdminAttempts = 0;
    }
    if (errBox) {
      errBox.textContent = 'Clave incorrecta. Acceso denegado.';
      errBox.classList.remove('is-hidden');
    }
    return false;
  }

  function logoutAdminSession() {
    adminAuthorized = false;
    activeAdminPin = '';
    syncBoardFromState();
    switchTab('catalogo');
  }

  // =========================================================================
  // 7. LIGHTBOX & MODAL LEGAL
  // =========================================================================

  function openProductDetail(productId) {
    const idx = CATALOG.findIndex(function (p) { return p.id === productId; });
    if (idx === -1) return;
    currentLightboxIdx = idx;
    renderLightboxProduct();
    const modal = document.getElementById('product-lightbox');
    if (modal) modal.classList.remove('is-hidden');
  }

  function renderLightboxProduct() {
    const item = CATALOG[currentLightboxIdx];
    if (!item) return;
    const thumbImg = document.getElementById('prod-img-' + item.id);
    const srcUri = thumbImg ? thumbImg.getAttribute('src') : item.imageFile;

    document.getElementById('lightbox-category').textContent = item.category;
    document.getElementById('lightbox-title').textContent = item.name;
    document.getElementById('lightbox-sku').textContent = item.sku;
    document.getElementById('lightbox-dims').textContent = item.dimensions;
    document.getElementById('lightbox-desc').textContent = item.description;
    document.getElementById('lightbox-price').textContent = '$' + item.priceCLP.toLocaleString('es-CL') + ' CLP';

    const stage = document.getElementById('lightbox-stage');
    if (stage) stage.classList.remove('is-zoomed');
    const lgImg = document.getElementById('lightbox-img');
    if (lgImg) {
      lgImg.setAttribute('src', srcUri);
      lgImg.setAttribute('alt', item.name);
    }

    const buyBtn = document.getElementById('lightbox-buy-btn');
    const ticketPill = document.getElementById('lightbox-ticket-pill');
    if (item.id === 'ok3d-doom') {
      if (ticketPill) ticketPill.textContent = '🏆 Gran Premio Oficial del Sorteo OK3D — No disponible para venta directa';
      if (buyBtn) {
        buyBtn.setAttribute('data-action', 'lightbox-go-draw');
        buyBtn.removeAttribute('data-product-id');
        buyBtn.textContent = '🎟️ Ver Reglas y Tablero del Sorteo';
      }
    } else {
      if (ticketPill) ticketPill.textContent = '🎟️ Al comprar esta pieza se te asigna automáticamente 1 Número Ticket Oficial para el Sorteo OK3D';
      if (buyBtn) {
        buyBtn.setAttribute('data-action', 'lightbox-buy');
        buyBtn.setAttribute('data-product-id', item.id);
        buyBtn.textContent = '🛒 Agregar al Carrito y Ganar Ticket de Sorteo';
      }
    }
  }

  function toggleLightboxZoom() {
    const stage = document.getElementById('lightbox-stage');
    if (stage) stage.classList.toggle('is-zoomed');
  }

  function stepLightboxProduct(delta) {
    currentLightboxIdx = (currentLightboxIdx + Number(delta) + CATALOG.length) % CATALOG.length;
    renderLightboxProduct();
  }

  function closeProductDetail() {
    const modal = document.getElementById('product-lightbox');
    if (modal) modal.classList.add('is-hidden');
  }

  function openLegalModal(tabId) {
    const modal = document.getElementById('modal-legal');
    if (!modal) return;
    modal.classList.remove('is-hidden');
    if (document.body) document.body.style.overflow = 'hidden';
    switchLegalTab(tabId || 'privacidad');
  }

  function closeLegalModal() {
    const modal = document.getElementById('modal-legal');
    if (modal) {
      modal.classList.add('is-hidden');
      if (document.body) document.body.style.overflow = '';
    }
  }

  function switchLegalTab(tabId) {
    ['privacidad', 'terminos', 'sorteo', 'delivery'].forEach(function (t) {
      const btn = document.getElementById('legal-tab-btn-' + t);
      const content = document.getElementById('legal-content-' + t);
      if (btn && content) {
        if (t === tabId) {
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
          content.classList.remove('is-hidden');
        } else {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-selected', 'false');
          content.classList.add('is-hidden');
        }
      }
    });
  }

  // =========================================================================
  // 8. DELEGACIÓN GLOBAL DE EVENTOS (ZERO INLINE HANDLERS)
  // =========================================================================

  function bindGlobalEvents() {
    document.addEventListener('click', function (e) {
      const target = e.target;
      if (!target) return;

      if (target.id === 'product-lightbox') { closeProductDetail(); return; }
      if (target.id === 'modal-legal') { closeLegalModal(); return; }
      if (target.id === 'modal-admin-auth') { closeAdminAuthModal(); return; }

      const el = target.closest('[data-action]');
      if (!el) return;
      const action = el.getAttribute('data-action');

      switch (action) {
        case 'switch-tab':
          switchTab(el.getAttribute('data-tab'));
          if (el.hasAttribute('data-scroll-top')) window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case 'scroll-prize':
          scrollToPrizeShowcase();
          break;
        case 'scroll-catalog':
          {
            const grid = document.getElementById('catalog-grid');
            if (grid) grid.scrollIntoView({ behavior: 'smooth' });
          }
          break;
        case 'filter-category':
          filterCategory(el.getAttribute('data-category'));
          break;
        case 'add-to-order':
          addToOrder(el.getAttribute('data-product-id'));
          break;
        case 'clear-cart':
          clearCart();
          break;
        case 'go-to-checkout':
          goToCheckoutPanel();
          break;
        case 'dismiss-cart-toast':
          hideCartToast();
          break;
        case 'submit-checkout':
          submitVerifiedOrderRequest();
          break;
        case 'open-product-detail':
          openProductDetail(el.getAttribute('data-product-id'));
          break;
        case 'lightbox-buy':
          addToOrder(el.getAttribute('data-product-id'));
          closeProductDetail();
          break;
        case 'lightbox-go-draw':
          closeProductDetail();
          switchTab('concurso');
          break;
        case 'toggle-zoom':
          toggleLightboxZoom();
          break;
        case 'step-lightbox':
          stepLightboxProduct(Number(el.getAttribute('data-step')));
          break;
        case 'close-lightbox':
          closeProductDetail();
          break;
        case 'open-legal':
          openLegalModal(el.getAttribute('data-legal-tab'));
          break;
        case 'close-legal':
          closeLegalModal();
          break;
        case 'switch-legal-tab':
          switchLegalTab(el.getAttribute('data-legal-tab'));
          break;
        case 'open-admin-auth':
          openAdminAuthModal();
          break;
        case 'close-admin-auth':
          closeAdminAuthModal();
          break;
        case 'logout-admin':
          logoutAdminSession();
          break;
        case 'register-manual':
          registerManualPurchaseTicket();
          break;
        case 'run-draw':
          runLiveWinnerDraw();
          break;
        case 'export-csv':
          exportTicketsCSV();
          break;
        case 'reset-board':
          resetContestBoard();
          break;
      }
    });

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        filterSearch(searchInput.value);
      });
    }

    const authForm = document.getElementById('admin-auth-form');
    if (authForm) {
      authForm.addEventListener('submit', function (e) {
        verifyAdminPinSubmit(e);
      });
    }

    const cfgGateway = document.getElementById('cfg-gateway-provider');
    const catGateway = document.getElementById('gateway-select-catalog');
    if (cfgGateway && catGateway) {
      cfgGateway.addEventListener('change', function () {
        if (cfgGateway.value === 'MERCADOPAGO_CL') catGateway.value = 'MERCADO_PAGO';
        else catGateway.value = 'Flow.cl / Transferencia (Asistido WhatsApp)';
      });
    }

    const cfgEnv = document.getElementById('cfg-env-status');
    const envLabel = document.getElementById('env-mode-label');
    if (cfgEnv && envLabel) {
      cfgEnv.addEventListener('change', function () {
        envLabel.textContent = cfgEnv.value === 'MAINTENANCE'
          ? 'TIENDA OK3D CHILE • MODO MANTENCIÓN / ATENCIÓN POR WHATSAPP'
          : 'TIENDA OFICIAL OK3D CHILE • DESPACHO PROPIO RM & SORTEO ACTIVO';
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLegalModal();
        closeAdminAuthModal();
        closeProductDetail();
        return;
      }
      const lightbox = document.getElementById('product-lightbox');
      if (lightbox && !lightbox.classList.contains('is-hidden')) {
        if (e.key === 'ArrowRight') stepLightboxProduct(1);
        if (e.key === 'ArrowLeft') stepLightboxProduct(-1);
      }
    });
  }

  async function syncRemoteTickets() {
    if (typeof fetch !== 'function') return;
    try {
      const res = await fetch('/api/tickets');
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.tickets)) {
        assignedTickets = validateTicketList(data.tickets);
        savePersistedTickets();
        syncBoardFromState();
      }
    } catch (e) { /* Fallback silencioso a datos locales */ }
  }

  async function handlePaymentReturn() {
    if (typeof window === 'undefined' || !window.location || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    const pago = params.get('pago');
    const ref = params.get('ref');
    if (!pago) return;

    if (pago === 'fallido') {
      showCheckoutError('El pago no fue completado. Puedes intentarlo nuevamente o solicitar asistencia por WhatsApp.');
      return;
    }
    if (!ref || !/^OK3D-ORD-[0-9A-F]{6}$/.test(ref) || typeof fetch !== 'function') return;

    try {
      const res = await fetch('/api/order-status?ref=' + encodeURIComponent(ref));
      if (!res.ok) return;
      const ord = await res.json();
      const banner = document.getElementById('purchase-reward-banner');
      const badge = document.getElementById('reward-status-badge');
      const headline = document.getElementById('reward-headline');
      const ticketEl = document.getElementById('reward-ticket-number');
      const prodEl = document.getElementById('reward-products-info');

      if (ord.status === 'paid' && ord.ticketNumber) {
        const fmt = '#' + String(ord.ticketNumber).padStart(3, '0');
        if (badge) badge.textContent = '✅ PAGO APROBADO Y TICKET OFICIAL EMITIDO';
        if (headline) headline.textContent = '¡Gracias por tu compra! Tu pago fue confirmado y participas con el ticket ' + fmt + '.';
        if (ticketEl) ticketEl.textContent = fmt;
        if (prodEl) prodEl.textContent = sanitizeText(ord.summary, 140) + ' ($' + Number(ord.total || 0).toLocaleString('es-CL') + ' CLP)';
        if (banner) banner.classList.remove('is-hidden');
        syncRemoteTickets();
      } else {
        if (badge) badge.textContent = '⏳ PAGO EN VERIFICACIÓN — PROCESANDO CON MERCADO PAGO';
        if (headline) headline.textContent = 'Orden ' + ref + ' recibida. En cuanto Mercado Pago confirme el abono, tu ticket aparecerá en el tablero.';
        if (ticketEl) ticketEl.textContent = ref;
        if (banner) banner.classList.remove('is-hidden');
      }
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) { /* Sin bloqueo de UI */ }
  }

  function initOk3dApp() {
    assignedTickets = loadPersistedTickets();
    bindGlobalEvents();
    syncBoardFromState();
    syncRemoteTickets();
    handlePaymentReturn();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initOk3dApp);
    } else {
      initOk3dApp();
    }
  }

  const exportedApi = {
    CATALOG: CATALOG,
    escapeHtml: escapeHtml,
    sanitizeText: sanitizeText,
    maskEmailForPublic: maskEmailForPublic,
    validateEmailSyntax: validateEmailSyntax,
    validatePhoneSyntax: validatePhoneSyntax,
    sanitizeTicketRecord: sanitizeTicketRecord,
    validateTicketList: validateTicketList,
    getSecureRandomInt: getSecureRandomInt,
    generateSecureCode: generateSecureCode,
    computeSaltedSha256: computeSaltedSha256,
    timingSafeHexEqual: timingSafeHexEqual,
    computeBoardMaxCell: computeBoardMaxCell,
    buildCartToastSummary: buildCartToastSummary,
    isPurchasableProduct: isPurchasableProduct,
    DEFAULT_ASSIGNED: DEFAULT_ASSIGNED
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportedApi;
  } else {
    root.OK3DApp = exportedApi;
  }
})(typeof window !== 'undefined' ? window : globalThis);
