{
const FORMS = window.FORMS, LEY = window.LEYENDA, ING = window.INGRESO;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const pad2 = n => String(n).padStart(2, '0');
const nowLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const fechaTxt = v => { if (!v) return ''; const [d, t] = v.split('T'); return d.replace(/-/g, '/') + ' | ' + (t || '').slice(0, 5); };
const fdate = v => v ? v.split('-').reverse().join('/') : '';

const COMMON = ['area', 'solNombre', 'solCargo', 'motivo', 'colNombre', 'colCargo', 'obs'];
const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;
const copias = () => ($('copia').value || '').split(/[,;\s]+/).map(s => s.trim()).filter(Boolean);
const HIST = ['area', 'solNombre', 'solCargo', 'colCargo', 'solicita', 'autoriza', 'autorizaDir', 'ejecuta'];
const DEFAULT_ROLES = [
  { k: 'sol', t: 'Solicitado por', name: 'solicita' },
  { k: 'aut', t: 'Autorizado por', name: 'autoriza', def: 'Ing. Dalton Cueva - Gerencia' },
  { k: 'eje', t: 'Ejecutado por', name: 'ejecuta' },
];
const rolesOf = fid => fid === 'ingreso' ? ING.firmas : DEFAULT_ROLES;
const KEY = 'permisos-tics-v2', IKEY = 'ingreso-tics-v1';

/* ---------- Estado ---------- */
let S = { c: {}, f: {}, hist: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
try {
  const old = JSON.parse(localStorage.getItem('permisos-mmp-borrador-v1'));
  if (old && !S.f.mmp) { S.c = Object.assign({}, old.f); S.f.mmp = { marks: {}, campos: {} }; (old.sel || []).forEach(k => S.f.mmp.marks[k] = 'v'); }
} catch (e) {}
// Datos personales y bancarios: solo en esta pestaña del navegador (se borran al cerrarla)
let I = { d: {}, sis: {}, srv: {} };
try { I = Object.assign(I, JSON.parse(sessionStorage.getItem(IKEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const saveI = () => { try { sessionStorage.setItem(IKEY, JSON.stringify(I)); } catch (e) {} };
const FS = id => (S.f[id] = S.f[id] || { marks: {}, campos: {} });
const SIG = {};      // firmas en memoria: { formId: { rol: {strokes, at} } }
let SELLO = null;    // imagen del sello del colaborador (memoria)
let cur = 'ingreso', mark = 'v', onlySel = false, tactil = !!ING.firmaTactil;
const needsSello = () => cur === 'ingreso' && (ING.conSello || []).includes(I.d.tipoPersonal);
const nombreFirma = r => val(r.name) || (r.k === 'col' ? [val('colNombre'), val('colCargo')].filter(Boolean).join(' - ') : r.k === 'sol' ? [val('solNombre'), val('solCargo')].filter(Boolean).join(' - ') : '');

/* ---------- Pestañas ---------- */
const TABS = [['ingreso', ING.nombre], ...Object.entries(FORMS).map(([k, f]) => [k, f.nombre])];
$('tabs').innerHTML = TABS.map(([id, n]) => `<a href="#${id}" data-tab="${id}">${esc(n)}</a>`).join('');

/* ---------- Campos comunes ---------- */
COMMON.forEach(k => { if (S.c[k] != null) $(k).value = S.c[k]; });
$('fecha').value = nowLocal();
$('ahora').onclick = () => { $('fecha').value = nowLocal(); };
$('copia').value = S.c.copia || '';
$('copia').addEventListener('input', () => { S.c.copia = $('copia').value; save(); $('msg').textContent = ''; });
const syncCopia = () => $('copia').classList.toggle('hide', !$('enviar').checked);
$('enviar').addEventListener('change', syncCopia); syncCopia();
function renderHist() {
  $('hist').innerHTML = HIST.map(k => `<datalist id="h-${k}">${(S.hist[k] || []).map(v => `<option value="${esc(v)}">`).join('')}</datalist>`).join('');
}
function pushHist() {
  HIST.forEach(k => { const v = $(k) && $(k).value.trim(); if (v) S.hist[k] = [v, ...(S.hist[k] || []).filter(x => x !== v)].slice(0, 12); });
  renderHist(); save();
}
const val = id => ($(id) ? $(id).value.trim() : (S.c[id] || '').trim());

/* ---------- Secciones de un sistema (reutilizables) ---------- */
const ck = (f, id, label, m, desc) => `<button type="button" class="ck${desc ? ' d' : ''}" data-f="${f}" data-id="${id}" data-q="${esc(norm(label))}"${m ? ` data-m="${m}"` : ''}><span class="bx"></span><span>${esc(label)}${desc ? `<small>${esc(desc)}</small>` : ''}</span></button>`;
const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
function prefill(fid, id) {
  const d = I.d, nombre = val('colNombre');
  const m = { avalab: { nombre, email: d.email, documento: d.cedula }, pacs: { email: d.email, telefono: d.contacto }, bio: { departamento: d.areaTrabajo } };
  return (m[fid] && m[fid][id]) || '';
}
const campoVal = (fid, id) => { const v = FS(fid).campos[id]; return v != null && v !== '' ? v : prefill(fid, id); };

function sectionsHTML(fid, start, prefix) {
  const F = FORMS[fid], st = FS(fid); let k = 0;
  const num = () => { k++; return prefix ? `${prefix}.${k}` : String(start + k - 1); };
  return F.secciones.map(sec => {
    if (sec.tipo === 'encabezado') return '';
    if (sec.tipo === 'campos') return `<section class="card"><h2>${num()}. ${esc(cap(sec.titulo))}</h2><div class="grid">${sec.campos.map(c =>
      `<label class="f${c.full ? ' full' : ''}">${esc(c.label.replace(/:$/, ''))}<input data-f="${fid}" data-campo="${c.id}" value="${esc(campoVal(fid, c.id))}" placeholder="${esc(c.ph || '')}"></label>`).join('')}</div></section>`;
    if (sec.tipo === 'grilla') return `<section class="card"><h2>${num()}. ${esc(sec.titulo)} <small data-f="${fid}" data-cnt="${sec.id}"></small></h2>${sec.unico ? '<p class="note">Solo se puede elegir uno con ✓.</p>' : ''}<div class="chips">${sec.items.map((it, i) => ck(fid, `${sec.id}-${i}`, it, st.marks[`${sec.id}-${i}`], sec.desc && sec.desc[i])).join('')}</div></section>`;
    if (sec.tipo === 'modulos') {
      const groups = [];
      sec.hojas.forEach((h, pg) => h.forEach((col, c) => col.forEach((g, gi) => groups.push({ g, pre: `${sec.id}-${pg}-${c}-${gi}` }))));
      return `<section class="card"><h2>${num()}. ${esc(sec.ui || sec.titulo)} <small data-f="${fid}" data-cnt="${sec.id}"></small></h2>
        <div class="tools"><input type="search" data-f="${fid}" data-buscar placeholder="Buscar opción…"><button type="button" data-solo>${onlySel ? 'Ver todos' : 'Ver solo marcados'}</button><button type="button" data-f="${fid}" data-limpiar="${sec.id}">Quitar marcas</button></div>
        <div class="mods" data-mods="${fid}">${groups.map(({ g, pre }) => `<div class="grp" data-f="${fid}" data-g="${pre}"><header><h3>${esc(g.t)} <span class="cnt"></span></h3><button type="button" data-f="${fid}" data-all="${pre}">Todos</button></header>${g.i.map((it, ii) => ck(fid, `${pre}-${ii}`, it, st.marks[`${pre}-${ii}`])).join('')}</div>`).join('')}</div></section>`;
    }
    return '';
  }).join('');
}

/* ---------- Ficha de ingreso ---------- */
function validCedula(c) {
  c = (c || '').replace(/\D/g, '');
  if (!(c.length === 10 || (c.length === 13 && c.endsWith('001')))) return false;
  const p = +c.slice(0, 2), t = +c[2];
  if (!((p >= 1 && p <= 24) || p === 30) || t > 5) return c.length === 13; // RUC de sociedades: no se valida
  let s = 0;
  for (let i = 0; i < 9; i++) { let v = +c[i] * (i % 2 ? 1 : 2); if (v > 9) v -= 9; s += v; }
  return (10 - s % 10) % 10 === +c[9];
}
const inp = (k, label, o = {}) => `<label class="f${o.full ? ' full' : ''}">${esc(label)}<input data-i="${k}" type="${o.type || 'text'}" value="${esc(I.d[k] || '')}" placeholder="${esc(o.ph || '')}"${o.im ? ` inputmode="${o.im}"` : ''}${o.list ? ` list="${o.list}"` : ''}></label>`;
const sel = (k, label, opts) => `<label class="f">${esc(label)}<select data-i="${k}"><option value="">Seleccione…</option>${opts.map(o => `<option${I.d[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
const radios = (k, label, opts) => `<div class="f full"><label class="f">${esc(label)}</label><div class="opts">${opts.map(o => { const id = o.id || o, l = o.label || o;
  return `<label class="opt"><input type="radio" name="${k}" data-i="${k}" value="${esc(id)}"${I.d[k] === id ? ' checked' : ''}>${esc(l)}</label>`; }).join('')}</div></div>`;

const pagoTxt = () => I.d.vinc ? ING.pagos[I.d.vinc] : '';
const srvActivos = () => (ING.servicios || []).filter(s => I.srv && I.srv[s.id]);
const srvVal = (s, c) => { const v = I.d[`${s.id}_${c.id}`] || ''; return c.tipo === 'date' ? fdate(v) : v; };
function serviciosHTML() {
  I.srv = I.srv || {};
  return (ING.servicios || []).map(s => {
    const on = !!I.srv[s.id];
    const campos = s.campos.map(c => {
      const k = `${s.id}_${c.id}`;
      if (c.tipo === 'radio') return radios(k, c.label, c.opciones);
      return inp(k, c.label, { type: c.tipo || 'text', im: c.im });
    }).join('');
    const pago = s.pago ? `<div class="f full"><label class="f">Forma de pago (automática)</label><p class="desc" style="margin:4px 0 0">${I.d.vinc ? esc(pagoTxt()) : 'Seleccione el tipo de vinculación en la sección 4.'}</p></div>` : '';
    return `<div class="sys"><label><input type="checkbox" data-srv="${s.id}"${on ? ' checked' : ''}><span><b>${esc(s.label)}</b><small>${esc(s.desc || '')}</small></span></label>
      ${on ? `<div class="body"><div class="card"><div class="grid">${campos}${pago}</div></div></div>` : ''}</div>`;
  }).join('');
}
function ingresoHTML() {
  const d = I.d, rol = d.vinc === 'rol';
  const ced = d.cedula ? (validCedula(d.cedula) ? '' : '<span class="lock">Revise la cédula / RUC: el número no es válido.</span>') : '';
  return `
  <section class="card"><h2>3. Datos personales <small>formato ${esc(ING.codigo)} · nombres y cargo se toman de la sección 2</small></h2><div class="grid">
    ${inp('cedula', 'Cédula / RUC', { im: 'numeric', ph: '10 o 13 dígitos' })}
    ${inp('msp', 'Número de registro MSP', { ph: 'Si aplica (médicos y enfermeros)' })}
    ${sel('tipoPersonal', 'Tipo de personal', ING.tiposPersonal)}
    ${inp('areaTrabajo', 'Área de trabajo', { ph: 'Ej.: Emergencia, Imagen, Laboratorio' })}
    ${inp('direccion', 'Dirección de domicilio', { full: true })}
    ${inp('contacto', 'Contacto (celular)', { type: 'tel', im: 'tel', ph: '09XXXXXXXX' })}
    ${inp('email', 'E-mail', { type: 'email' })}
    ${sel('estadoCivil', 'Estado civil', ING.estadosCiviles)}
    ${inp('fechaNac', 'Fecha de nacimiento', { type: 'date' })}
    ${inp('lugarNac', 'Lugar de nacimiento')}
    ${inp('consultorio', 'Número de consultorio (si posee consultorio en el bloque de consultorios en Medihospital)', { full: true })}
  </div><div id="cedMsg" style="margin-top:8px">${ced}</div></section>
  <section class="card"><h2>4. Tipo de vinculación</h2><div class="grid">
    ${radios('vinc', 'El personal ingresa', ING.vinculacion)}
    ${inp('fechaIngreso', 'Fecha de ingreso', { type: 'date' })}
  </div></section>
  <section class="card"><h2>5. Datos bancarios</h2><div class="grid">
    ${sel('banco', 'Banco / cooperativa', ING.bancos)}
    ${d.banco === 'Otro' ? inp('bancoOtro', 'Nombre del banco') : '<span></span>'}
    ${radios('tipoCuenta', 'Tipo de cuenta', ING.tiposCuenta)}
    ${inp('cuenta', 'Número de cuenta', { im: 'numeric' })}
    ${inp('titular', 'Titular de la cuenta', { ph: 'Si es distinto del colaborador' })}
  </div></section>
  <section class="card"><h2>6. Servicios que usará el colaborador <small>marque ✓ para desplegar sus datos</small></h2>
    ${serviciosHTML()}
  </section>
  <section class="card"><h2>7. Sistemas y accesos a habilitar <small>marque ✓ para desplegar las opciones de cada uno</small></h2>
    ${ING.sistemas.map(s => {
      const off = s.soloRol && !rol, on = !!I.sis[s.id] && !off;
      return `<div class="sys${off ? ' off' : ''}"><label><input type="checkbox" data-sis="${s.id}"${on ? ' checked' : ''}${off ? ' disabled' : ''}>
        <span><b>${esc(s.label)}</b><small>${esc(s.desc)}</small>${off ? '<br><span class="lock">Solo se habilita para personal a rol.</span>' : ''}</span></label>
        ${on ? `<div class="body">${FORMS[s.id].descripcion ? `<p class="desc">${esc(FORMS[s.id].descripcion)}</p>` : ''}${sectionsHTML(s.id, 1, `7.${ING.sistemas.indexOf(s) + 1}`)}</div>` : ''}</div>`;
    }).join('')}
  </section>`;
}
const sisActivos = () => ING.sistemas.filter(s => I.sis[s.id] && !(s.soloRol && I.d.vinc !== 'rol'));

/* ---------- Render ---------- */
function renderForm() {
  document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === cur ? 'page' : 'false'));
  if (cur === 'ingreso') {
    $('secs').innerHTML = '';
    $('ing').innerHTML = ingresoHTML();
    $('nFirmas').textContent = 8;
  } else {
    const F = FORMS[cur];
    $('ing').innerHTML = '';
    $('secs').innerHTML = (F.descripcion ? `<p class="desc">${esc(F.descripcion)}</p>` : '') + sectionsHTML(cur, 3);
    $('nFirmas').textContent = 3 + F.secciones.filter(s => s.tipo !== 'encabezado').length;
  }
  renderSigs(); refresh(); document.querySelectorAll('[data-mods]').forEach(m => filter(m.dataset.mods));
}
function rerenderIng() { const y = window.scrollY; $('ing').innerHTML = ingresoHTML(); refresh(); document.querySelectorAll('[data-mods]').forEach(m => filter(m.dataset.mods)); window.scrollTo(0, y); }

/* ---------- Marcas ---------- */
const secOf = (f, id) => FORMS[f].secciones.find(s => s.id === id.split('-')[0]);
function setMark(f, id, m) {
  const st = FS(f);
  if (m) st.marks[id] = m; else delete st.marks[id];
  const el = document.querySelector(`.ck[data-f="${f}"][data-id="${id}"]`);
  if (el) m ? el.dataset.m = m : el.removeAttribute('data-m');
}
document.querySelector('main').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.dataset.f, st = f && FS(f);
  if (b.dataset.id) {
    const id = b.dataset.id, next = st.marks[id] === mark ? null : mark, sec = secOf(f, id);
    if (next === 'v' && sec && sec.unico) Object.keys(st.marks).filter(k => k.startsWith(sec.id + '-') && st.marks[k] === 'v').forEach(k => setMark(f, k, null));
    setMark(f, id, next);
  } else if (b.dataset.all) {
    const ids = [...document.querySelectorAll(`.grp[data-f="${f}"][data-g="${b.dataset.all}"] .ck`)].map(x => x.dataset.id);
    const all = ids.every(i => st.marks[i] === mark);
    ids.forEach(i => setMark(f, i, all ? null : mark));
  } else if (b.dataset.limpiar) {
    Object.keys(st.marks).filter(k => k.startsWith(b.dataset.limpiar + '-')).forEach(k => setMark(f, k, null));
  } else if ('solo' in b.dataset) {
    onlySel = !onlySel; document.querySelectorAll('[data-solo]').forEach(x => x.textContent = onlySel ? 'Ver todos' : 'Ver solo marcados');
  } else return;
  save(); refresh(); document.querySelectorAll('[data-mods]').forEach(m => filter(m.dataset.mods));
});
function filter(f) {
  const inpEl = document.querySelector(`[data-buscar][data-f="${f}"]`); if (!inpEl) return;
  const q = norm(inpEl.value.trim()), st = FS(f);
  document.querySelectorAll(`.grp[data-f="${f}"]`).forEach(g => {
    const title = norm(g.querySelector('h3').textContent); let vis = 0;
    g.querySelectorAll('.ck').forEach(l => {
      const ok = (!q || l.dataset.q.includes(q) || title.includes(q)) && (!onlySel || st.marks[l.dataset.id]);
      l.classList.toggle('hide', !ok); vis += ok;
    });
    g.classList.toggle('hide', !vis);
  });
}
function counts(f, prefix) {
  const m = FS(f).marks, ks = Object.keys(m).filter(k => k.startsWith(prefix));
  return { v: ks.filter(k => m[k] === 'v').length, x: ks.filter(k => m[k] === 'x').length };
}
const cntTxt = c => [c.v && `${c.v} ✓`, c.x && `${c.x} ✕`].filter(Boolean).join(' · ');
function refresh() {
  document.querySelectorAll('[data-cnt]').forEach(s => s.textContent = cntTxt(counts(s.dataset.f, s.dataset.cnt + '-')));
  document.querySelectorAll('.grp').forEach(g => g.querySelector('.cnt').textContent = cntTxt(counts(g.dataset.f, g.dataset.g + '-')));
  const col = esc(val('colNombre') || 'sin colaborador');
  if (cur === 'ingreso') {
    const a = sisActivos();
    const sv = srvActivos();
    $('sum').innerHTML = `<b>${esc(ING.nombre)}</b> · ${col} · ${[...sv, ...a].length ? [...sv, ...a].map(s => esc(s.label)).join(', ') : 'sin servicios ni sistemas'}`;
  } else {
    const all = counts(cur, '');
    $('sum').innerHTML = `<b>${esc(FORMS[cur].nombre)}</b> · ${col} · ${all.v} ✓ · ${all.x} ✕`;
  }
}

/* ---------- Entradas ---------- */
document.querySelector('main').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.campo) { FS(t.dataset.f).campos[t.dataset.campo] = t.value; save(); }
  if ('buscar' in t.dataset) filter(t.dataset.f);
  if (t.dataset.i && t.type !== 'radio' && t.tagName !== 'SELECT') {
    I.d[t.dataset.i] = t.value; saveI();
    if (t.dataset.i === 'cedula') $('cedMsg').innerHTML = t.value && !validCedula(t.value) ? '<span class="lock">Revise la cédula / RUC: el número no es válido.</span>' : '';
  }
  if (COMMON.includes(t.id) || HIST.includes(t.id) || rolesOf(cur).some(r => r.name === t.id)) { S.c[t.id] = t.value; save(); }
  $('msg').textContent = ''; refresh();
});
document.querySelector('main').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.sis) { I.sis[t.dataset.sis] = t.checked; saveI(); rerenderIng(); return; }
  if (t.dataset.srv) { I.srv = I.srv || {}; I.srv[t.dataset.srv] = t.checked; saveI(); rerenderIng(); return; }
  if (t.dataset.i && (t.type === 'radio' || t.tagName === 'SELECT')) {
    I.d[t.dataset.i] = t.value; saveI();
    if (t.dataset.i === 'vinc' || t.dataset.i === 'banco') rerenderIng();
    if (t.dataset.i === 'tipoPersonal') renderSigs();
  }
});
$('tactil').onchange = e => { tactil = e.target.checked; renderSigs(); };
document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
  mark = b.dataset.mark;
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
});

/* ---------- Firmas táctiles ---------- */
function sigState(f, k) { const o = (SIG[f] = SIG[f] || {}); return (o[k] = o[k] || { strokes: [], at: null }); }
function renderSigs() {
  const ph = { col: 'Si se deja vacío, se usa el colaborador', sol: 'Si se deja vacío, se usa el solicitante', eje: 'Nombre de quien ejecuta en TIC\'S' };
  $('tactil').checked = tactil;
  $('sigs').innerHTML = rolesOf(cur).map(r => `<div class="sig" data-role="${r.k}">
    <h3>${esc(r.t)}</h3>
    <label class="f">Nombre y cargo<input id="${r.name}" list="h-${r.name}" placeholder="${esc(ph[r.k] || '')}"></label>
    ${tactil ? `<div class="pad"><canvas></canvas><span>Firme aquí</span></div>
    <div class="sigrow"><span class="when"></span><button type="button" data-clear>Borrar</button></div>` : `<p class="note" style="margin:0">Firma a mano en el documento impreso.</p>`}
    ${r.sello && needsSello() ? `<div class="sello"><b style="color:var(--ink)">Lleva sello</b><label>Subir foto del sello (opcional)<input type="file" accept="image/*" id="selloIn"></label><span id="selloPrev"></span></div>` : ''}</div>`).join('');
  rolesOf(cur).forEach(r => { $(r.name).value = S.c[r.name] ?? r.def ?? ''; });
  if (tactil) document.querySelectorAll('.sig').forEach(box => initPad(box, sigState(cur, box.dataset.role)));
  if ($('selloIn')) { $('selloIn').onchange = loadSello; showSello(); }
}
function showSello() {
  if (!$('selloPrev')) return;
  $('selloPrev').innerHTML = SELLO ? `<img src="${SELLO.data}" alt="Sello"> <button type="button" id="selloX">Quitar</button>` : 'Opcional';
  if ($('selloX')) $('selloX').onclick = () => { SELLO = null; $('selloIn').value = ''; showSello(); };
}
function loadSello(e) {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const sc = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    SELLO = { data: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height }; URL.revokeObjectURL(url); showSello();
  };
  img.src = url;
}
function initPad(box, st) {
  const cv = box.querySelector('canvas'), padEl = box.querySelector('.pad'), ctx = cv.getContext('2d'), when = box.querySelector('.when');
  const ui = () => { padEl.classList.toggle('has', st.strokes.length > 0); when.textContent = st.at ? 'Firmado: ' + fechaTxt(st.at) : 'Sin firmar'; };
  const draw = () => {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); paint(ctx, st.strokes, w, h, 2.4);
  };
  const ro = new ResizeObserver(draw); ro.observe(cv);
  let curS = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); curS = [pt(e)]; st.strokes.push(curS); });
  cv.addEventListener('pointermove', e => { if (!curS) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => curS.push(pt(ev))); draw(); });
  const end = () => { if (!curS) return; curS = null; if (!st.at) st.at = nowLocal(); ui(); draw(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  box.querySelector('[data-clear]').onclick = () => { st.strokes = []; st.at = null; ui(); draw(); };
  ui(); draw();
}
function paint(ctx, strokes, w, h, lw) {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#0b2a6b'; ctx.fillStyle = '#0b2a6b'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  strokes.forEach(s => {
    const P = s.map(([x, y]) => [x * w, y * h]);
    if (P.length === 1) { ctx.beginPath(); ctx.arc(P[0][0], P[0][1], lw / 2, 0, 7); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
    const L = P[P.length - 1]; ctx.lineTo(L[0], L[1]); ctx.stroke();
  });
}
function sigImage(f, k) {
  const st = sigState(f, k); if (!tactil || !st.strokes.length) return null;
  const pad = document.querySelector(`.sig[data-role="${k}"] canvas`);
  const W = 1200, H = Math.round(W * ((pad && pad.clientHeight) || 170) / ((pad && pad.clientWidth) || 340));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  paint(c.getContext('2d'), st.strokes, W, H, W / 140);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  st.strokes.flat().forEach(([x, y]) => { x0 = Math.min(x0, x * W); x1 = Math.max(x1, x * W); y0 = Math.min(y0, y * H); y1 = Math.max(y1, y * H); });
  const m = W / 50; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W, x1 + m); y1 = Math.min(H, y1 + m);
  const o = document.createElement('canvas'); o.width = Math.max(1, x1 - x0); o.height = Math.max(1, y1 - y0);
  o.getContext('2d').drawImage(c, -x0, -y0);
  return { data: o.toDataURL('image/png'), w: o.width, h: o.height, at: st.at };
}

/* ---------- Logo ---------- */
let logoData = null;
fetch('logo.png').then(r => r.blob()).then(b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }))
  .then(d => logoData = d).catch(() => {});

/* ---------- PDF ---------- */
const NAVY = [31, 56, 100], RED = [214, 49, 43];
const bancoTxt = () => I.d.banco === 'Otro' ? (I.d.bancoOtro || 'Otro') : (I.d.banco || '');
const vincTxt = () => (ING.vinculacion.find(v => v.id === I.d.vinc) || {}).label || '';

function buildPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const X = 12, W = 186, BOTTOM = 285, LW = 78;
  doc.setLineWidth(0.2); doc.setDrawColor(0);
  const font = (sz, bold, col = [0, 0, 0]) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(sz); doc.setTextColor(...col); };
  const fit = (s, maxW, sz, bold) => { font(sz, bold); while (doc.getTextWidth(s) > maxW && sz > 5) { sz -= 0.25; doc.setFontSize(sz); } return sz; };
  const center = (s, cx, y, sz, bold, col, maxW) => { if (maxW) sz = fit(s, maxW, sz, bold); font(sz, bold, col); doc.text(s, cx, y, { align: 'center', baseline: 'middle' }); };
  const ensure = (y, h) => { if (y + h > BOTTOM) { doc.addPage(); return 12; } return y; };
  const bar = (y, s, h = 5.2, fill = NAVY) => { doc.setFillColor(...fill); doc.rect(X, y, W, h, 'FD'); center(s, X + W / 2, y + h / 2 + 0.2, 8.6, true, [255, 255, 255], W - 4); return y + h; };
  const box = (x, y, m, s = 2.6) => {
    doc.setLineWidth(0.2); doc.setDrawColor(0); doc.rect(x, y, s, s);
    if (m === 'v') { doc.setLineWidth(0.45); doc.line(x + 0.5, y + s * 0.55, x + s * 0.4, y + s - 0.5); doc.line(x + s * 0.4, y + s - 0.5, x + s - 0.35, y + 0.4); }
    if (m === 'x') { doc.setLineWidth(0.45); doc.setDrawColor(...RED); doc.line(x + 0.45, y + 0.45, x + s - 0.45, y + s - 0.45); doc.line(x + s - 0.45, y + 0.45, x + 0.45, y + s - 0.45); doc.setDrawColor(0); }
    doc.setLineWidth(0.2);
  };
  const row = (y, label, v, h = 5) => {
    doc.rect(X, y, LW, h); doc.rect(X + LW, y, W - LW, h);
    center(label, X + LW / 2, y + h / 2 + 0.2, 8.6, true, undefined, LW - 4);
    center(v, X + LW + (W - LW) / 2, y + h / 2 + 0.2, 8.6, false, undefined, W - LW - 4);
    return y + h;
  };
  // filas de pares etiqueta/valor; items: [label, valor, full]
  const pairs = (y, items) => {
    const L = 34, V = W / 2 - L, rows = [];
    items.forEach(it => { const last = rows[rows.length - 1]; if (!it[2] && last && last.length === 1 && !last[0][2]) last.push(it); else rows.push([it]); });
    rows.forEach(r => {
      y = ensure(y, 5);
      r.forEach((it, j) => {
        const x = X + j * (W / 2), vw = it[2] ? W - L : V;
        doc.rect(x, y, L, 5); doc.rect(x + L, y, vw, 5);
        center(it[0], x + L / 2, y + 2.7, 8, true, undefined, L - 3);
        center(it[1] || '', x + L + vw / 2, y + 2.7, 8.4, false, undefined, vw - 4);
      });
      if (r.length === 1 && !r[0][2]) doc.rect(X + W / 2, y, W / 2, 5);
      y += 5;
    });
    return y;
  };
  const grid = (y, sec, mk) => {
    const n = sec.cols || 5, cw = W / n, rowH = sec.desc ? 7.6 : 5.2, rows = Math.ceil(sec.items.length / n), h = rows * rowH + 1.4;
    y = ensure(y, h + 5.2); y = bar(y, sec.titulo);
    doc.rect(X, y, W, h);
    sec.items.forEach((it, i) => {
      const cx = X + (i % n) * cw + 2.2, cy = y + 0.9 + Math.floor(i / n) * rowH + rowH / 2, d = sec.desc && sec.desc[i];
      box(cx, cy - (d ? 2.4 : 1.3), mk(i));
      font(fit(it, cw - 6.5, d ? 7.2 : 6.8, !!d), !!d); doc.text(it, cx + 3.6, cy + (d ? -1.05 : 0.15), { baseline: 'middle' });
      if (d) { font(fit(d, cw - 6.5, 6, false), false, [80, 86, 100]); doc.text(d, cx + 3.6, cy + 1.9, { baseline: 'middle' }); }
    });
    return y + h;
  };
  const encabezado = (y, sec) => {
    y = ensure(y, 30); y = bar(y, sec.titulo);
    const LG = 50;
    doc.rect(X, y, W - LG, 5); doc.rect(X + W - LG, y, LG, 5);
    center(sec.sub, X + (W - LG) / 2, y + 2.7, 8.6, true, undefined, W - LG - 4);
    let lx = X + W - LG + 2.5;
    box(lx, y + 1.2, 'v', 2.4); font(6.3, false); doc.text(LEY.v, lx + 3.3, y + 2.7, { baseline: 'middle' });
    lx += 6 + doc.getTextWidth(LEY.v);
    box(lx, y + 1.2, 'x', 2.4); font(fit(LEY.x, X + W - lx - 4.5, 6.3, false), false); doc.text(LEY.x, lx + 3.3, y + 2.7, { baseline: 'middle' });
    return y + 5;
  };
  const modulos = (y, sec, marks, fill) => {
    const cw = W / 3;
    const units = col => col.reduce((a, g, gi) => a + 2.0 + g.i.length + (gi ? 0.6 : 0), 0);
    const draw = (y, pg, maxH) => {
      const page = sec.hojas[pg], maxU = Math.max(...page.map(units)) + 0.6;
      const lh = Math.min(3.55, maxH ? maxH / maxU : 3.55), h = maxH || maxU * lh;
      doc.rect(X, y, W, h);
      page.forEach((col, c) => {
        let cy = y + 0.6 * lh; const cx = X + c * cw + 2;
        col.forEach((g, gi) => {
          if (gi) cy += 0.6 * lh;
          font(9.2, true); doc.text(g.t, cx, cy + 0.9 * lh); cy += 2.0 * lh;
          g.i.forEach((it, ii) => {
            box(cx + 0.3, cy - lh * 0.5 - 1.15, marks[`${sec.id}-${pg}-${c}-${gi}-${ii}`], 2.4);
            font(fit(it, cw - 8, 7, false), false); doc.text(it, cx + 4, cy - lh * 0.5 + 0.1, { baseline: 'middle' });
            cy += lh;
          });
        });
      });
      return y + h;
    };
    if (fill) { // Mi Médico Plus solo: hoja 1 llena el resto de la página, hoja 2 en página nueva
      y = bar(y, sec.titulo);
      draw(y, 0, BOTTOM - y);
      sec.hojas.slice(1).forEach((_, i) => { doc.addPage(); y = draw(12, i + 1); });
      return y;
    }
    sec.hojas.forEach((page, pg) => {
      const h = (Math.max(...page.map(units)) + 0.6) * 3.55;
      y = ensure(y, h + (pg ? 0 : 5.2));
      if (!pg) y = bar(y, sec.titulo);
      y = draw(y, pg);
    });
    return y;
  };
  const sections = (y, fid, fill) => {
    const F = FORMS[fid], st = FS(fid);
    F.secciones.forEach(sec => {
      if (sec.tipo === 'grilla') y = grid(y, sec, i => st.marks[`${sec.id}-${i}`]);
      else if (sec.tipo === 'campos') { y = ensure(y, 10.2); y = bar(y, sec.titulo); y = pairs(y, sec.campos.map(c => [c.label, campoVal(fid, c.id), c.full])); }
      else if (sec.tipo === 'encabezado') y = encabezado(y, sec);
      else if (sec.tipo === 'modulos') y = modulos(y, sec, st.marks, fill);
    });
    return y;
  };
  const header = (titulo, desc) => {
    let y = 10;
    doc.rect(X, y, 68, 17); doc.rect(X + 68, y, W - 68, 17);
    if (logoData) doc.addImage(logoData, 'PNG', X + 9, y + 3.2, 50, 50 * 103 / 469);
    else center('medilab', X + 34, y + 8.5, 18, true, NAVY);
    center("TIC'S", X + 68 + (W - 68) / 2, y + 5.8, 10, true);
    center('Departamento de Tecnologías de la Información y Comunicación', X + 68 + (W - 68) / 2, y + 11.2, 8.8, true);
    y = bar(y + 17, titulo);
    if (desc) { doc.rect(X, y, W, 4.6); center(desc, X + W / 2, y + 2.45, 7.6, false, NAVY, W - 4); y += 4.6; }
    return y;
  };
  const infoGeneral = (y, motivoDef) => {
    y = bar(y, 'INFORMACIÓN GENERAL');
    y = row(y, 'Área solicitante:', val('area').toUpperCase());
    y = row(y, 'Nombre del solicitante:', val('solNombre'));
    y = row(y, 'Cargo del solicitante:', val('solCargo'));
    y = row(y, 'Fecha y Hora de solicitud:', fechaTxt($('fecha').value));
    font(8.6, false); const ml = doc.splitTextToSize(val('motivo') || motivoDef || '', W - LW - 8).slice(0, 6);
    const mh = Math.max(motivoDef ? 7 : 12, ml.length * 3.8 + 4);
    doc.rect(X, y, LW, mh); doc.rect(X + LW, y, W - LW, mh);
    center('Motivo para habilitar los permisos:', X + LW / 2, y + mh / 2, 8.6, true, NAVY);
    font(8.6, false); ml.forEach((l, i) => doc.text(l, X + LW + (W - LW) / 2, y + mh / 2 - (ml.length - 1) * 1.9 + i * 3.8, { align: 'center', baseline: 'middle' }));
    return y + mh;
  };
  const firmas = (y, roles) => {
    font(7.8, false);
    const obsLines = val('obs') ? doc.splitTextToSize(val('obs'), W - 38) : [];
    const obsH = Math.max(5, obsLines.length * 3.3 + 1.8);
    const SELLO_H = 34, conSello = r => r.sello && needsSello();
    const need = sigH => roles.reduce((t, r) => t + 15.2 + (conSello(r) ? SELLO_H : sigH) + (r.k === 'aut' ? obsH : 0), 0);
    let sigH = 20;
    if (y + need(sigH) > BOTTOM) { sigH = 16; if (y + need(sigH) > BOTTOM) { doc.addPage(); y = 12; sigH = 20; } }
    roles.forEach(r => {
      const name = nombreFirma(r), img = sigImage(cur, r.k);
      y = bar(y, r.t + ':');
      // fila del nombre + fecha y hora pequeñas para llenar a mano
      const FW = 74;
      doc.rect(X, y, W - FW, 5); doc.rect(X + W - FW, y, FW, 5);
      font(8.6, true, NAVY); doc.text('Nombre:', X + 1.5, y + 2.7, { baseline: 'middle' });
      const nw = doc.getTextWidth('Nombre: '); font(fit(name, W - FW - nw - 4, 8.6, false), false); doc.text(name, X + 1.5 + nw, y + 2.7, { baseline: 'middle' });
      const fh = img ? `Fecha: ${fechaTxt(img.at).replace(' | ', '   Hora: ')}` : 'Fecha (aaaa/mm/dd): _____/___/___   Hora: ___:___';
      font(fit(fh, FW - 4, 7.6, false), false, [60, 60, 60]); doc.text(fh, X + W - FW + 2, y + 2.7, { baseline: 'middle' });
      y += 5;
      if (r.k === 'aut') {
        doc.rect(X, y, 34, obsH); doc.rect(X + 34, y, W - 34, obsH);
        center('Observaciones:', X + 17, y + 2.7, 8.6, true, NAVY);
        font(7.8, false); obsLines.forEach((l, i) => doc.text(l, X + 36, y + 3.3 + i * 3.3));
        y += obsH;
      }
      const h = conSello(r) ? SELLO_H : sigH;
      const cols = conSello(r) ? [['Firma', W * 0.45], ['Sello', W * 0.55]] : [['Firma', W]];
      const put = (im, cx, cw) => { const mw = Math.min(cw - 8, 90), mh = h - 3; let w = mw, hh = w * im.h / im.w; if (hh > mh) { hh = mh; w = hh * im.w / im.h; } doc.addImage(im.data, im.data.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG', cx + (cw - w) / 2, y + (h - hh) / 2, w, hh); };
      let x = X;
      cols.forEach(([lab, cw]) => {
        doc.rect(x, y, cw, h); doc.rect(x, y + h, cw, 5);
        center(lab, x + cw / 2, y + h + 2.7, 8.6, true);
        if (lab === 'Firma' && img) put(img, x, cw);
        if (lab === 'Sello' && SELLO) put(SELLO, x, cw);
        x += cw;
      });
      y += h + 5;
    });
    return y;
  };
  let y, title;
  if (cur === 'ingreso') {
    title = ING.titulo;
    y = header(ING.titulo, `${ING.codigo} · Registro de datos del personal y habilitación de sistemas y accesos`);
    y = infoGeneral(y, 'Ingreso de nuevo personal');
    y = bar(y, 'DATOS PERSONALES DEL COLABORADOR');
    const d = I.d;
    y = pairs(y, [['Nombres y apellidos:', val('colNombre'), true], ['Cédula / RUC:', d.cedula], ['Registro MSP:', d.msp], ['Cargo:', val('colCargo')], ['Área de trabajo:', d.areaTrabajo],
      ['Tipo de personal:', d.tipoPersonal], ['Estado civil:', d.estadoCivil], ['Fecha nacimiento:', fdate(d.fechaNac)], ['Lugar nacimiento:', d.lugarNac],
      ['Contacto:', d.contacto], ['E-mail:', d.email], ['Dirección:', d.direccion, true], ['N.º consultorio:', d.consultorio, true]]);
    y = grid(y, { titulo: 'TIPO DE VINCULACIÓN', cols: 3, items: [...ING.vinculacion.map(v => v.label), 'Fecha de ingreso: ' + (fdate(d.fechaIngreso) || '____/____/______')] }, i => ING.vinculacion[i] && ING.vinculacion[i].id === d.vinc ? 'v' : null);
    y = ensure(y, 15.2); y = bar(y, 'DATOS BANCARIOS');
    y = pairs(y, [['Banco:', bancoTxt()], ['Tipo de cuenta:', d.tipoCuenta], ['N.º de cuenta:', d.cuenta], ['Titular:', d.titular || val('colNombre')]]);
    y = grid(y, { titulo: 'SERVICIOS QUE USARÁ EL COLABORADOR', cols: 4, items: ING.servicios.map(s => s.label) }, i => srvActivos().includes(ING.servicios[i]) ? 'v' : null);
    srvActivos().forEach(s => {
      y = ensure(y, 5 + 5 * Math.ceil((s.campos.length + (s.pago ? 2 : 0)) / 2)); y = bar(y, 'Servicio: ' + s.label, 4.6);
      const items = s.campos.map(c => [c.label.replace(/ \/ /g, '/') + ':', srvVal(s, c)]);
      if (s.pago) items.push(['Forma de pago:', pagoTxt(), true]);
      y = pairs(y, items);
    });
    y = grid(y, { titulo: 'SISTEMAS Y ACCESOS A HABILITAR', cols: 5, items: ING.sistemas.map(s => s.label) }, i => sisActivos().includes(ING.sistemas[i]) ? 'v' : null);
    if (d.vinc === 'sp') { doc.rect(X, y, W, 4.6); center('Registro biométrico: no aplica para servicios profesionales.', X + W / 2, y + 2.45, 7.4, false, RED); y += 4.6; }
    sisActivos().forEach(s => {
      const F = FORMS[s.id];
      y = ensure(y, 40); y += 2;
      y = bar(y, `SISTEMA: ${s.label.toUpperCase()}`, 6, [20, 30, 50]);
      if (F.descripcion) { doc.rect(X, y, W, 4.6); center(F.descripcion, X + W / 2, y + 2.45, 7.6, false, NAVY, W - 4); y += 4.6; }
      y = sections(y, s.id, false);
    });
    y = firmas(y + 2, ING.firmas);
  } else {
    const F = FORMS[cur]; title = F.titulo;
    y = header(F.titulo, F.descripcion);
    y = infoGeneral(y);
    y = bar(y, 'DETALLES DEL COLABORADOR PARA HABILITAR PERMISOS');
    y = row(y, 'Nombre del colaborador:', val('colNombre'));
    y = row(y, 'Cargo del colaborador:', val('colCargo'));
    y = sections(y, cur, true);
    y = firmas(y, DEFAULT_ROLES);
  }
  const N = doc.getNumberOfPages(), who = cur === 'ingreso' ? ING.nombre : 'Formulario ' + FORMS[cur].sistema;
  for (let p = 1; p <= N; p++) {
    doc.setPage(p); font(6.5, false, [120, 120, 120]);
    doc.text(`${who} · ${val('colNombre')} · generado ${fechaTxt(nowLocal())}`, X, 292);
    doc.text(`Hoja ${p} de ${N}`, X + W, 292, { align: 'right' });
  }
  doc.setProperties({ title: `${title} - ${val('colNombre')}`, author: "TIC'S Medilab" });
  return doc;
}

/* ---------- Resumen para el correo ---------- */
function gruposDe(fid, prefijo = '') {
  const F = FORMS[fid], st = FS(fid), out = [];
  const add = (titulo, items, key) => { const v = [], x = []; items.forEach((it, i) => { const m = st.marks[key(i)]; if (m === 'v') v.push(it); if (m === 'x') x.push(it); }); if (v.length || x.length) out.push({ titulo: prefijo + titulo, habilitar: v, quitar: x }); };
  F.secciones.forEach(sec => {
    if (sec.tipo === 'grilla') add(sec.titulo, sec.items, i => `${sec.id}-${i}`);
    if (sec.tipo === 'modulos') sec.hojas.forEach((h, pg) => h.forEach((col, c) => col.forEach((g, gi) => add('Módulo ' + g.t, g.i, ii => `${sec.id}-${pg}-${c}-${gi}-${ii}`))));
  });
  return out;
}
const camposDe = (fid, prefijo = '') => FORMS[fid].secciones.filter(s => s.tipo === 'campos').flatMap(s => s.campos.map(c => [prefijo + c.label.replace(/:$/, ''), campoVal(fid, c.id)]));
function resumen() {
  const base = {
    area: val('area'), solicitante: val('solNombre'), cargoSolicitante: val('solCargo'), fecha: fechaTxt($('fecha').value),
    motivo: val('motivo'), colaborador: val('colNombre'), cargoColaborador: val('colCargo'), leyenda: LEY, observaciones: val('obs'),
    firmas: rolesOf(cur).map(r => ({ rol: r.t, nombre: nombreFirma(r), firmado: tactil && !!sigState(cur, r.k).strokes.length, fecha: fechaTxt(sigState(cur, r.k).at) })),
  };
  if (cur !== 'ingreso') return { ...base, formulario: FORMS[cur].nombre, sistema: FORMS[cur].sistema, campos: camposDe(cur), grupos: gruposDe(cur) };
  const d = I.d, act = sisActivos();
  return { ...base, motivo: val('motivo') || 'Ingreso de nuevo personal', formulario: ING.nombre, sistema: 'Ingreso de personal',
    campos: [['Cédula / RUC', d.cedula], ['Registro MSP', d.msp], ['Tipo de personal', d.tipoPersonal], ['Área de trabajo', d.areaTrabajo], ['Dirección', d.direccion], ['Contacto', d.contacto], ['E-mail', d.email],
      ['Estado civil', d.estadoCivil], ['Fecha de nacimiento', fdate(d.fechaNac)], ['Lugar de nacimiento', d.lugarNac], ['N.º consultorio', d.consultorio],
      ['Vinculación', vincTxt()], ['Fecha de ingreso', fdate(d.fechaIngreso)], ['Banco', bancoTxt()], ['Tipo de cuenta', d.tipoCuenta], ['N.º de cuenta', d.cuenta], ['Titular', d.titular || val('colNombre')],
      ...srvActivos().flatMap(s => [...s.campos.map(c => [s.label + ' · ' + c.label, srvVal(s, c)]), ...(s.pago ? [[s.label + ' · Forma de pago', pagoTxt()]] : [])]),
      ...act.flatMap(s => camposDe(s.id, s.label + ' · '))],
    grupos: [{ titulo: 'Servicios', habilitar: srvActivos().map(s => s.label), quitar: [] }, { titulo: 'Sistemas y accesos', habilitar: act.map(s => s.label), quitar: [] }, ...act.flatMap(s => gruposDe(s.id, s.label + ' · '))] };
}

/* ---------- Acciones ---------- */
const msg = (t, cls = 'err') => { $('msg').textContent = t; $('msg').className = 'msg ' + cls; };
function check() {
  if (!$('fecha').value) $('fecha').value = nowLocal();
  const req = [['area', 'área solicitante'], ['solNombre', 'solicitante'], ['solCargo', 'cargo del solicitante'], ['colNombre', 'nombre del colaborador'], ['colCargo', 'cargo del colaborador']];
  if (cur !== 'ingreso') req.push(['motivo', 'motivo']);
  const miss = req.filter(([f]) => !val(f)).map(([, n]) => n);
  if (cur === 'ingreso') {
    if (!I.d.cedula) miss.push('cédula / RUC');
    if (!I.d.vinc) miss.push('tipo de vinculación (rol o servicios profesionales)');
  } else if (!Object.keys(FS(cur).marks).length) miss.push('al menos una casilla marcada');
  if ($('enviar').checked) {
    const bad = copias().filter(c => !EMAIL_RE.test(c));
    if (bad.length) miss.push('un correo personal válido (revise: ' + bad.join(', ') + ')');
    if (copias().length > 3) miss.push('máximo 3 correos de copia');
  }
  if (miss.length) msg('Falta completar: ' + miss.join(', ') + '.');
  return !miss.length;
}
const fileName = () => {
  const c = val('colNombre').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_').replace(/^_|_$/g, '') || 'colaborador';
  return cur === 'ingreso' ? `Ingreso_Personal_${c}_${$('fecha').value.slice(0, 10)}.pdf` : `Permisos_${FORMS[cur].archivo}_${c}_${$('fecha').value.slice(0, 10)}.pdf`;
};
const libOk = () => { if (window.jspdf) return true; msg('No se pudo cargar el generador de PDF. Revise la conexión a internet.'); return false; };
let url = null;
$('prev').onclick = () => {
  if (!libOk()) return;
  if (!$('fecha').value) $('fecha').value = nowLocal();
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(buildPDF().output('blob'));
  $('frame').src = url; $('dlg').showModal();
};
let busy = false;
async function generar() {
  if (busy || !libOk()) return;
  if (!check()) { if ($('dlg').open) $('dlg').close(); return; }
  busy = true; $('dl').disabled = true;
  try {
    const doc = buildPDF(), name = fileName();
    doc.save(name); pushHist();
    if (!$('enviar').checked) { msg('PDF generado: ' + name, 'ok'); return; }
    msg('PDF generado. Enviando informe por correo…', 'ok');
    const r = await fetch('/.netlify/functions/enviar', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archivo: name, pdf: doc.output('datauristring').split(',')[1], resumen: resumen(), copia: copias() }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || 'HTTP ' + r.status);
    msg(`PDF generado y enviado a ${j.para}.`, 'ok');
  } catch (e) {
    msg('El PDF se descargó, pero no se pudo enviar el correo: ' + e.message);
  } finally { busy = false; $('dl').disabled = false; }
}
$('dl').onclick = generar; $('dlDlg').onclick = generar;
$('cerrar').onclick = () => $('dlg').close();
$('reset').onclick = () => {
  ['motivo', 'colNombre', 'colCargo', 'obs', 'ejecuta', 'firmaCol'].forEach(k => { if ($(k)) $(k).value = ''; S.c[k] = ''; });
  $('fecha').value = nowLocal();
  Object.keys(FORMS).forEach(k => { S.f[k] = { marks: {}, campos: {} }; });
  Object.keys(SIG).forEach(k => delete SIG[k]);
  I = { d: {}, sis: {}, srv: {} }; SELLO = null; saveI();
  save(); renderForm(); msg(''); window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* ---------- Navegación ---------- */
function route() {
  const h = location.hash.slice(1);
  cur = h === 'ingreso' || FORMS[h] ? h : 'ingreso';
  msg(''); renderForm();
}
window.addEventListener('hashchange', route);
renderHist(); route();
}
