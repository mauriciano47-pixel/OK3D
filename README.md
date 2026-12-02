# OK3D — 3D Imprimiendo Soluciones

Plataforma e-commerce de impresión 3D en Chile, catálogo interactivo de 20+ piezas en CLP, exhibición de premios de colección y sistema de tickets para sorteos asociados a compras verificadas.

- **Producción:** https://www.ok3d.cl | https://ok3d.vercel.app
- **Titular Comercial:** Marcelo Navarrete (RUT 19.601.720-8)
- **Arquitecto & Desarrollador:** Mauricio Uribe Maldonado

## Arquitectura y Seguridad (OWASP ASVS / Hardened Edition)
- **Strict CSP (Zero Inline JS/CSS):** Toda la lógica reside en `app.js` y todos los estilos en `style.css`, con cabecera HTTP `Content-Security-Policy` bloqueando `'unsafe-inline'`, `object-src 'none'` y `frame-ancestors 'none'`.
- **Zero-XSS & Zero-Trust Storage:** Escape HTML estricto (`escapeHtml`), construcción segura de nodos DOM (`textContent`) y validación de esquema sobre `localStorage`.
- **Entropía CSPRNG:** Generación de códigos verificadores y sorteo mediante `window.crypto.getRandomValues()` + huella criptográfica SHA-256 (`crypto.subtle`).
- **Checkout & Operación Segura:** Confirmación asistida vía WhatsApp Business oficial (`+56 9 6895 9553`) sin auto-emisión fraudulenta de boletos en cliente, y acceso administrativo protegido mediante verificación por hash.
- **Performance Budget (< 800 KB):** Activos visuales servidos en formato `.webp` con carga diferida (`loading="lazy"`).

## Scripts y Verificación Local
```bash
npm test   # Ejecuta batería de pruebas unitarias y guardas de seguridad (node --test)
npm start  # Servidor estático local
```

## Configuración de Entorno
Revisar `.env.example` para el aprovisionamiento futuro de credenciales de pasarela (`MP_ACCESS_TOKEN`, `FLOW_API_KEY`, `SMTP_PASS`) en Vercel Environment Variables.
