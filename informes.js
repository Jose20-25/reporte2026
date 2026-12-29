// Informes: PDF (por impresión del navegador), Excel (CSV) y resumen para WhatsApp.
import { esc, fmtFecha, nombreMes, ESTADOS, gruposOrdenados, hoyISO, TIPOS_PERSONA, contarPersonas, ESTADOS_ORACION, fmtDinero, ESTADOS_SEGUIMIENTO, EDADES, PRIORIDADES, ESTADOS_NECESIDAD, claveNecesidad, TIPOS_AYUDA, PAGO_GASTO, identidadFilial, emblemaSVG, patronURL, insigniaGrupo, colorGrupo } from './app.js';

const ORIGEN = location.href.replace(/[^/]*$/, '');
const conteo = equipo => equipo.reduce((c, m) => (c[m.estado] = (c[m.estado] || 0) + 1, c), { asistio: 0, falta: 0, permiso: 0 });

const ESTILO = `
@page { size: letter; margin: 12mm 13mm 14mm; @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt Arial, sans-serif; color: #8a9a92; } }
* { box-sizing: border-box; }
body { margin: 0; font: 10.5pt/1.45 "Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif; color: #16261f; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.barra { position: sticky; top: 0; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #16261f; }
.barra button { font: 600 14px system-ui, sans-serif; padding: 10px 18px; border: 0; border-radius: 8px; background: #e2b33c; color: #16261f; cursor: pointer; }
.barra button.sec { background: #fff; }
.hoja { max-width: 190mm; margin: 0 auto; padding: 8mm 0; }
.membrete { display: grid; grid-template-columns: 58px 1fr 58px; gap: 14px; align-items: center; padding-bottom: 10px; border-bottom: 2.5px solid #2f6b4f; }
.membrete img { width: 58px; height: 58px; object-fit: contain; }
.membrete .centro { text-align: center; }
.membrete .iglesia { font: 700 15pt/1.15 "Chakra Petch", "Segoe UI", sans-serif; color: #1f3a2e; margin: 0; }
.membrete .sub { margin: 2px 0 0; color: #51635a; font-size: 9.5pt; }
h1 { font: 700 17pt/1.2 "Chakra Petch", "Segoe UI", sans-serif; margin: 16px 0 2px; color: #1f3a2e; }
.meta { color: #51635a; margin: 0 0 14px; }
h2 { font: 700 11.5pt "Chakra Petch", "Segoe UI", sans-serif; color: #2f6b4f; margin: 18px 0 6px; padding-bottom: 3px; border-bottom: 1px solid #d5ded8; }
table { width: 100%; border-collapse: collapse; }
td, th { padding: 5px 8px; border: 1px solid #d5ded8; text-align: left; vertical-align: top; }
th { background: #eef3ef; font-weight: 700; color: #1f3a2e; }
.datos td:first-child { width: 34%; background: #f6f9f7; font-weight: 700; color: #33463d; }
.cifras { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 6px 0; }
.cifra { border: 1px solid #d5ded8; border-radius: 6px; padding: 8px 10px; }
.cifra b { display: block; font: 700 18pt/1.1 "Chakra Petch", sans-serif; color: #1f3a2e; }
.cifra span { color: #51635a; font-size: 9pt; }
.cifra.total { background: #1f3a2e; border-color: #1f3a2e; }
.cifra.total b, .cifra.total span { color: #fff; }
.est { display: inline-block; min-width: 76px; padding: 1px 8px; border-radius: 20px; font-size: 9pt; font-weight: 700; text-align: center; }
.est.si { background: #dcefe3; color: #1d6b40; } .est.no { background: #f7dcd8; color: #9b2c20; } .est.perm { background: #f8ebc8; color: #7a5500; }
.texto { white-space: pre-wrap; margin: 0; padding: 8px 10px; background: #f6f9f7; border-left: 3px solid #2f6b4f; min-height: 28px; }
.vacio { color: #8a9a92; font-style: italic; }
.firmas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; margin-top: 42px; text-align: center; font-size: 9.5pt; }
.firmas div { border-top: 1px solid #16261f; padding-top: 5px; }
.firmas small { display: block; color: #51635a; }
.pie { margin-top: 18px; padding-top: 6px; border-top: 1px solid #d5ded8; color: #8a9a92; font-size: 8.5pt; display: flex; justify-content: space-between; }
.salto { break-before: page; }
.fotos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.fotos img { width: 100%; height: 118px; object-fit: cover; border-radius: 6px; }
.sube { color: #1d6b40; font-weight: 700; } .baja { color: #9b2c20; font-weight: 700; }
.evitar { break-inside: avoid; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.barra-pct { height: 8px; background: #e6ece8; border-radius: 4px; overflow: hidden; min-width: 60px; }
.barra-pct i { display: block; height: 100%; background: #2f6b4f; }

.titulo { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin: 12px 0 8px; }
.titulo h1 { margin: 0; }
.titulo .meta { margin: 2px 0 0; }
.folio { text-align: right; color: #51635a; font-size: 9pt; display: grid; gap: 4px; justify-items: end; }
.sello-rev { display: inline-block; padding: 2px 10px; border: 1.5px solid #2f8a57; border-radius: 4px; color: #1d6b40; font-weight: 700; font-size: 8.5pt; letter-spacing: .04em; transform: rotate(-3deg); }
.ficha { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; margin: 0 0 10px; border: 1px solid #d5ded8; border-radius: 6px; overflow: hidden; }
.ficha div { padding: 6px 9px; border-right: 1px solid #e3eae5; border-bottom: 1px solid #e3eae5; }
.ficha dt { font-size: 8pt; color: #51635a; }
.ficha dd { margin: 1px 0 0; font-weight: 700; color: #16261f; font-size: 10pt; }
.cifras.seis { grid-template-columns: repeat(6, 1fr); gap: 6px; margin: 0 0 4px; }
.cifras.seis .cifra { padding: 6px 8px; }
.cifras.seis .cifra b { font-size: 15pt; }
.cifras.seis .cifra span { font-size: 8pt; line-height: 1.2; display: block; }
h2 small { font: 400 9pt "Atkinson Hyperlegible", Arial, sans-serif; color: #51635a; }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: start; }
table.equipo td { padding: 3px 7px; font-size: 9.5pt; }
table.equipo td:last-child { width: 78px; text-align: center; }
table.equipo small { color: #51635a; }
.est { min-width: 64px; font-size: 8.5pt; }
.texto { padding: 6px 10px; min-height: 0; }
.comentario { border-left-color: #2f8a57; background: #eef7f1; }
.anexo { margin-top: 22px; }
/* Informe compacto para dejar espacio a las firmas en la primera hoja */
.membrete { grid-template-columns: 48px 1fr 48px; padding-bottom: 7px; }
.membrete img { width: 48px; height: 48px; }
.titulo { margin: 8px 0 6px; }
.titulo h1 { font-size: 15pt; }
.ficha { margin-bottom: 7px; }
.ficha div { padding: 4px 8px; }
.cifras.seis .cifra { padding: 4px 7px; }
.cifras.seis .cifra b { font-size: 13pt; }
h2 { margin: 8px 0 4px; font-size: 10.5pt; }
td, th { padding: 4px 8px; }
table.equipo td { padding: 2px 7px; }
.texto { padding: 4px 9px; }
.hoja .meta { margin-bottom: 4px; }
.hoja { font-size: 10pt; line-height: 1.38; }
.hoja table td, .hoja table th { font-size: 9.5pt; padding-top: 3px; padding-bottom: 3px; }
.hoja table.equipo td { padding-top: 1px; padding-bottom: 1px; font-size: 9pt; }
.hoja .est { padding: 0 8px; line-height: 1.35; font-size: 8pt; }
.textos { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; align-items: start; }
@media (max-width: 640px) { .textos { grid-template-columns: 1fr; } }
@media print { .textos { grid-template-columns: 1fr 1fr; } }
.anexo .fotos img { height: 170px; }
.vacio-lista { font-size: 9pt; font-style: italic; margin-top: 8px; }
.bloque-firmas { margin-top: 8px; }
.firmas { font-size: 8.5pt !important; line-height: 1.25; }
.firmas { margin-top: 0; gap: 22px; }
.firmas div { border-top: none; padding-top: 0; }
.firmas .firma { border: 1px solid #d5ded8; border-radius: 6px; padding: 4px 12px 6px; }
.firmas .espacio { height: 16mm; display: flex; align-items: flex-end; justify-content: center; }
.firmas .img-firma { max-height: 17mm; max-width: 100%; object-fit: contain; margin-bottom: -1mm; position: relative; }
.firmas .linea { border-top: 1px solid #16261f; padding-top: 5px; font-weight: 700; }
.firmas .linea small { font-weight: 400; }
.fecha-firma { margin: 5px 0 0; font-size: 8pt; color: #51635a; text-align: left; }
h2 { margin: 12px 0 5px; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
@media (max-width: 640px) { .ficha { grid-template-columns: 1fr 1fr; } .cifras.seis { grid-template-columns: repeat(3, 1fr); } .dos { grid-template-columns: 1fr; } }
@media print { .ficha { grid-template-columns: repeat(4, 1fr); } .cifras.seis { grid-template-columns: repeat(6, 1fr); } .dos { grid-template-columns: 1fr 1fr; } }
@media print { .barra { display: none; } .hoja { padding: 0; } .pie { display: none; } }
.banda { height: 5px; border-radius: 3px; background: var(--fc); margin: 0 0 6px; }
.titulo.tres { display: grid; grid-template-columns: 1fr auto auto; align-items: end; gap: 14px; }
.chispa { display: grid; gap: 2px; justify-items: center; font-size: 7.5pt; color: #51635a; }
.chispa svg { display: block; }
.cifras.ocho { grid-template-columns: repeat(8, 1fr); gap: 5px; margin: 0 0 4px; }
.cifras.ocho .cifra { padding: 4px 6px; }
.cifras.ocho .cifra b { font-size: 12.5pt; }
.cifras.ocho .cifra span { font-size: 7.5pt; line-height: 1.15; display: block; }
.cifras.ocho .cifra.ancha { grid-column: span 3; }
.extras { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 6px 0 2px; }
.extra { border: 1px solid #d5ded8; border-radius: 6px; padding: 4px 8px; font-size: 8.5pt; line-height: 1.3; }
.extra b { display: block; font-size: 8pt; color: #2f6b4f; }
.estrellas-pdf { color: #e2b33c; letter-spacing: 1px; font-size: 10pt; }
.estrellas-pdf i { color: #d5ded8; font-style: normal; }
.testimonio { border-left-color: #e2b33c; background: #fdf7e6; font-style: italic; }
ul.necesidades { margin: 0; padding-left: 16px; font-size: 9.5pt; }
ul.necesidades .alta { color: #9b2c20; font-weight: 700; }
.hoja .textos h2 { margin: 6px 0 3px; font-size: 9.5pt; }
.hoja .textos .texto { font-size: 9pt; line-height: 1.3; }
.hoja .vacio-lista { margin: 2px 0 0; }
.hoja .extras { margin: 4px 0 0; }
.hoja h2 { margin: 7px 0 3px; }
.firmas .espacio { height: 11mm; }
.hoja .textos .texto { padding: 3px 8px; font-size: 8.8pt; }
.hoja table.equipo td { font-size: 8.5pt; line-height: 1.25; }
.hoja .cifras.ocho { margin-bottom: 2px; }
.hoja .extra { padding: 3px 7px; }
.hoja .fecha-firma { margin-top: 3px; }
.hoja .firmas .firma { padding: 3px 10px 5px; }
.mosaico { display: grid; grid-template-columns: 2fr 1fr; grid-auto-rows: 80px; gap: 6px; }
.mosaico img { width: 100%; height: 100%; object-fit: cover; border-radius: 6px; }
.mosaico img:first-child { grid-row: span 2; }
.mosaico.uno { grid-template-columns: 1fr; grid-auto-rows: 200px; }
.mosaico.uno img:first-child { grid-row: auto; }
@media print { .cifras.ocho { grid-template-columns: repeat(8, 1fr); } .extras { grid-template-columns: repeat(4, 1fr); } .hoja .extras .extra { min-width: 14%; } }
@media (max-width: 640px) { .cifras.ocho { grid-template-columns: repeat(4, 1fr); } .cifras.ocho .cifra.ancha { grid-column: span 2; } .extras { grid-template-columns: 1fr 1fr; } }
/* ---- Estilo "Noche con luces" adaptado al papel: hoja blanca, tinta azul noche y acentos de luz ---- */
body { color: #0f1b2d; }
.barra { background: #070d1a; }
.barra button { background: linear-gradient(135deg, #3EE6A0, #38D7F2); color: #03131a; }
.membrete { border-bottom: 0; position: relative; padding-bottom: 9px; }
.membrete::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2.5px; background: linear-gradient(90deg, #0d1730, #0B8A5C 55%, #38D7F2); border-radius: 2px; }
.membrete .iglesia, h1 { color: #0d1730; letter-spacing: .01em; }
h2 { color: #0d1730; border-bottom: 1px solid #d3dbe5; display: flex; align-items: baseline; gap: 6px; }
h2::before { content: ''; flex: none; width: 7px; height: 7px; background: var(--fc, #0B8A5C); transform: rotate(45deg) translateY(-1px); }
h2 small { margin-left: 2px; }
th { background: #eef2f7; color: #0d1730; }
td, th, .cifra, .ficha, .extra { border-color: #d3dbe5; }
.cifra b { color: #0d1730; }
.cifra.total { background: #0d1730; border-color: #0d1730; position: relative; overflow: hidden; }
.cifra.total::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--fc, #3EE6A0); }
.cifra.total b { color: #fff; }
.extra b, .ficha dt { color: #4a5d78; }
.texto { border-left-color: var(--fc, #0B8A5C); background: #f4f7fa; }
.barra-pct i { background: var(--fc, #0B8A5C); }
.datos td:first-child { background: #f4f7fa; color: #24324a; }
/* Encabezado propio de cada filial */
.hoja .extras { display: flex; flex-wrap: wrap; } .hoja .extras .extra { flex-basis: 0; min-width: 14%; }
@media (max-width: 640px) { .hoja .extras .extra { min-width: 45%; } }
.enc-filial { position: relative; display: grid; grid-template-columns: auto 1fr auto; gap: 12px; align-items: center; padding: 7px 14px 7px 10px; margin: 0 0 8px; background-color: color-mix(in srgb, var(--fc) 13%, #fff); background-image: var(--pat); border: 1.5px solid color-mix(in srgb, var(--fc) 60%, #fff); border-bottom: 3px solid var(--fc); clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px)); }
.enc-filial .logo { width: 50px; height: 50px; border-radius: 50%; object-fit: contain; background: #fff; box-shadow: 0 0 0 2px var(--fc); }
.enc-filial .mini { font-size: 8.5pt; color: #4a5d78; margin: 0; display: flex; align-items: center; gap: 6px; }
.enc-filial .mini img { width: 16px; height: 16px; }
.enc-filial h1 { margin: 0; font-size: 18pt; line-height: 1.02; display: flex; align-items: center; gap: 8px; color: #0d1730; }
.enc-filial h1 .emblema { width: 22px; height: 22px; color: var(--fc); flex: none; }
.enc-filial .tipo { margin: 1px 0 0; font-size: 9pt; color: #24324a; }
.enc-filial .der { display: flex; align-items: center; gap: 10px; text-align: right; }
.grupo-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 4px; border-radius: 99px; background: #fff; border: 1.5px solid var(--gc); font-size: 9pt; line-height: 1.15; text-align: left; }
.grupo-chip b { color: #0d1730; display: block; font-family: "Chakra Petch", sans-serif; }
.grupo-chip small { color: #4a5d78; }
.enc-filial .folio { font-size: 8.5pt; }
.pie-filial { height: 5px; margin: 6px 0 0; background-image: var(--pat); background-color: color-mix(in srgb, var(--fc) 10%, #fff); border-top: 1.5px solid var(--fc); }
.gru-tag { display: inline-flex; align-items: center; gap: 6px; } .gru-tag small { color: #4a5d78; }
.fil-tag { display: inline-flex; align-items: center; gap: 5px; font-weight: 700; }
.fil-tag .emblema { width: 14px; height: 14px; color: var(--fc); }
.fil-tag::before { content: ''; width: 4px; height: 13px; border-radius: 2px; background: var(--fc); }
.enc-filial .chispa span { display: none; }
.enc-filial .chispa svg { height: 34px; width: auto; }
`;

const cssTexto = t => String(t ?? '').replace(/[\\"]/g, ' ').replace(/[\r\n<>]/g, ' ');

function documento(titulo, cuerpo, ajustes) {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="${esc(ORIGEN)}">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Chakra+Petch:wght@500;600;700&display=swap" rel="stylesheet">
<style>${ESTILO}@page { @bottom-left { content: "${cssTexto(ajustes.nombreIglesia + ' · Generado el ' + fmtFecha(hoyISO(), true))}"; font: 8pt Arial, sans-serif; color: #8a9a92; } }</style></head><body>
<div class="barra"><button onclick="print()">Guardar como PDF o imprimir</button><button class="sec" onclick="close()">Cerrar</button></div>
<main class="hoja">${cuerpo}
<div class="pie"><span>${esc(ajustes.nombreIglesia)} · Reportes misioneros</span><span>Generado el ${esc(fmtFecha(hoyISO(), true))}</span></div>
</main>
<script>document.fonts && document.fonts.ready.then(()=>setTimeout(()=>print(),350));</script>
</body></html>`;
}

function abrirVentana(titulo, html) {
    const w = window.open('', '_blank');
    if (!w) { alert('Tu navegador bloqueó la ventana del PDF. Permite las ventanas emergentes para este sitio e inténtalo de nuevo.'); return; }
    w.document.open(); w.document.write(html); w.document.close();
    w.document.title = titulo;
}

const membrete = (ajustes, subtitulo, logoDerecha) => `<header class="membrete">
    <img src="logo/Central.png" alt="">
    <div class="centro"><p class="iglesia">${esc(ajustes.nombreIglesia)}</p><p class="sub">${esc(subtitulo)}</p></div>
    <img src="${esc(logoDerecha || 'logo/Central.png')}" alt="">
</header>`;

// Encabezado de la filial (color, patrón, emblema y logo) con la insignia del grupo.
function encabezadoFilial(config, filialId, titulo, sub, derecha = '') {
    const d = identidadFilial(config, filialId);
    return `<header class="enc-filial" style="--fc:${esc(d.color)};--pat:${patronURL(d.patron, d.color, .32)}">
  <img class="logo" src="${esc(d.logo || 'logo/Central.png')}" alt="">
  <div><p class="mini"><img src="logo/Central.png" alt="">${esc(config.ajustes.nombreIglesia)} · Departamento de Misiones</p>
  <h1>${emblemaSVG(d.emblema, 26, 1.8)}${esc(titulo)}</h1><p class="tipo">${sub}</p></div>
  <div class="der">${derecha}</div>
</header>`;
}
const chipGrupo = (config, grupoId, nombre, lider) => config.grupos[grupoId]
    ? `<span class="grupo-chip" style="--gc:${esc(colorGrupo(config, grupoId))}">${insigniaGrupo(config, grupoId, 26)}<span><b>${esc(nombre)}</b><small>${esc(lider)}</small></span></span>` : '';
const pieFilial = (config, filialId) => { const d = identidadFilial(config, filialId); return `<div class="pie-filial" style="--fc:${esc(d.color)};--pat:${patronURL(d.patron, d.color, .45)}"></div>`; };
export const etiquetaGrupo = (config, g) => `<span class="gru-tag">${insigniaGrupo(config, g.id, 18)}<span>${esc(g.nombre)} <small>· ${esc(g.lider)}</small></span></span>`;
export const etiquetaFilial = (config, f) => { const d = identidadFilial(config, f); return `<span class="fil-tag" style="--fc:${esc(d.color)}">${emblemaSVG(d.emblema, 14, 2)}${esc(f.mision)}</span>`; };

const parrafo = t => t && String(t).trim() ? `<p class="texto">${esc(t)}</p>` : '<p class="texto vacio">Sin información registrada.</p>';

const textoOracion = r => r.oracion.length ? r.oracion.map(o => o.nombre + (o.necesidad ? ': ' + o.necesidad : '')).join('\n') : r.hermanosEnfermos;

function tablaPersonas(personas, conFilial) {
    if (!personas.length) return '<p class="texto vacio">No se registraron personas nuevas ni decisiones.</p>';
    const perfil = p => [EDADES[p.edad], p.sexo === 'H' ? 'Hombre' : p.sexo === 'M' ? 'Mujer' : ''].filter(Boolean).join(', ') || '—';
    const extra = personas.some(p => p.edad || p.sexo || p.sector || p.invitadoPor);
    return `<table><thead><tr><th>Nombre</th><th>Teléfono</th><th>Registro</th>${extra ? '<th>Edad y sexo</th><th>Sector</th><th>Lo invitó</th>' : ''}${conFilial ? '<th>Filial</th><th>Fecha</th>' : ''}</tr></thead><tbody>
${personas.map(p => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.telefono || '—')}</td><td>${esc(TIPOS_PERSONA[p.tipo] || p.tipo)}</td>${extra ? `<td>${esc(perfil(p))}</td><td>${esc(p.sector || '—')}</td><td>${esc(p.invitadoPor || '—')}</td>` : ''}${conFilial ? `<td>${esc(p.mision)}</td><td>${esc(fmtFecha(p.fecha))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

const imgFirma = src => typeof src === 'string' && src.startsWith('data:image/') ? `<img class="img-firma" src="${src}" alt="Firma">` : '';

export const estrellas = n => n ? `<span class="estrellas-pdf" aria-label="${n} de 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>` : '';
export const horario = r => [r.horaInicio, r.horaFin].filter(Boolean).join(' a ');
// Pequeña gráfica de barras: asistencia en las últimas visitas a la filial (la actual resaltada).
function chispa(r, historial, color) {
    const lista = historial.filter(x => x.filialId === r.filialId && x.fecha <= r.fecha && x.id !== r.id).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-5).concat([r]);
    if (lista.length < 2) return '';
    const max = Math.max(1, ...lista.map(x => x.total)), W = 120, H = 34, bw = W / lista.length;
    return `<div class="chispa"><svg width="${W}" height="${H + 10}" viewBox="0 0 ${W} ${H + 10}" aria-hidden="true">${lista.map((x, i) => {
        const h = Math.max(2, Math.round(H * x.total / max));
        return `<rect x="${i * bw + 2}" y="${H - h}" width="${bw - 4}" height="${h}" rx="2" fill="${x === r ? color : '#cfd8e3'}"/><text x="${i * bw + bw / 2}" y="${H + 9}" font-size="7" text-anchor="middle" fill="#51635a">${x.total}</text>`;
    }).join('')}</svg><span>Asistencia en las últimas ${lista.length} visitas</span></div>`;
}
function extrasReporte(r) {
    const cajas = [];
    const g = r.gastos, inv = [g.transporte && `gasolina ${fmtDinero(g.transporte)}`, g.alimentacion && `alimentos ${fmtDinero(g.alimentacion)}`, g.materiales && `materiales ${fmtDinero(g.materiales)}`].filter(Boolean);
    if (r.gastoTotal) cajas.push(`<div class="extra"><b>Inversión del equipo</b><strong>${esc(fmtDinero(r.gastoTotal))}</strong> (${esc(inv.join(', '))}) · pagó: ${esc(PAGO_GASTO[g.pagadoPor].toLowerCase())}${r.ofrenda ? `<br>Ofrenda recogida en la filial: ${esc(fmtDinero(r.ofrenda))}` : ''}</div>`);
    else if (r.ofrenda) cajas.push(`<div class="extra"><b>Ofrenda recogida en la filial</b>${esc(fmtDinero(r.ofrenda))}</div>`);
    const m = r.material, mat = [m.tratados && `${m.tratados} tratados`, m.biblias && `${m.biblias} Biblias`, m.folletos && `${m.folletos} folletos`].filter(Boolean);
    if (mat.length) cajas.push(`<div class="extra"><b>Material repartido</b>${esc(mat.join(', '))}</div>`);
    const e = r.eventos, ev = [e.bautismos && `${e.bautismos} bautizados`, e.presentaciones && `${e.presentaciones} niños presentados`, e.santaCena && 'Santa Cena', e.otro].filter(Boolean);
    if (r.ayuda.length) cajas.push(`<div class="extra"><b>Ayuda a hermanos</b>${esc(r.ayuda.map(a => `${a.beneficiario}: ${a.detalle || TIPOS_AYUDA[a.tipo]}${a.valor ? ' (' + fmtDinero(a.valor) + ')' : ''}`).join('; '))}</div>`);
    if (ev.length) cajas.push(`<div class="extra"><b>Eventos especiales</b>${esc(ev.join(', '))}</div>`);
    if (r.calificacion || r.dificultades.length) cajas.push(`<div class="extra"><b>Cómo estuvo</b>${estrellas(r.calificacion)}${r.dificultades.length ? `<br>${esc(r.dificultades.join(', '))}` : ''}</div>`);
    const ancho = c => Math.min(3, Math.max(1, Math.round(c.replace(/<[^>]+>/g, '').length / 55)));
    return cajas.length ? `<div class="extras evitar">${cajas.map(c => c.replace('<div class="extra"', `<div class="extra" style="flex-grow:${ancho(c)}"`)).join('')}</div>` : '';
}

function cuerpoReporte(r, config, fotos = [], historial = []) {
    const filial = config.filiales.find(f => f.id === r.filialId) || {};
    const grupo = config.grupos[r.grupoId] || {};
    const c = conteo(r.equipo);
    const cp = contarPersonas(r.personas);
    const decisiones = cp.acepto + cp.reconcilio + cp.bautismo;
    const pastor = r.pastorFilial || filial.pastor || '';
    const firmas = config.firmas || {};
    const dato = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
    const color = identidadFilial(config, filial).color;
    const textos = [['Testimonio destacado', r.testimonio], ['Actividad realizada', r.actividadRealizada], ['Próxima actividad', [r.proximaFecha ? fmtFecha(r.proximaFecha, true) : '', r.actividadProgramada].filter(Boolean).join(' · ')],
        ['Visitas realizadas a hermanos', r.visitasRealizadas], ['Hermanos enfermos y peticiones de oración', textoOracion(r)], ['Observaciones', r.observaciones],
        ['Necesidades de la filial', r.necesidades.length ? r.necesidades : '']];
    const llenos = textos.filter(([, v]) => v && String(v).trim());
    const vacios = textos.filter(([t, v]) => !(v && String(v).trim()) && !/^(Testimonio|Necesidades)/.test(t)).map(([t]) => t.toLowerCase());
    const mitad = Math.ceil(r.equipo.length / 2);
    const colEquipo = lista => `<table class="equipo"><tbody>${lista.map(m => `<tr><td>${esc(m.nombre)}${m.rol === 'lider' ? ' <small>(encargado)</small>' : ''}</td><td><span class="est ${ESTADOS[m.estado]?.clase || ''}">${esc(ESTADOS[m.estado]?.corto || m.estado)}</span></td></tr>`).join('')}</tbody></table>`;
    const cifraDesglose = r.conDesglose
        ? `<div class="cifra"><b>${r.hombres}</b><span>Hombres</span></div><div class="cifra"><b>${r.mujeres}</b><span>Mujeres</span></div><div class="cifra"><b>${r.jovenes}</b><span>Jóvenes</span></div>`
        : `<div class="cifra ancha"><b>${r.adultos}</b><span>Adultos</span></div>`;
    return `<div class="rep-filial" style="--fc:${esc(color)}">${encabezadoFilial(config, r.filialId, r.mision, `Informe de visita misionera · <b>${esc(fmtFecha(r.fecha, true))}</b>${r.id ? ` · Folio <b>${esc(String(r.id).slice(0, 6).toUpperCase())}</b>` : ''}${r.revision ? ` <span class="sello-rev">Revisado</span>` : ''}`,
        `${chispa(r, historial, color)}${chipGrupo(config, r.grupoId, grupo.nombre || r.grupo, r.lider)}`)}
<dl class="ficha evitar">
  ${dato('Grupo misionero', r.grupo)}${dato('Encargado', r.lider)}${dato('Filial visitada', r.mision)}${dato('Pastor encargado', pastor || '—')}
  ${dato('Actividad', r.tipo)}${dato('Predicador', r.predicador)}${dato('Tema', r.tema)}${dato('Cita bíblica', r.cita)}
  ${horario(r) || r.lugar ? `${dato('Horario', horario(r) || '—')}<div style="grid-column:span 3"><dt>Lugar</dt><dd>${esc(r.lugar || '—')}${r.ubicacion ? ` <small style="font-weight:400;color:#51635a">(${Number(r.ubicacion.lat).toFixed(4)}, ${Number(r.ubicacion.lng).toFixed(4)})</small>` : ''}</dd></div>` : ''}
</dl>
<div class="cifras ocho evitar">
  <div class="cifra total"><b>${r.total}</b><span>Asistentes</span></div>
  ${cifraDesglose}
  <div class="cifra"><b>${r.ninos}</b><span>Niños</span></div>
  <div class="cifra"><b>${r.miembros === null ? '—' : `${r.miembros}/${r.visitantes}`}</b><span>Miembros / visitas</span></div>
  <div class="cifra"><b>${r.personas.length}</b><span>Personas nuevas</span></div>
  <div class="cifra"><b>${c.asistio}/${r.equipo.length}</b><span>Equipo presente</span></div>
</div>
${extrasReporte(r)}
${r.personas.length ? `<div class="evitar"><h2>Personas nuevas y decisiones de fe</h2>
<p class="meta">${Object.entries(TIPOS_PERSONA).filter(([k]) => cp[k]).map(([k, t]) => `${t}: <b>${cp[k]}</b>`).join(' · ')}${decisiones ? ` · Total de decisiones: <b>${decisiones}</b>` : ''}</p>
${tablaPersonas(r.personas)}</div>` : ''}
<div class="evitar"><h2>Equipo misionero <small>· asistieron ${c.asistio}, faltaron ${c.falta}, con permiso ${c.permiso}</small></h2>
<div class="dos">${colEquipo(r.equipo.slice(0, mitad))}${colEquipo(r.equipo.slice(mitad))}</div></div>
${llenos.length ? `<div class="textos">${llenos.map(([t, v]) => `<div class="evitar"><h2>${t}</h2>${Array.isArray(v) ? `<ul class="necesidades">${v.map(n => `<li class="${n.prioridad === 'alta' ? 'alta' : ''}">${esc(n.descripcion)} <small>(${esc(PRIORIDADES[n.prioridad] || '')})</small></li>`).join('')}</ul>` : `<p class="texto${t.startsWith('Testimonio') ? ' testimonio' : ''}">${esc(v)}</p>`}</div>`).join('')}</div>` : ''}
${vacios.length ? `<p class="meta vacio-lista">Sin información registrada en: ${esc(vacios.join(', '))}.</p>` : ''}
${r.revision?.comentario ? `<div class="evitar"><h2>Comentario del administrador</h2><p class="texto comentario">${esc(r.revision.comentario)}<br><small>— ${esc(r.revision.por)}, ${esc(fmtFecha(r.revision.fecha))}</small></p></div>` : ''}
<div class="evitar bloque-firmas">
<div class="firmas">
<div class="firma"><div class="espacio">${imgFirma(firmas.grupos?.[r.grupoId])}</div><div class="linea">${esc(r.lider)}<small>Encargado del ${esc(grupo.nombre || r.grupo)}</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
<div class="firma"><div class="espacio">${imgFirma(filial.firma)}</div><div class="linea">${esc(pastor) || '&nbsp;'}<small>Pastor encargado</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
<div class="firma"><div class="espacio">${imgFirma(firmas.pastorGeneral?.img)}</div><div class="linea">${esc(firmas.pastorGeneral?.nombre) || '&nbsp;'}<small>Recibido por: Pastor General</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
</div>${pieFilial(config, r.filialId)}</div>
${fotos.length ? `<div class="evitar anexo"><h2>Anexo: fotos de la actividad</h2><div class="mosaico${fotos.length === 1 ? ' uno' : ''}">${fotos.map(f => `<img src="${f}" alt="">`).join('')}</div></div>` : ''}</div>`;
}

export function pdfReporte(r, config, fotos = [], historial = []) {
    abrirVentana(`Informe ${r.mision} ${r.fecha}`, documento(`Informe ${r.mision} ${r.fecha}`, cuerpoReporte(r, config, fotos, historial), config.ajustes));
}

// Contenido de la ventana de detalle (grupo y administrador), contado como una historia:
// fotos arriba, cifras grandes y después el resto. Las fotos se cargan aparte en [data-fotos].
export function detalleHTML(r, config) {
    const c = conteo(r.equipo);
    const cp = contarPersonas(r.personas);
    const filial = config.filiales.find(f => f.id === r.filialId) || {};
    const bloque = (t, v) => v ? `<h4>${t}</h4><div class="txt">${esc(v)}</div>` : '';
    const fila = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
    const perfil = p => [EDADES[p.edad], p.sexo === 'H' ? 'hombre' : p.sexo === 'M' ? 'mujer' : '', p.sector, p.invitadoPor && 'invitado por ' + p.invitadoPor].filter(Boolean).join(' · ');
    const desglose = r.conDesglose ? `${r.hombres} hombres · ${r.mujeres} mujeres · ${r.jovenes} jóvenes · ${r.ninos} niños` : `${r.adultos} adultos · ${r.ninos} niños`;
    const m = r.material, e = r.eventos;
    const mat = [m.tratados && `${m.tratados} tratados`, m.biblias && `${m.biblias} Biblias`, m.folletos && `${m.folletos} folletos`].filter(Boolean).join(', ');
    const ev = [e.bautismos && `${e.bautismos} bautizados`, e.presentaciones && `${e.presentaciones} niños presentados`, e.santaCena && 'Santa Cena', e.otro].filter(Boolean).join(', ');
    return `<div class="detalle historia" style="--fc:${esc(filial.color || '#2f6b4f')}">
    ${r.numFotos ? `<div class="galeria portada" data-fotos><span class="muted">Cargando fotos…</span></div>` : ''}
    <p class="historia-filial"><span class="punto-color"></span>${esc(r.mision)} · ${esc(r.tipo)}${r.lugar ? ' · ' + esc(r.lugar) : ''}${horario(r) ? ' · ' + esc(horario(r)) : ''}</p>
    ${r.pendiente ? '<p><span class="chip pend">Pendiente de envío: se enviará al tener conexión</span></p>' : ''}
    ${r.revision ? `<div class="aviso-rev"><b>✓ Revisado por ${esc(r.revision.por)}</b> · ${esc(fmtFecha(r.revision.fecha))}${r.revision.comentario ? `<p>${esc(r.revision.comentario)}</p>` : ''}</div>` : ''}
    <div class="historia-cifras">
      <div class="principal"><b>${r.total}</b><span>asistentes</span><small>${esc(desglose)}</small></div>
      <div><b>${r.personas.length}</b><span>personas nuevas</span></div>
      <div><b>${r.miembros === null ? '—' : r.visitantes}</b><span>de visita</span></div>
      <div><b>${esc(fmtDinero(r.ofrenda))}</b><span>ofrenda</span></div>
    </div>
    ${r.testimonio ? `<blockquote class="historia-testimonio">${esc(r.testimonio)}</blockquote>` : ''}
    <dl>
      ${fila('Grupo', `${esc(config.grupos[r.grupoId]?.nombre || r.grupo)} · ${esc(r.lider)}`)}
      ${fila('Predicador', esc(r.predicador))}
      ${fila('Tema', esc([r.tema, r.cita].filter(Boolean).join(' — ')))}
      ${fila('Pastor de la filial', esc(r.pastorFilial || filial.pastor || ''))}
      ${fila('Miembros y visitas', r.miembros === null ? '' : `${r.miembros} miembros · ${r.visitantes} de visita`)}
      ${fila('Inversión del equipo', r.gastoTotal ? `${esc(fmtDinero(r.gastoTotal))} · pagó: ${esc(PAGO_GASTO[r.gastos.pagadoPor].toLowerCase())}` : '')}
      ${fila('Material', esc(mat))}
      ${fila('Eventos', esc(ev))}
      ${fila('Cómo estuvo', r.calificacion || r.dificultades.length ? `${estrellas(r.calificacion)} ${esc(r.dificultades.join(', '))}` : '')}
      ${fila('Ubicación', r.ubicacion ? `<a href="https://www.google.com/maps?q=${r.ubicacion.lat},${r.ubicacion.lng}" target="_blank" rel="noopener">Ver en el mapa</a>` : '')}
      ${fila('Próxima visita', r.proximaFecha ? esc(fmtFecha(r.proximaFecha, true)) : '')}
      ${fila('Registrado por', esc(r.creadoPorNombre || r.lider) + (r.editadoEn ? ' · corregido' : ''))}
    </dl>
    <h4>Personas nuevas y decisiones</h4>
    ${r.personas.length ? `<div class="resumen-eq">${Object.entries(TIPOS_PERSONA).filter(([k]) => cp[k]).map(([k, t]) => `<span class="chip${k === 'acepto' ? ' si' : ''}">${cp[k]} · ${t}</span>`).join('')}</div>
      <ul class="lista-simple">${r.personas.map(p => `<li><b>${esc(p.nombre)}</b> · ${esc(TIPOS_PERSONA[p.tipo] || '')}${p.telefono ? ` · <a href="tel:${esc(p.telefono)}">${esc(p.telefono)}</a>` : ''}${perfil(p) ? `<br><small class="muted">${esc(perfil(p))}</small>` : ''}</li>`).join('')}</ul>` : '<div class="txt"><span class="muted">Ninguna registrada</span></div>'}
    ${r.ayuda.length ? `<h4>Ayuda a hermanos${r.ayudaTotal ? ' · ' + esc(fmtDinero(r.ayudaTotal)) : ''}</h4><ul class="lista-simple">${r.ayuda.map(a => `<li><span class="chip">${esc(TIPOS_AYUDA[a.tipo])}</span> <b>${esc(a.beneficiario)}</b>${a.detalle ? ' · ' + esc(a.detalle) : ''}${a.valor ? ' · ' + esc(fmtDinero(a.valor)) : ''}</li>`).join('')}</ul>` : ''}
    ${r.necesidades.length ? `<h4>Necesidades de la filial</h4><ul class="lista-simple">${r.necesidades.map(n => `<li><span class="chip${n.prioridad === 'alta' ? ' no' : n.prioridad === 'media' ? ' pend' : ''}">${esc(PRIORIDADES[n.prioridad] || '')}</span> ${esc(n.descripcion)}</li>`).join('')}</ul>` : ''}
    <h4>Equipo (${c.asistio} de ${r.equipo.length} asistieron)</h4>
    <div class="resumen-eq">${r.equipo.map(m => `<span class="chip ${ESTADOS[m.estado]?.clase || ''}" title="${esc(ESTADOS[m.estado]?.texto || '')}">${esc(m.nombre)}</span>`).join('')}</div>
    ${bloque('Actividad realizada', r.actividadRealizada)}${bloque('Actividad programada', r.actividadProgramada)}
    ${bloque('Visitas a hermanos', r.visitasRealizadas)}${bloque('Hermanos enfermos y oración', textoOracion(r))}${bloque('Observaciones', r.observaciones)}
    </div>`;
}

export async function cargarFotosEn(dlg, api, r) {
    const zona = dlg.querySelector('[data-fotos]');
    if (!zona) return [];
    try {
        const fotos = await api.obtenerFotos(r.id);
        zona.innerHTML = fotos.map((f, i) => `<a href="${f}" target="_blank" rel="noopener"><img src="${f}" alt="Foto ${i + 1} de la actividad"></a>`).join('') || '<span class="muted">Sin fotos</span>';
        return fotos;
    } catch (e) {
        zona.innerHTML = '<span class="muted">Las fotos no se pudieron cargar sin conexión.</span>';
        return [];
    }
}

export function resumen(reportes, config) {
    const tot = reportes.reduce((a, r) => (a.total += r.total, a.adultos += r.adultos, a.ninos += r.ninos, a), { total: 0, adultos: 0, ninos: 0 });
    const porFilial = config.filiales.map(f => {
        const rs = reportes.filter(r => r.filialId === f.id);
        return { ...f, n: rs.length, total: rs.reduce((s, r) => s + r.total, 0), ultima: rs[0]?.fecha };
    });
    const porGrupo = gruposOrdenados(config).map(g => {
        const rs = reportes.filter(r => r.grupoId === g.id);
        return { ...g, n: rs.length, total: rs.reduce((s, r) => s + r.total, 0), equipo: asistenciaEquipo(rs, g) };
    });
    return { ...tot, n: reportes.length, promedio: reportes.length ? Math.round(tot.total / reportes.length) : 0, porFilial, porGrupo };
}

// Porcentaje de asistencia de cada integrante en los reportes dados.
export function asistenciaEquipo(reportes, grupo) {
    const nombres = [grupo.lider, ...grupo.auxiliares.map(a => a.nombre)];
    const mapa = new Map(nombres.map(n => [n, { nombre: n, asistio: 0, falta: 0, permiso: 0 }]));
    reportes.forEach(r => r.equipo.forEach(m => {
        if (!mapa.has(m.nombre)) mapa.set(m.nombre, { nombre: m.nombre, asistio: 0, falta: 0, permiso: 0, antiguo: true });
        const x = mapa.get(m.nombre); if (x[m.estado] !== undefined) x[m.estado]++;
    }));
    return [...mapa.values()].map(x => ({ ...x, n: x.asistio + x.falta + x.permiso, pct: (x.asistio + x.falta + x.permiso) ? Math.round(100 * x.asistio / (x.asistio + x.falta + x.permiso)) : null }));
}

export function pdfConsolidado(reportes, config, periodo, completo = false) {
    const s = resumen(reportes, config);
    const filasFilial = s.porFilial.map(f => `<tr><td>${esc(f.mision)}</td><td>${esc(f.pastor || '—')}</td><td class="num">${f.n}</td><td class="num">${f.total}</td><td>${esc(fmtFecha(f.ultima))}</td></tr>`).join('');
    const filasGrupo = s.porGrupo.map(g => `<tr><td>${esc(g.nombre)}</td><td>${esc(g.lider)}</td><td class="num">${g.n}</td><td class="num">${g.total}</td><td class="num">${g.n ? Math.round(g.total / g.n) : 0}</td></tr>`).join('');
    const equipos = s.porGrupo.filter(g => g.n).map(g => `<div class="evitar"><h2>Asistencia del equipo · ${esc(g.nombre)} (${esc(g.lider)})</h2>
<table><thead><tr><th>Integrante</th><th class="num">Asistió</th><th class="num">Faltó</th><th class="num">Permiso</th><th style="width:150px">% asistencia</th></tr></thead><tbody>
${g.equipo.filter(x => x.n).map(x => `<tr><td>${esc(x.nombre)}</td><td class="num">${x.asistio}</td><td class="num">${x.falta}</td><td class="num">${x.permiso}</td><td><div style="display:flex;gap:6px;align-items:center"><div class="barra-pct" style="flex:1"><i style="width:${x.pct}%"></i></div><b>${x.pct}%</b></div></td></tr>`).join('')}
</tbody></table></div>`).join('');
    const detalle = reportes.map(r => `<tr><td>${esc(fmtFecha(r.fecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.mision)}</td><td>${esc(r.tipo)}</td><td class="num">${r.adultos}</td><td class="num">${r.ninos}</td><td class="num"><b>${r.total}</b></td><td class="num">${conteo(r.equipo).asistio}/${r.equipo.length}</td></tr>`).join('');
    const cuerpo = `${membrete(config.ajustes, 'Departamento de Misiones')}
<h1>Informe consolidado de misiones</h1>
<p class="meta">${esc(periodo || 'Todos los reportes')} · ${s.n} reporte${s.n === 1 ? '' : 's'}</p>
<div class="cifras evitar">
<div class="cifra"><b>${s.n}</b><span>Reportes</span></div>
<div class="cifra"><b>${s.adultos}</b><span>Adultos alcanzados</span></div>
<div class="cifra"><b>${s.ninos}</b><span>Niños alcanzados</span></div>
<div class="cifra total"><b>${s.total}</b><span>Total de asistentes</span></div>
</div>
<div class="evitar"><h2>Por filial</h2><table><thead><tr><th>Filial</th><th>Pastor</th><th class="num">Visitas</th><th class="num">Asistentes</th><th>Última visita</th></tr></thead><tbody>${filasFilial}</tbody></table></div>
<div class="evitar"><h2>Por grupo misionero</h2><table><thead><tr><th>Grupo</th><th>Encargado</th><th class="num">Reportes</th><th class="num">Asistentes</th><th class="num">Promedio</th></tr></thead><tbody>${filasGrupo}</tbody></table></div>
${equipos}
<div class="salto"><h2>Detalle de reportes</h2><table><thead><tr><th>Fecha</th><th>Grupo</th><th>Filial</th><th>Actividad</th><th class="num">Adultos</th><th class="num">Niños</th><th class="num">Total</th><th class="num">Equipo</th></tr></thead><tbody>${detalle || '<tr><td colspan="8" class="vacio">Sin reportes</td></tr>'}</tbody></table></div>
${completo ? reportes.map(r => `<div class="salto">${cuerpoReporte(r, config, [], reportes)}</div>`).join('') : ''}`;
    abrirVentana('Informe consolidado', documento('Informe consolidado de misiones', cuerpo, config.ajustes));
}

export function csv(reportes, nombreArchivo = 'reportes-misioneros.csv') {
    const col = v => `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    const cab = ['Fecha', 'Grupo', 'Encargado', 'Filial', 'Pastor de filial', 'Tipo de actividad', 'Adultos', 'Niños', 'Total', 'Equipo asistió', 'Equipo faltó', 'Equipo con permiso', 'Faltaron', 'Con permiso', 'Actividad realizada', 'Actividad programada', 'Visitas realizadas', 'Hermanos enfermos', 'Observaciones'];
    const filas = reportes.map(r => {
        const c = conteo(r.equipo);
        return [r.fecha, r.grupo, r.lider, r.mision, r.pastorFilial, r.tipo, r.adultos, r.ninos, r.total, c.asistio, c.falta, c.permiso,
            r.equipo.filter(m => m.estado === 'falta').map(m => m.nombre).join(', '),
            r.equipo.filter(m => m.estado === 'permiso').map(m => m.nombre).join(', '),
            r.actividadRealizada, r.actividadProgramada, r.visitasRealizadas, r.hermanosEnfermos, r.observaciones].map(col).join(',');
    });
    const blob = new Blob(['﻿' + [cab.map(col).join(','), ...filas].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nombreArchivo;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function textoWhatsApp(r) {
    const c = conteo(r.equipo);
    const cp = contarPersonas(r.personas);
    const lista = estado => r.equipo.filter(m => m.estado === estado).map(m => m.nombre).join(', ');
    const lineas = [
        `*Informe de visita misionera*`,
        `📍 Filial: ${r.mision}`,
        `📅 Fecha: ${fmtFecha(r.fecha, true)}`,
        `👥 ${r.grupo} · ${r.lider}`,
        `🙏 Actividad: ${r.tipo}`
    ];
    if (r.predicador) lineas.push(`🎤 Predicó: ${r.predicador}`);
    if (r.tema || r.cita) lineas.push(`📖 ${[r.tema, r.cita].filter(Boolean).join(' — ')}`);
    lineas.push('', `*Asistencia en la filial:* ${r.total} (${r.conDesglose ? `${r.hombres} hombres, ${r.mujeres} mujeres, ${r.jovenes} jóvenes, ${r.ninos} niños` : `${r.adultos} adultos, ${r.ninos} niños`})${r.miembros !== null ? ` · ${r.visitantes} de visita` : ''}`, `*Equipo:* ${c.asistio} de ${r.equipo.length} presentes`, ...(r.testimonio ? ['', `*Testimonio:* ${r.testimonio}`] : []), ...(r.gastoTotal ? ['', `*Inversión del equipo:* ${fmtDinero(r.gastoTotal)} (pagó: ${PAGO_GASTO[r.gastos.pagadoPor].toLowerCase()})`] : []), ...(r.ayuda.length ? ['', `*Ayuda a hermanos:* ${r.ayuda.map(a => `${a.beneficiario} (${a.detalle || TIPOS_AYUDA[a.tipo]}${a.valor ? ', ' + fmtDinero(a.valor) : ''})`).join('; ')}`] : []), ...(r.necesidades.length ? ['', `*Necesidades:* ${r.necesidades.map(n => n.descripcion).join('; ')}`] : []));
    if (c.falta) lineas.push(`Faltaron: ${lista('falta')}`);
    if (c.permiso) lineas.push(`Con permiso: ${lista('permiso')}`);
    if (r.personas.length) {
        lineas.push('', `*Personas nuevas y decisiones:* ${cp.nuevo} primera vez, ${cp.acepto} aceptaron a Cristo, ${cp.reconcilio} reconciliaciones, ${cp.bautismo} quieren bautizarse`);
        r.personas.forEach(p => lineas.push(`• ${p.nombre} (${TIPOS_PERSONA[p.tipo] || ''})`));
    }
    lineas.push('', `*Ofrenda:* ${fmtDinero(r.ofrenda)}`);
    const extra = [['Actividad realizada', r.actividadRealizada], ['Próxima actividad', [r.proximaFecha ? fmtFecha(r.proximaFecha, true) : '', r.actividadProgramada].filter(Boolean).join(' · ')], ['Visitas', r.visitasRealizadas], ['Hermanos enfermos y oración', textoOracion(r)], ['Observaciones', r.observaciones]];
    extra.forEach(([t, v]) => { if (v && String(v).trim()) lineas.push('', `*${t}:* ${String(v).trim()}`); });
    return lineas.join('\n');
}

export function enviarWhatsApp(r, numero) {
    const n = String(numero || '').replace(/\D/g, '');
    window.open(`https://wa.me/${n}?text=${encodeURIComponent(textoWhatsApp(r))}`, '_blank');
}

// ---------------------------------------------------------------- Informe mensual con comparación
const mesAnterior = ym => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 2, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export function cifrasDe(lista) {
    const cp = contarPersonas(lista.flatMap(r => r.personas));
    return {
        n: lista.length, total: lista.reduce((s, r) => s + r.total, 0), adultos: lista.reduce((s, r) => s + r.adultos, 0), ninos: lista.reduce((s, r) => s + r.ninos, 0),
        nuevos: cp.nuevo, decisiones: cp.acepto + cp.reconcilio + cp.bautismo, acepto: cp.acepto, reconcilio: cp.reconcilio, bautismo: cp.bautismo,
        ofrenda: lista.reduce((s, r) => s + r.ofrenda, 0),
        ...extrasDe(lista)
    };
}
// Sumas de los datos que se agregaron después: desglose por edad, miembros, gastos, material y eventos.
function extrasDe(lista) {
    const suma = f => lista.reduce((s, r) => s + (Number(f(r)) || 0), 0);
    const conD = lista.filter(r => r.conDesglose), conM = lista.filter(r => r.miembros !== null && r.miembros !== undefined);
    const cal = lista.filter(r => r.calificacion);
    return {
        hombres: conD.reduce((s, r) => s + r.hombres, 0), mujeres: conD.reduce((s, r) => s + r.mujeres, 0), jovenes: conD.reduce((s, r) => s + r.jovenes, 0),
        ninosD: conD.reduce((s, r) => s + r.ninos, 0), nDesglose: conD.length,
        miembros: conM.reduce((s, r) => s + r.miembros, 0), visitantes: conM.reduce((s, r) => s + r.visitantes, 0), nMiembros: conM.length,
        gastos: Math.round(suma(r => r.gastoTotal) * 100) / 100, invMisioneros: Math.round(suma(r => r.inversionMisioneros) * 100) / 100, transporte: suma(r => r.gastos?.transporte), alimentacion: suma(r => r.gastos?.alimentacion), materiales: suma(r => r.gastos?.materiales),
        tratados: suma(r => r.material?.tratados), biblias: suma(r => r.material?.biblias), folletos: suma(r => r.material?.folletos),
        ayudados: suma(r => r.ayuda?.length), ayudaValor: Math.round(suma(r => r.ayudaTotal) * 100) / 100,
        bautizados: suma(r => r.eventos?.bautismos), presentados: suma(r => r.eventos?.presentaciones), santaCena: lista.filter(r => r.eventos?.santaCena).length,
        calificacion: cal.length ? Math.round(10 * cal.reduce((s, r) => s + r.calificacion, 0) / cal.length) / 10 : 0
    };
}
const pct = (a, t) => t ? Math.round(100 * a / t) : 0;
// Barra apilada para el PDF (hombres, mujeres, jóvenes, niños)
function barraApilada(partes) {
    const t = partes.reduce((s, p) => s + p.v, 0);
    if (!t) return '';
    return `<div style="display:flex;height:14px;border-radius:4px;overflow:hidden;margin:4px 0">${partes.filter(p => p.v).map(p => `<span style="width:${100 * p.v / t}%;background:${p.c};-webkit-print-color-adjust:exact;print-color-adjust:exact"></span>`).join('')}</div>
<p class="meta" style="margin:0 0 6px">${partes.map(p => `<span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${p.c};margin-right:4px"></span>${p.t}: <b>${p.v}</b> (${pct(p.v, t)}%)`).join(' &nbsp; ')}</p>`;
}
// Secciones comunes a los informes de periodo con los datos nuevos del reporte.
export function seccionesExtra(lista, config, { necesidades = true } = {}) {
    const X = cifrasDe(lista);
    const partes = [];
    if (X.nDesglose) partes.push(`<div class="evitar"><h2>¿A quiénes alcanzamos? <small>· ${X.nDesglose} de ${lista.length} reportes con el desglose</small></h2>
${barraApilada([{ t: 'Hombres', v: X.hombres, c: '#2E7D8C' }, { t: 'Mujeres', v: X.mujeres, c: '#B8476A' }, { t: 'Jóvenes', v: X.jovenes, c: '#7A5BA6' }, { t: 'Niños', v: X.ninosD, c: '#E2B33C' }])}
${X.nMiembros ? `<p class="meta">Miembros <b>${X.miembros}</b> (${pct(X.miembros, X.miembros + X.visitantes)}%) · De visita <b>${X.visitantes}</b> (${pct(X.visitantes, X.miembros + X.visitantes)}%)</p>` : ''}</div>`);
    if (X.gastos || X.ofrenda) partes.push(`<div class="evitar"><h2>Inversión en la obra y ofrendas</h2><table><thead><tr><th class="num">Gasolina</th><th class="num">Alimentos</th><th class="num">Materiales</th><th class="num">Inversión total</th><th class="num">Pagado por los misioneros</th><th class="num">Ofrendas recogidas</th></tr></thead><tbody><tr>
<td class="num">${esc(fmtDinero(X.transporte))}</td><td class="num">${esc(fmtDinero(X.alimentacion))}</td><td class="num">${esc(fmtDinero(X.materiales))}</td><td class="num"><b>${esc(fmtDinero(X.gastos))}</b></td><td class="num"><b>${esc(fmtDinero(X.invMisioneros))}</b></td><td class="num">${esc(fmtDinero(X.ofrenda))}</td></tr></tbody></table>
${X.invMisioneros ? `<p class="meta">Los misioneros pusieron de su bolsa <b>${esc(fmtDinero(X.invMisioneros))}</b> para llegar a las filiales${X.n ? `, unos ${esc(fmtDinero(X.invMisioneros / X.n))} por visita` : ''}.</p>` : ''}</div>`);
    const ev = [X.bautizados && `<b>${X.bautizados}</b> bautizados`, X.presentados && `<b>${X.presentados}</b> niños presentados`, X.santaCena && `<b>${X.santaCena}</b> Santa Cena`].filter(Boolean);
    const mat = [X.tratados && `<b>${X.tratados}</b> tratados`, X.biblias && `<b>${X.biblias}</b> Biblias`, X.folletos && `<b>${X.folletos}</b> folletos`].filter(Boolean);
    if (ev.length || mat.length || X.calificacion) partes.push(`<div class="evitar"><h2>Eventos, material y evaluación</h2><p class="meta">${[ev.length ? 'Eventos: ' + ev.join(', ') : '', mat.length ? 'Material repartido: ' + mat.join(', ') : '', X.calificacion ? `Calificación promedio de las actividades: <b>${X.calificacion}</b> de 5` : ''].filter(Boolean).join('<br>')}</p></div>`);
    const ayudas = lista.flatMap(r => (r.ayuda || []).map(a => ({ ...a, r })));
    if (ayudas.length) {
        const porTipo = Object.entries(TIPOS_AYUDA).map(([k, t]) => [t, ayudas.filter(a => a.tipo === k)]).filter(([, l]) => l.length);
        partes.push(`<div class="evitar"><h2>Ayuda a hermanos <small>· ${ayudas.length} ${ayudas.length === 1 ? 'entrega' : 'entregas'}${X.ayudaValor ? ', valor ' + esc(fmtDinero(X.ayudaValor)) : ''}</small></h2>
<p class="meta">${porTipo.map(([t, l]) => `${esc(t)}: <b>${l.length}</b>${l.some(a => a.valor) ? ` (${esc(fmtDinero(l.reduce((s, a) => s + a.valor, 0)))})` : ''}`).join(' · ')}</p>
<table><thead><tr><th>Fecha</th><th>Filial</th><th>Para quién</th><th>Qué se dio</th><th class="num">Valor</th></tr></thead><tbody>${ayudas.map(a => `<tr><td>${esc(fmtFecha(a.r.fecha))}</td><td>${esc(a.r.mision)}</td><td>${esc(a.beneficiario)}</td><td>${esc(TIPOS_AYUDA[a.tipo])}${a.detalle ? ': ' + esc(a.detalle) : ''}</td><td class="num">${a.valor ? esc(fmtDinero(a.valor)) : '—'}</td></tr>`).join('')}</tbody></table></div>`);
    }
    const testimonios = lista.filter(r => r.testimonio).slice(0, 8);
    if (testimonios.length) partes.push(`<div class="evitar"><h2>Testimonios</h2>${testimonios.map(r => `<p class="texto testimonio" style="margin-bottom:4px">${esc(r.testimonio)}<br><small style="font-style:normal">— ${esc(r.mision)}, ${esc(fmtFecha(r.fecha))}</small></p>`).join('')}</div>`);
    if (necesidades) {
        const nec = necesidadesDe(lista).filter(n => n.estado !== 'resuelta');
        if (nec.length) partes.push(`<div class="evitar"><h2>Necesidades pendientes de las filiales (${nec.length})</h2><table><thead><tr><th>Filial</th><th>Necesidad</th><th>Prioridad</th><th>Estado</th><th>Desde</th></tr></thead><tbody>${nec.map(n => `<tr><td>${esc(n.r.mision)}</td><td>${esc(n.descripcion)}</td><td>${esc(PRIORIDADES[n.prioridad] || '')}</td><td>${esc(ESTADOS_NECESIDAD[n.estado])}</td><td>${esc(fmtFecha(n.r.fecha))}</td></tr>`).join('')}</tbody></table></div>`);
    }
    return partes.join('');
}
// Todas las necesidades anotadas en los reportes, con su estado (lo marca el administrador).
export function necesidadesDe(lista) {
    const orden = { alta: 0, media: 1, baja: 2 };
    return lista.flatMap(r => r.necesidades.map((n, i) => {
        const clave = claveNecesidad(n, i), st = r.necesidadesEstado?.[clave] || {};
        return { ...n, clave, r, estado: st.estado || 'pendiente', nota: st.nota || '', estFecha: st.fecha || '', estPor: st.por || '' };
    })).sort((a, b) => (a.estado === 'resuelta') - (b.estado === 'resuelta') || (orden[a.prioridad] ?? 1) - (orden[b.prioridad] ?? 1) || b.r.fecha.localeCompare(a.r.fecha));
}

const delta = (a, b, dinero) => {
    const d = a - b;
    if (!d) return '<span class="muted">igual</span>';
    const t = dinero ? fmtDinero(Math.abs(d)) : Math.abs(d);
    return d > 0 ? `<span class="sube">▲ ${t}</span>` : `<span class="baja">▼ ${t}</span>`;
};

export function pdfMensual(todos, config, ym, oracion = []) {
    const ant = mesAnterior(ym);
    const delMes = todos.filter(r => r.fecha.startsWith(ym));
    const previo = todos.filter(r => r.fecha.startsWith(ant));
    const A = cifrasDe(delMes), B = cifrasDe(previo);
    const fila = (nombre, a, b, extra = '') => `<tr><td>${typeof nombre === 'object' ? (nombre.lider !== undefined ? etiquetaGrupo(config, nombre) : etiquetaFilial(config, nombre)) : esc(nombre)}</td><td class="num">${a.n}</td><td class="num">${a.total}</td><td>${delta(a.total, b.total)}</td><td class="num">${a.nuevos}</td><td class="num">${a.decisiones}</td><td class="num">${esc(fmtDinero(a.ofrenda))}</td>${extra}</tr>`;
    const porFilial = config.filiales.map(f => fila(f, cifrasDe(delMes.filter(r => r.filialId === f.id)), cifrasDe(previo.filter(r => r.filialId === f.id)))).join('');
    const porGrupo = gruposOrdenados(config).map(g => {
        const rs = delMes.filter(r => r.grupoId === g.id);
        const eq = rs.reduce((a, r) => { const c = conteo(r.equipo); a.si += c.asistio; a.n += r.equipo.length; return a; }, { si: 0, n: 0 });
        return fila(g, cifrasDe(rs), cifrasDe(previo.filter(r => r.grupoId === g.id)), `<td class="num">${eq.n ? Math.round(100 * eq.si / eq.n) + '%' : '—'}</td>`);
    }).join('');
    const sinReporte = gruposOrdenados(config).filter(g => !delMes.some(r => r.grupoId === g.id));
    const personas = delMes.flatMap(r => r.personas.map(p => ({ ...p, mision: r.mision, fecha: r.fecha })));
    const pendientes = oracion.filter(o => o.estado === 'activa');
    const [y, m] = ym.split('-').map(Number);
    const finMesSig = new Date(y, m + 1, 0).toISOString().slice(0, 10);
    const proximas = todos.filter(r => r.proximaFecha && r.proximaFecha > `${ym}-31` && r.proximaFecha <= finMesSig).sort((a, b) => a.proximaFecha.localeCompare(b.proximaFecha));
    const cifra = (v, t, d, cls = '') => `<div class="cifra ${cls}"><b>${v}</b><span>${t}</span><span style="display:block;margin-top:2px">${d} <span class="muted">vs ${esc(nombreMes(ant))}</span></span></div>`;
    const cuerpo = `${membrete(config.ajustes, 'Departamento de Misiones')}
<h1>Informe mensual de misiones</h1>
<p class="meta">${esc(nombreMes(ym, true).replace(/^./, c => c.toUpperCase()))} · comparado con ${esc(nombreMes(ant, true))}</p>
<div class="cifras evitar">
${cifra(A.n, 'Visitas realizadas', delta(A.n, B.n))}
${cifra(A.total, 'Personas alcanzadas', delta(A.total, B.total), 'total')}
${cifra(A.nuevos, 'Personas nuevas', delta(A.nuevos, B.nuevos))}
${cifra(A.decisiones, 'Decisiones de fe', delta(A.decisiones, B.decisiones))}
</div>
<p class="meta">Adultos ${A.adultos} · Niños ${A.ninos} · Aceptaron a Cristo ${A.acepto} · Reconciliaciones ${A.reconcilio} · Quieren bautizarse ${A.bautismo} · Ofrendas ${esc(fmtDinero(A.ofrenda))} (${delta(A.ofrenda, B.ofrenda, true)})</p>
${sinReporte.length ? `<p class="texto" style="border-color:#b93a2b">Sin reportes este mes: ${esc(sinReporte.map(g => g.nombre + ' (' + g.lider + ')').join(', '))}</p>` : ''}
<div class="evitar"><h2>Por filial</h2><table><thead><tr><th>Filial</th><th class="num">Visitas</th><th class="num">Asistentes</th><th>vs mes anterior</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th></tr></thead><tbody>${porFilial}</tbody></table></div>
<div class="evitar"><h2>Por grupo misionero</h2><table><thead><tr><th>Grupo</th><th class="num">Reportes</th><th class="num">Asistentes</th><th>vs mes anterior</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th><th class="num">Equipo</th></tr></thead><tbody>${porGrupo}</tbody></table></div>
${seccionesExtra(delMes, config)}
<div class="evitar"><h2>Personas nuevas y decisiones de fe (${personas.length})</h2>${tablaPersonas(personas, true)}</div>
<div class="evitar"><h2>Peticiones de oración pendientes (${pendientes.length})</h2>${pendientes.length ? `<table><thead><tr><th>Nombre</th><th>Necesidad</th><th>Filial</th><th>Desde</th></tr></thead><tbody>${pendientes.map(o => `<tr><td>${esc(o.nombre)}</td><td>${esc(o.necesidad)}</td><td>${esc(o.mision)}</td><td>${esc(fmtFecha(o.creada))}</td></tr>`).join('')}</tbody></table>` : '<p class="texto vacio">No hay peticiones pendientes.</p>'}</div>
<div class="evitar"><h2>Visitas programadas para ${esc(nombreMes(finMesSig.slice(0, 7), true))}</h2>${proximas.length ? `<table><thead><tr><th>Fecha</th><th>Grupo</th><th>Filial</th><th>Actividad</th></tr></thead><tbody>${proximas.map(r => `<tr><td>${esc(fmtFecha(r.proximaFecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.mision)}</td><td>${esc(r.actividadProgramada || '—')}</td></tr>`).join('')}</tbody></table>` : '<p class="texto vacio">No hay visitas programadas.</p>'}</div>
<div class="salto"><h2>Detalle de reportes del mes</h2><table><thead><tr><th>Fecha</th><th>Grupo</th><th>Filial</th><th>Actividad</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Ofrenda</th><th>Revisado</th></tr></thead><tbody>
${delMes.map(r => `<tr><td>${esc(fmtFecha(r.fecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.mision)}</td><td>${esc(r.tipo)}</td><td class="num">${r.total}</td><td class="num">${r.personas.length}</td><td class="num">${esc(fmtDinero(r.ofrenda))}</td><td>${r.revision ? 'Sí' : 'No'}</td></tr>`).join('') || '<tr><td colspan="8" class="vacio">Sin reportes este mes</td></tr>'}</tbody></table></div>`;
    abrirVentana('Informe mensual', documento(`Informe mensual ${ym}`, cuerpo, config.ajustes));
}

// ---------------------------------------------------------------- Informes de periodo: anual y trimestral
function informePeriodo(todos, config, { meses, mesesPrevios, titulo, etiqueta, etiquetaPrevia, seguimiento = [] }) {
    const enMeses = ms => todos.filter(r => ms.includes(r.fecha.slice(0, 7)));
    const delPeriodo = enMeses(meses), previo = enMeses(mesesPrevios);
    const A = cifrasDe(delPeriodo), B = cifrasDe(previo);
    const hayPrevio = previo.length > 0;
    const filaMes = meses.map(m => ({ m, c: cifrasDe(delPeriodo.filter(r => r.fecha.startsWith(m))) }));
    const maxMes = Math.max(1, ...filaMes.map(x => x.c.total));
    const fila = (nombre, a, extra = '') => `<tr><td>${typeof nombre === 'object' ? (nombre.lider !== undefined ? etiquetaGrupo(config, nombre) : etiquetaFilial(config, nombre)) : esc(nombre)}</td><td class="num">${a.n}</td><td class="num">${a.total}</td><td class="num">${a.nuevos}</td><td class="num">${a.decisiones}</td><td class="num">${esc(fmtDinero(a.ofrenda))}</td>${extra}</tr>`;
    const porFilial = config.filiales.map(f => fila(f, cifrasDe(delPeriodo.filter(r => r.filialId === f.id)))).join('');
    const porGrupo = gruposOrdenados(config).map(g => {
        const rs = delPeriodo.filter(r => r.grupoId === g.id);
        const eq = rs.reduce((a, r) => { const c = conteo(r.equipo); a.si += c.asistio; a.n += r.equipo.length; return a; }, { si: 0, n: 0 });
        return fila(g, cifrasDe(rs), `<td class="num">${eq.n ? Math.round(100 * eq.si / eq.n) + '%' : '—'}</td>`);
    }).join('');
    const seg = seguimiento.filter(x => meses.includes(x.r.fecha.slice(0, 7)));
    const cuentaSeg = Object.keys(ESTADOS_SEGUIMIENTO).map(k => [ESTADOS_SEGUIMIENTO[k], seg.filter(x => x.estado === k).length]);
    const cifra = (v, t, d, cls = '') => `<div class="cifra ${cls}"><b>${v}</b><span>${t}</span>${hayPrevio ? `<span style="display:block;margin-top:2px">${d} <span class="muted">vs ${esc(etiquetaPrevia)}</span></span>` : ''}</div>`;
    const cuerpo = `${membrete(config.ajustes, 'Departamento de Misiones')}
<h1>${esc(titulo)}</h1>
<p class="meta">${esc(etiqueta)} · ${delPeriodo.length} reportes de ${gruposOrdenados(config).length} grupos en ${config.filiales.length} filiales</p>
<div class="cifras evitar">
${cifra(A.n, 'Visitas realizadas', delta(A.n, B.n))}
${cifra(A.total, 'Personas alcanzadas', delta(A.total, B.total), 'total')}
${cifra(A.nuevos, 'Personas nuevas', delta(A.nuevos, B.nuevos))}
${cifra(A.decisiones, 'Decisiones de fe', delta(A.decisiones, B.decisiones))}
</div>
<p class="meta">Adultos ${A.adultos} · Niños ${A.ninos} · Aceptaron a Cristo ${A.acepto} · Reconciliaciones ${A.reconcilio} · Quieren bautizarse ${A.bautismo} · Bautizados ${A.bautizados} · Ofrendas ${esc(fmtDinero(A.ofrenda))}</p>
<div class="evitar"><h2>Mes a mes</h2><table><thead><tr><th>Mes</th><th class="num">Visitas</th><th class="num">Asistentes</th><th style="width:34%"></th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th><th class="num">Gastos</th></tr></thead><tbody>
${filaMes.map(({ m, c }) => `<tr><td>${esc(nombreMes(m, true).split(' ')[0].replace(/^./, x => x.toUpperCase()))}</td><td class="num">${c.n}</td><td class="num">${c.total}</td><td><span style="display:block;height:8px;border-radius:4px;background:#2f6b4f;width:${Math.round(100 * c.total / maxMes)}%;-webkit-print-color-adjust:exact;print-color-adjust:exact"></span></td><td class="num">${c.nuevos}</td><td class="num">${c.decisiones}</td><td class="num">${esc(fmtDinero(c.ofrenda))}</td><td class="num">${esc(fmtDinero(c.gastos))}</td></tr>`).join('')}
</tbody></table></div>
<div class="evitar"><h2>Por filial</h2><table><thead><tr><th>Filial</th><th class="num">Visitas</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th></tr></thead><tbody>${porFilial}</tbody></table></div>
<div class="evitar"><h2>Por grupo misionero</h2><table><thead><tr><th>Grupo</th><th class="num">Reportes</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th><th class="num">Equipo</th></tr></thead><tbody>${porGrupo}</tbody></table></div>
${seccionesExtra(delPeriodo, config)}
${seg.length ? `<div class="evitar"><h2>Seguimiento de personas nuevas</h2><p class="meta">${cuentaSeg.map(([t, n]) => `${t}: <b>${n}</b>`).join(' · ')}</p>
<table><thead><tr><th>Nombre</th><th>Tipo</th><th>Filial</th><th>Fecha</th><th>Seguimiento</th></tr></thead><tbody>${seg.map(x => `<tr><td>${esc(x.nombre)}</td><td>${esc(TIPOS_PERSONA[x.tipo] || x.tipo || '')}</td><td>${esc(x.r.mision)}</td><td>${esc(fmtFecha(x.r.fecha))}</td><td>${esc(ESTADOS_SEGUIMIENTO[x.estado])}${x.nota ? ` · ${esc(x.nota)}` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
    abrirVentana(titulo, documento(titulo, cuerpo, config.ajustes));
}
const mesesDe = (anio, desde, n) => Array.from({ length: n }, (_, i) => `${anio}-${String(desde + i).padStart(2, '0')}`);
export function pdfAnual(todos, config, anio, seguimiento = []) {
    anio = Number(anio);
    informePeriodo(todos, config, { meses: mesesDe(anio, 1, 12), mesesPrevios: mesesDe(anio - 1, 1, 12), titulo: `Informe anual de misiones ${anio}`, etiqueta: `Enero a diciembre de ${anio}`, etiquetaPrevia: String(anio - 1), seguimiento });
}
export function pdfTrimestre(todos, config, ym, seguimiento = []) {
    const [y, m] = ym.split('-').map(Number), q = Math.floor((m - 1) / 3);
    const py = q ? y : y - 1, pq = q ? q - 1 : 3;
    const nombres = ['primer', 'segundo', 'tercer', 'cuarto'];
    informePeriodo(todos, config, { meses: mesesDe(y, q * 3 + 1, 3), mesesPrevios: mesesDe(py, pq * 3 + 1, 3), titulo: `Informe del ${nombres[q]} trimestre ${y}`,
        etiqueta: `${['Enero a marzo', 'Abril a junio', 'Julio a septiembre', 'Octubre a diciembre'][q]} de ${y}`, etiquetaPrevia: `el trimestre anterior`, seguimiento });
}

// ---------------------------------------------------------------- Informe de finanzas
export function pdfFinanzas(todos, config, anio) {
    const lista = todos.filter(r => r.fecha.startsWith(anio));
    const meses = mesesDe(anio, 1, 12);
    const fila = (nombre, rs) => { const c = cifrasDe(rs); return `<tr><td>${typeof nombre === 'object' ? (nombre.lider !== undefined ? etiquetaGrupo(config, nombre) : etiquetaFilial(config, nombre)) : esc(nombre)}</td><td class="num">${c.n}</td><td class="num">${esc(fmtDinero(c.transporte))}</td><td class="num">${esc(fmtDinero(c.alimentacion))}</td><td class="num">${esc(fmtDinero(c.materiales))}</td><td class="num"><b>${esc(fmtDinero(c.gastos))}</b></td><td class="num">${esc(fmtDinero(c.invMisioneros))}</td><td class="num">${esc(fmtDinero(c.ofrenda))}</td></tr>`; };
    const cab = primera => `<thead><tr><th>${primera}</th><th class="num">Visitas</th><th class="num">Gasolina</th><th class="num">Alimentos</th><th class="num">Materiales</th><th class="num">Inversión</th><th class="num">De los misioneros</th><th class="num">Ofrendas</th></tr></thead>`;
    const T = cifrasDe(lista);
    const cuerpo = `${membrete(config.ajustes, 'Departamento de Misiones · Tesorería')}
<h1>Inversión y ofrendas de misiones ${esc(anio)}</h1>
<p class="meta">Lo que se invirtió para llegar a las filiales (gasolina, alimentos y materiales), quién lo pagó y las ofrendas recogidas, según los reportes de los grupos.</p>
<div class="cifras evitar">
<div class="cifra total"><b>${esc(fmtDinero(T.gastos))}</b><span>Inversión total</span></div>
<div class="cifra"><b>${esc(fmtDinero(T.invMisioneros))}</b><span>Pagado por los misioneros</span></div>
<div class="cifra"><b>${esc(fmtDinero(T.n ? T.gastos / T.n : 0))}</b><span>Inversión promedio por visita</span></div>
<div class="cifra"><b>${esc(fmtDinero(T.ofrenda))}</b><span>Ofrendas recogidas</span></div>
</div>
<div class="evitar"><h2>Mes a mes</h2><table>${cab('Mes')}<tbody>${meses.map(m => fila(nombreMes(m, true).split(' ')[0].replace(/^./, x => x.toUpperCase()), lista.filter(r => r.fecha.startsWith(m)))).join('')}${fila('Total', lista).replace('<tr>', '<tr style="font-weight:700;background:#eef3ef">')}</tbody></table></div>
<div class="evitar"><h2>Por filial</h2><table>${cab('Filial')}<tbody>${config.filiales.map(f => fila(f, lista.filter(r => r.filialId === f.id))).join('')}</tbody></table></div>
<div class="evitar"><h2>Por grupo misionero</h2><table>${cab('Grupo')}<tbody>${gruposOrdenados(config).map(g => fila(g, lista.filter(r => r.grupoId === g.id))).join('')}</tbody></table></div>
${T.ayudados ? `<div class="evitar"><h2>Ayuda a hermanos <small>· aparte de las ofrendas y los gastos</small></h2><table><thead><tr><th>Filial</th><th class="num">Entregas</th><th class="num">Valor</th></tr></thead><tbody>${config.filiales.map(f => { const c = cifrasDe(lista.filter(r => r.filialId === f.id)); return c.ayudados ? `<tr><td>${esc(f.mision)}</td><td class="num">${c.ayudados}</td><td class="num">${esc(fmtDinero(c.ayudaValor))}</td></tr>` : ''; }).join('')}<tr style="font-weight:700;background:#eef3ef"><td>Total</td><td class="num">${T.ayudados}</td><td class="num">${esc(fmtDinero(T.ayudaValor))}</td></tr></tbody></table></div>` : ''}
<p class="meta">Los reportes anteriores al registro de gastos solo cuentan su ofrenda. Si el reporte no dice quién pagó, se cuenta como pagado por los misioneros.</p>
<div class="evitar bloque-firmas" style="margin-top:30px"><div class="firmas"><div class="firma"><div class="espacio"></div><div class="linea">&nbsp;<small>Tesorero</small></div></div><div class="firma"><div class="espacio"></div><div class="linea">&nbsp;<small>Coordinador de misiones</small></div></div><div class="firma"><div class="espacio"></div><div class="linea">${esc(config.firmas?.pastorGeneral?.nombre || '') || '&nbsp;'}<small>Pastor General</small></div></div></div></div>`;
    abrirVentana(`Finanzas ${anio}`, documento(`Informe de finanzas ${anio}`, cuerpo, config.ajustes));
}

// ---------------------------------------------------------------- Ficha de una filial
export function pdfFicha(todos, config, filialId, seguimiento = []) {
    const f = config.filiales.find(x => x.id === filialId); if (!f) return;
    const lista = todos.filter(r => r.filialId === filialId);
    const hoy = hoyISO(), hace12 = `${Number(hoy.slice(0, 4)) - 1}-${hoy.slice(5, 7)}-01`;
    const anio = lista.filter(r => r.fecha >= hace12);
    const A = cifrasDe(anio);
    const meses = Array.from({ length: 12 }, (_, i) => { const d = new Date(Number(hoy.slice(0, 4)), Number(hoy.slice(5, 7)) - 12 + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; });
    const porMes = meses.map(m => cifrasDe(lista.filter(r => r.fecha.startsWith(m))).total), max = Math.max(1, ...porMes);
    const color = identidadFilial(config, f).color;
    const seg = seguimiento.filter(x => x.r.filialId === filialId);
    const prox = lista.filter(r => r.proximaFecha >= hoy).sort((a, b) => a.proximaFecha.localeCompare(b.proximaFecha))[0];
    const cuerpo = `<div style="--fc:${esc(identidadFilial(config, f).color)}">${encabezadoFilial(config, f, f.mision, 'Ficha de la filial')}
<p class="meta">Pastor encargado: <b>${esc(f.pastor || 'sin asignar')}</b>${f.descripcion ? ' · ' + esc(f.descripcion) : ''}${prox ? ` · Próxima visita: <b>${esc(fmtFecha(prox.proximaFecha, true))}</b> (${esc(prox.grupo)})` : ''}</p>
<div class="cifras evitar">
<div class="cifra"><b>${A.n}</b><span>Visitas en 12 meses${f.metaVisitas ? ` · meta ${f.metaVisitas * 12}` : ''}</span></div>
<div class="cifra total"><b>${A.n ? Math.round(A.total / A.n) : 0}</b><span>Asistentes por visita${f.metaAsistentes ? ` · meta ${f.metaAsistentes}` : ''}</span></div>
<div class="cifra"><b>${A.nuevos}</b><span>Personas nuevas</span></div>
<div class="cifra"><b>${A.decisiones}</b><span>Decisiones de fe</span></div>
</div>
<div class="evitar"><h2>Asistentes por mes</h2><svg width="100%" height="90" viewBox="0 0 600 90" preserveAspectRatio="none">${porMes.map((v, i) => { const h = Math.round(64 * v / max); return `<rect x="${i * 50 + 6}" y="${70 - h}" width="38" height="${Math.max(h, 1)}" rx="3" fill="${color}"/><text x="${i * 50 + 25}" y="${66 - h}" font-size="10" text-anchor="middle" fill="#16261f">${v || ''}</text><text x="${i * 50 + 25}" y="86" font-size="9.5" text-anchor="middle" fill="#51635a">${esc(nombreMes(meses[i]).slice(0, 3))}</text>`; }).join('')}</svg></div>
${seccionesExtra(anio, config, { necesidades: false })}
${(() => { const nec = necesidadesDe(lista); return nec.length ? `<div class="evitar"><h2>Necesidades (${nec.filter(n => n.estado !== 'resuelta').length} pendientes)</h2><table><thead><tr><th>Necesidad</th><th>Prioridad</th><th>Estado</th><th>Anotada</th><th>Nota</th></tr></thead><tbody>${nec.map(n => `<tr><td>${esc(n.descripcion)}</td><td>${esc(PRIORIDADES[n.prioridad] || '')}</td><td>${esc(ESTADOS_NECESIDAD[n.estado])}</td><td>${esc(fmtFecha(n.r.fecha))}</td><td>${esc(n.nota || '—')}</td></tr>`).join('')}</tbody></table></div>` : ''; })()}
${seg.length ? `<div class="evitar"><h2>Personas nuevas y su seguimiento (${seg.length})</h2><table><thead><tr><th>Nombre</th><th>Registro</th><th>Fecha</th><th>Seguimiento</th></tr></thead><tbody>${seg.map(x => `<tr><td>${esc(x.nombre)}</td><td>${esc(TIPOS_PERSONA[x.tipo] || '')}</td><td>${esc(fmtFecha(x.r.fecha))}</td><td>${esc(ESTADOS_SEGUIMIENTO[x.estado])}</td></tr>`).join('')}</tbody></table></div>` : ''}
<div class="evitar"><h2>Últimas visitas</h2><table><thead><tr><th>Fecha</th><th>Grupo</th><th>Actividad</th><th>Tema</th><th class="num">Asistentes</th><th class="num">Nuevos</th></tr></thead><tbody>${lista.slice(0, 12).map(r => `<tr><td>${esc(fmtFecha(r.fecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.tipo)}</td><td>${esc(r.tema || '—')}</td><td class="num">${r.total}</td><td class="num">${r.personas.length}</td></tr>`).join('') || '<tr><td colspan="6" class="vacio">Sin visitas</td></tr>'}</tbody></table></div>`;
    abrirVentana(`Ficha ${f.mision}`, documento(`Ficha de la filial ${f.mision}`, cuerpo, config.ajustes));
}

// ---------------------------------------------------------------- Reconocimiento del mes
// Elige el grupo con mejor trabajo del mes: visitas, personas alcanzadas y nuevas, y asistencia de su equipo.
export function mejorGrupo(todos, config, ym) {
    const delMes = todos.filter(r => r.fecha.startsWith(ym));
    return gruposOrdenados(config).map(g => {
        const rs = delMes.filter(r => r.grupoId === g.id), c = cifrasDe(rs);
        const eq = rs.reduce((a, r) => { const k = conteo(r.equipo); a.si += k.asistio; a.n += r.equipo.length; return a; }, { si: 0, n: 0 });
        return { g, c, eq: eq.n ? eq.si / eq.n : 0, puntos: c.n * 10 + c.total + c.nuevos * 5 + c.decisiones * 8 + (eq.n ? 20 * eq.si / eq.n : 0) };
    }).filter(x => x.c.n).sort((a, b) => b.puntos - a.puntos)[0] || null;
}
export function pdfReconocimiento(todos, config, ym, grupoId) {
    const x = grupoId ? (() => { const g = config.grupos[grupoId]; const rs = todos.filter(r => r.fecha.startsWith(ym) && r.grupoId === grupoId); return { g: { ...g, id: grupoId }, c: cifrasDe(rs) }; })() : mejorGrupo(todos, config, ym);
    if (!x) { alert('No hay reportes en ese mes para dar un reconocimiento.'); return; }
    const mes = nombreMes(ym, true);
    const firmas = config.firmas || {};
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="${esc(ORIGEN)}"><title>Reconocimiento ${esc(x.g.nombre)}</title>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Chakra+Petch:wght@500;600;700&display=swap" rel="stylesheet">
<style>@page { size: letter landscape; margin: 0; } * { box-sizing: border-box; } body { margin: 0; font-family: "Atkinson Hyperlegible", Arial, sans-serif; color: #0f1b2d; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.barra { position: sticky; top: 0; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #070d1a; } .barra button { font: 600 14px system-ui; padding: 10px 18px; border: 0; border-radius: 8px; background: linear-gradient(135deg, #3EE6A0, #38D7F2); cursor: pointer; } .barra .sec { background: #fff; }
.hoja { width: 279.4mm; height: 215.9mm; margin: 0 auto; padding: 14mm; background: #fbfcfa; }
.marco { height: 100%; border: 2.5mm solid #0d1730; outline: 1mm solid var(--gc); outline-offset: -5mm; padding: 16mm 22mm; display: grid; grid-template-rows: auto 1fr auto; text-align: center; position: relative; }
.logos { display: flex; justify-content: space-between; align-items: center; } .logos img { width: 22mm; height: 22mm; object-fit: contain; } .logos p { margin: 0; font: 700 13pt "Chakra Petch"; color: #0d1730; }
.centro { display: grid; align-content: center; gap: 4mm; }
.etq { font: 600 12pt "Chakra Petch"; letter-spacing: .25em; color: var(--gc); margin: 0; } .insig { display: flex; justify-content: center; } .insig svg { width: 24mm; height: 24mm; }
.marco::before, .marco::after { content: ''; position: absolute; width: 26mm; height: 26mm; border: 1.2mm solid var(--gc); } .marco::before { top: 7mm; left: 7mm; border-right: 0; border-bottom: 0; } .marco::after { bottom: 7mm; right: 7mm; border-left: 0; border-top: 0; }
h1 { font: 800 40pt/1 "Chakra Petch"; color: #0d1730; margin: 0; }
h2 { font: 700 24pt/1.1 "Chakra Petch"; color: var(--gc); margin: 2mm 0; }
.motivo { font-size: 13pt; max-width: 190mm; margin: 0 auto; line-height: 1.5; }
.datos { display: flex; justify-content: center; gap: 10mm; margin-top: 3mm; } .datos div { font-size: 10pt; color: #51635a; } .datos b { display: block; font: 800 20pt "Chakra Petch"; color: #0d1730; }
.firmas { display: flex; justify-content: space-around; gap: 20mm; } .firmas div { width: 70mm; } .firmas img { height: 16mm; max-width: 100%; object-fit: contain; display: block; margin: 0 auto -2mm; } .firmas .l { border-top: 1px solid #16261f; padding-top: 2mm; font-weight: 700; font-size: 10.5pt; } .firmas small { display: block; font-weight: 400; color: #51635a; }
.cita { font-style: italic; color: #51635a; font-size: 10.5pt; margin-top: 2mm; }
@media print { .barra { display: none; } .hoja { margin: 0; } }</style></head><body>
<div class="barra"><button onclick="print()">Guardar como PDF o imprimir</button><button class="sec" onclick="close()">Cerrar</button></div>
<div class="hoja" style="--gc:${esc(colorGrupo(config, x.g.id))}"><div class="marco">
<div class="logos"><img src="logo/Central.png" alt=""><p>${esc(config.ajustes.nombreIglesia)}<br><span style="font-weight:400;font-size:10pt;color:#51635a">Departamento de Misiones</span></p><img src="logo/Central.png" alt=""></div>
<div class="centro">
<div class="insig">${insigniaGrupo(config, x.g.id, 90)}</div>
<p class="etq">Reconocimiento</p>
<h1>${esc(x.g.nombre)}</h1>
<h2>${esc(x.g.lider)} y su equipo</h2>
<p class="motivo">Por su fiel labor misionera durante ${esc(mes)}, llevando la Palabra a las filiales y cuidando a las familias que Dios añadió.</p>
<div class="datos"><div><b>${x.c.n}</b>visitas</div><div><b>${x.c.total}</b>personas alcanzadas</div><div><b>${x.c.nuevos}</b>personas nuevas</div><div><b>${x.c.decisiones}</b>decisiones de fe</div></div>
<p class="cita">"Id por todo el mundo; predicad el evangelio a toda criatura." Marcos 16:15</p>
</div>
<div class="firmas"><div>${imgFirma(firmas.pastorGeneral?.img).replace('img-firma', '')}<div class="l">${esc(firmas.pastorGeneral?.nombre || '') || '&nbsp;'}<small>Pastor General</small></div></div><div><div class="l">&nbsp;<small>Coordinador de misiones</small></div></div></div>
</div></div>
<script>document.fonts && document.fonts.ready.then(()=>setTimeout(()=>print(),400));</script></body></html>`;
    abrirVentana(`Reconocimiento ${x.g.nombre}`, html);
}

// ---------------------------------------------------------------- Excel (.xlsx) con varias hojas
function cargarXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
        s.onload = () => res(window.XLSX); s.onerror = () => rej(new Error('sin xlsx'));
        document.head.appendChild(s);
    });
}

export async function excel(reportes, config, oracion = [], nombreArchivo = 'reportes-misioneros.xlsx') {
    let XLSX;
    try { XLSX = await cargarXLSX(); } catch { csv(reportes, nombreArchivo.replace(/\.xlsx$/, '.csv')); return 'csv'; }
    const hojaReportes = reportes.map(r => {
        const c = conteo(r.equipo), cp = contarPersonas(r.personas);
        return {
            Fecha: r.fecha, Grupo: r.grupo, Encargado: r.lider, Filial: r.mision, 'Pastor de filial': r.pastorFilial, Actividad: r.tipo,
            Predicador: r.predicador || '', Tema: r.tema || '', 'Cita bíblica': r.cita || '',
            Hombres: r.conDesglose ? r.hombres : '', Mujeres: r.conDesglose ? r.mujeres : '', Jóvenes: r.conDesglose ? r.jovenes : '',
            Adultos: r.adultos, Niños: r.ninos, Total: r.total, Miembros: r.miembros ?? '', Visitas: r.visitantes ?? '', 'Primera vez': cp.nuevo, 'Aceptaron a Cristo': cp.acepto, Reconciliaciones: cp.reconcilio, 'Quieren bautizarse': cp.bautismo,
            Ofrenda: r.ofrenda, 'Equipo asistió': c.asistio, 'Equipo faltó': c.falta, 'Equipo con permiso': c.permiso,
            'Actividad realizada': r.actividadRealizada || '', 'Próxima visita': r.proximaFecha || '', 'Actividad programada': r.actividadProgramada || '',
            'Visitas realizadas': r.visitasRealizadas || '', 'Hermanos enfermos y oración': textoOracion(r) || '', Observaciones: r.observaciones || '',
            Revisado: r.revision ? 'Sí' : 'No', 'Comentario del administrador': r.revision?.comentario || '',
            'Hora inicio': r.horaInicio, 'Hora fin': r.horaFin, Lugar: r.lugar, Latitud: r.ubicacion?.lat ?? '', Longitud: r.ubicacion?.lng ?? '',
            'Gasolina o transporte': r.gastos.transporte, Alimentos: r.gastos.alimentacion, Materiales: r.gastos.materiales, 'Inversión total': r.gastoTotal, 'Quién pagó': PAGO_GASTO[r.gastos.pagadoPor], 'Pagado por los misioneros': r.inversionMisioneros,
            Tratados: r.material.tratados, Biblias: r.material.biblias, Folletos: r.material.folletos,
            Bautismos: r.eventos.bautismos, 'Niños presentados': r.eventos.presentaciones, 'Santa Cena': r.eventos.santaCena ? 'Sí' : '', 'Otro evento': r.eventos.otro,
            'Ayudas entregadas': r.ayuda.length, 'Valor de la ayuda': r.ayudaTotal,
            Calificación: r.calificacion || '', Dificultades: r.dificultades.join(', '), Testimonio: r.testimonio
        };
    });
    const hojaPersonas = reportes.flatMap(r => r.personas.map(p => ({ Fecha: r.fecha, Filial: r.mision, Grupo: r.grupo, Nombre: p.nombre, Teléfono: p.telefono || '', Registro: TIPOS_PERSONA[p.tipo] || p.tipo, Edad: EDADES[p.edad] || '', Sexo: p.sexo === 'H' ? 'Hombre' : p.sexo === 'M' ? 'Mujer' : '', Sector: p.sector || '', 'Invitado por': p.invitadoPor || '' })));
    const hojaNecesidades = reportes.flatMap(r => r.necesidades.map((n, i) => { const st = r.necesidadesEstado?.[claveNecesidad(n, i)] || {}; return { Fecha: r.fecha, Filial: r.mision, Grupo: r.grupo, Necesidad: n.descripcion, Prioridad: PRIORIDADES[n.prioridad] || '', Estado: ESTADOS_NECESIDAD[st.estado || 'pendiente'], Nota: st.nota || '' }; }));
    const hojaAyuda = reportes.flatMap(r => r.ayuda.map(a => ({ Fecha: r.fecha, Filial: r.mision, Grupo: r.grupo, 'Para quién': a.beneficiario, Tipo: TIPOS_AYUDA[a.tipo], Detalle: a.detalle, Valor: a.valor })));
    const hojaEquipo = gruposOrdenados(config).flatMap(g => asistenciaEquipo(reportes.filter(r => r.grupoId === g.id), g).filter(x => x.n || !x.antiguo)
        .map(x => ({ Grupo: g.nombre, Integrante: x.nombre, Asistió: x.asistio, Faltó: x.falta, Permiso: x.permiso, '% asistencia': x.pct === null ? '' : x.pct / 100 })));
    const hojaOracion = oracion.map(o => ({ Nombre: o.nombre, Necesidad: o.necesidad, Filial: o.mision, Grupo: config.grupos[o.grupoId]?.nombre || '', Estado: ESTADOS_ORACION[o.estado] || o.estado, Desde: (o.creada || '').slice(0, 10), Actualizado: (o.actualizada || '').slice(0, 10) }));
    const libro = XLSX.utils.book_new();
    const agregar = (datos, nombre, anchos) => {
        const h = XLSX.utils.json_to_sheet(datos.length ? datos : [{ ' ': 'Sin datos' }]);
        h['!cols'] = anchos.map(w => ({ wch: w }));
        if (datos.length) h['!autofilter'] = { ref: h['!ref'] };
        XLSX.utils.book_append_sheet(libro, h, nombre);
        return h;
    };
    const hr = agregar(hojaReportes, 'Reportes', [11, 12, 22, 12, 18, 16, 20, 22, 14, 8, 8, 8, 10, 10, 10, 10, 9, 9, 9, 9, 40, 12, 40, 40, 40, 40, 9, 30]);
    Object.keys(hr).forEach(k => { if (/^V\d+$/.test(k) && typeof hr[k].v === 'number') hr[k].z = '"$"#,##0.00'; });
    agregar(hojaPersonas, 'Personas y decisiones', [11, 12, 12, 26, 12, 20, 12, 9, 20, 22]);
    agregar(hojaNecesidades, 'Necesidades', [11, 12, 12, 40, 14, 12, 30]);
    const ha = agregar(hojaAyuda, 'Ayuda a hermanos', [11, 12, 12, 26, 16, 40, 10]);
    Object.keys(ha).forEach(k => { if (/^G\d+$/.test(k) && typeof ha[k].v === 'number') ha[k].z = '"$"#,##0.00'; });
    const he = agregar(hojaEquipo, 'Asistencia del equipo', [12, 26, 9, 9, 9, 13]);
    Object.keys(he).forEach(k => { if (/^F\d+$/.test(k) && typeof he[k].v === 'number') he[k].z = '0%'; });
    agregar(hojaOracion, 'Oración', [24, 36, 12, 12, 18, 11, 11]);
    XLSX.writeFile(libro, nombreArchivo);
    return 'xlsx';
}

export { conteo, nombreMes };
