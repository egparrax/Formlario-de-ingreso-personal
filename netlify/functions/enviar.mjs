// Función de Netlify: recibe el PDF generado y lo envía por correo con un resumen.
// Variables de entorno (Netlify → Site configuration → Environment variables):
//   GMAIL_USER          cuenta Gmail que envía (ej.: egparrax@gmail.com)
//   GMAIL_APP_PASSWORD  contraseña de aplicación de Google (16 letras, sin espacios)
//   MAIL_TO             destinatario(s), separados por coma. Por defecto: egparrax@gmail.com
//   PERMITIR_COPIA      "0" para desactivar el envío de copia a correos personales (por defecto activo)
//   MAIL_DRY_RUN        "1" para probar sin enviar (solo pruebas)
import nodemailer from 'nodemailer';

const DEFAULT_TO = 'egparrax@gmail.com';
const MAX_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export function htmlInforme(r) {
  const fila = (k, v) => `<tr><th style="text-align:left;padding:6px 10px;background:#f1f4f9;border:1px solid #d9dee8;width:200px">${esc(k)}</th><td style="padding:6px 10px;border:1px solid #d9dee8">${esc(v) || '—'}</td></tr>`;
  const lista = (arr, color, signo) => arr.length ? `<div style="margin:2px 0"><b style="color:${color}">${signo}</b> ${arr.map(esc).join(', ')}</div>` : '';
  const grupos = (r.grupos || []).map(g => `<tr><td style="padding:6px 10px;border:1px solid #d9dee8;vertical-align:top;width:200px"><b>${esc(g.titulo)}</b></td><td style="padding:6px 10px;border:1px solid #d9dee8">${lista(g.habilitar || [], '#1f3864', '✓')}${lista(g.quitar || [], '#d6312b', '✕')}</td></tr>`).join('');
  const firmas = (r.firmas || []).map(f => fila(f.rol, `${f.nombre || '—'} · ${f.firmado ? 'firmado ' + f.fecha : 'pendiente de firma'}`)).join('');
  return `<div style="font-family:Arial,sans-serif;font-size:14px;color:#141a26;max-width:760px">
  <div style="background:#1F3864;color:#fff;padding:14px 16px;border-radius:8px 8px 0 0">
    <div style="font-size:12px;opacity:.8">TIC'S · Medilab</div>
    <div style="font-size:18px;font-weight:bold">Solicitud de permisos · ${esc(r.formulario)}</div>
  </div>
  <table style="border-collapse:collapse;width:100%;margin:12px 0">
    ${fila('Colaborador', r.colaborador)}${fila('Cargo del colaborador', r.cargoColaborador)}
    ${fila('Área solicitante', r.area)}${fila('Solicitante', `${r.solicitante || ''} - ${r.cargoSolicitante || ''}`)}
    ${fila('Fecha y hora', r.fecha)}${fila('Motivo', r.motivo)}
    ${(r.campos || []).map(([k, v]) => fila(k, v)).join('')}
  </table>
  <h3 style="margin:16px 0 6px;color:#1F3864">Permisos marcados</h3>
  <p style="margin:0 0 6px;font-size:12px;color:#5b6476">✓ ${esc(r.leyenda?.v || 'Habilitar')} · ✕ ${esc(r.leyenda?.x || 'Quitar')}</p>
  <table style="border-collapse:collapse;width:100%">${grupos || '<tr><td>Sin marcas</td></tr>'}</table>
  <h3 style="margin:16px 0 6px;color:#1F3864">Firmas</h3>
  <table style="border-collapse:collapse;width:100%">${firmas}${fila('Observaciones', r.observaciones)}</table>
  <p style="font-size:12px;color:#5b6476;margin-top:14px">El formulario completo va adjunto en PDF.</p></div>`;
}

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  const raw = await req.text();
  if (raw.length > MAX_BYTES * 1.4) return json({ ok: false, error: 'Archivo demasiado grande' }, 413);
  let data;
  try { data = JSON.parse(raw); } catch { return json({ ok: false, error: 'Datos inválidos' }, 400); }
  const { pdf, resumen = {} } = data;
  if (typeof pdf !== 'string' || !pdf.startsWith('JVBER')) return json({ ok: false, error: 'El adjunto no es un PDF' }, 400);
  const archivo = String(data.archivo || 'Permisos.pdf').replace(/[^\w.\-]/g, '_').slice(0, 120);

  const to = process.env.MAIL_TO || DEFAULT_TO;
  let cc = [];
  if (process.env.PERMITIR_COPIA !== '0' && Array.isArray(data.copia)) {
    cc = [...new Set(data.copia.map(s => String(s).trim().toLowerCase()))].filter(Boolean);
    if (cc.length > 3 || cc.some(c => c.length > 120 || !EMAIL_RE.test(c))) return json({ ok: false, error: 'Correo de copia no válido' }, 400);
  }
  const dry = process.env.MAIL_DRY_RUN === '1';
  if (!dry && (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD))
    return json({ ok: false, error: 'Falta configurar GMAIL_USER y GMAIL_APP_PASSWORD en Netlify' }, 500);

  const transporter = dry
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, '') } });

  const asunto = `Permisos ${resumen.sistema || ''} · ${resumen.colaborador || 'colaborador'} · ${resumen.fecha || ''}`.replace(/\s+/g, ' ').slice(0, 180);
  try {
    const info = await transporter.sendMail({
      from: `"TIC'S Medilab - Permisos" <${process.env.GMAIL_USER || 'no-reply@example.com'}>`,
      to,
      ...(cc.length ? { cc } : {}),
      subject: asunto,
      html: htmlInforme(resumen),
      attachments: [{ filename: archivo, content: Buffer.from(pdf, 'base64'), contentType: 'application/pdf' }],
    });
    return json({ ok: true, para: [to, ...cc].join(', '), id: info.messageId, ...(dry ? { dry: true } : {}) });
  } catch (e) {
    console.error('Error de envío', e);
    return json({ ok: false, error: 'El servidor de correo rechazó el envío. Revise la contraseña de aplicación.' }, 502);
  }
};

