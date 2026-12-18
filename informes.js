// Informes: PDF (por impresión del navegador), Excel (CSV) y resumen para WhatsApp.
import { esc, fmtFecha, nombreMes, ESTADOS, gruposOrdenados, hoyISO, TIPOS_PERSONA, contarPersonas, ESTADOS_ORACION, fmtDinero, ESTADOS_SEGUIMIENTO } from './app.js';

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
.membrete .iglesia { font: 700 15pt/1.15 "Bricolage Grotesque", "Segoe UI", sans-serif; color: #1f3a2e; margin: 0; }
.membrete .sub { margin: 2px 0 0; color: #51635a; font-size: 9.5pt; }
h1 { font: 700 17pt/1.2 "Bricolage Grotesque", "Segoe UI", sans-serif; margin: 16px 0 2px; color: #1f3a2e; }
.meta { color: #51635a; margin: 0 0 14px; }
h2 { font: 700 11.5pt "Bricolage Grotesque", "Segoe UI", sans-serif; color: #2f6b4f; margin: 18px 0 6px; padding-bottom: 3px; border-bottom: 1px solid #d5ded8; }
table { width: 100%; border-collapse: collapse; }
td, th { padding: 5px 8px; border: 1px solid #d5ded8; text-align: left; vertical-align: top; }
th { background: #eef3ef; font-weight: 700; color: #1f3a2e; }
.datos td:first-child { width: 34%; background: #f6f9f7; font-weight: 700; color: #33463d; }
.cifras { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 6px 0; }
.cifra { border: 1px solid #d5ded8; border-radius: 6px; padding: 8px 10px; }
.cifra b { display: block; font: 700 18pt/1.1 "Bricolage Grotesque", sans-serif; color: #1f3a2e; }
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
`;

const cssTexto = t => String(t ?? '').replace(/[\\"]/g, ' ').replace(/[\r\n<>]/g, ' ');

function documento(titulo, cuerpo, ajustes) {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="${esc(ORIGEN)}">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,700&display=swap" rel="stylesheet">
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

const parrafo = t => t && String(t).trim() ? `<p class="texto">${esc(t)}</p>` : '<p class="texto vacio">Sin información registrada.</p>';

const textoOracion = r => r.oracion.length ? r.oracion.map(o => o.nombre + (o.necesidad ? ': ' + o.necesidad : '')).join('\n') : r.hermanosEnfermos;

function tablaPersonas(personas, conFilial) {
    if (!personas.length) return '<p class="texto vacio">No se registraron personas nuevas ni decisiones.</p>';
    return `<table><thead><tr><th>Nombre</th><th>Teléfono</th><th>Registro</th>${conFilial ? '<th>Filial</th><th>Fecha</th>' : ''}</tr></thead><tbody>
${personas.map(p => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.telefono || '—')}</td><td>${esc(TIPOS_PERSONA[p.tipo] || p.tipo)}</td>${conFilial ? `<td>${esc(p.mision)}</td><td>${esc(fmtFecha(p.fecha))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

const imgFirma = src => typeof src === 'string' && src.startsWith('data:image/') ? `<img class="img-firma" src="${src}" alt="Firma">` : '';

function cuerpoReporte(r, config, fotos = []) {
    const filial = config.filiales.find(f => f.id === r.filialId) || {};
    const grupo = config.grupos[r.grupoId] || {};
    const c = conteo(r.equipo);
    const cp = contarPersonas(r.personas);
    const decisiones = cp.acepto + cp.reconcilio + cp.bautismo;
    const pastor = r.pastorFilial || filial.pastor || '';
    const firmas = config.firmas || {};
    const dato = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
    const textos = [['Actividad realizada', r.actividadRealizada], ['Próxima actividad', [r.proximaFecha ? fmtFecha(r.proximaFecha, true) : '', r.actividadProgramada].filter(Boolean).join(' · ')],
        ['Visitas realizadas a hermanos', r.visitasRealizadas], ['Hermanos enfermos y peticiones de oración', textoOracion(r)], ['Observaciones', r.observaciones]];
    const llenos = textos.filter(([, v]) => v && String(v).trim());
    const vacios = textos.filter(([, v]) => !(v && String(v).trim())).map(([t]) => t.toLowerCase());
    const mitad = Math.ceil(r.equipo.length / 2);
    const colEquipo = lista => `<table class="equipo"><tbody>${lista.map(m => `<tr><td>${esc(m.nombre)}${m.rol === 'lider' ? ' <small>(encargado)</small>' : ''}</td><td><span class="est ${ESTADOS[m.estado]?.clase || ''}">${esc(ESTADOS[m.estado]?.corto || m.estado)}</span></td></tr>`).join('')}</tbody></table>`;
    return `${membrete(config.ajustes, 'Departamento de Misiones', filial.logo)}
<div class="titulo">
  <div><h1>Informe de visita misionera</h1><p class="meta">Filial ${esc(r.mision)} · ${esc(fmtFecha(r.fecha, true))}</p></div>
  <div class="folio">${r.id ? `Folio <b>${esc(String(r.id).slice(0, 6).toUpperCase())}</b>` : ''}${r.revision ? `<span class="sello-rev">Revisado</span>` : ''}</div>
</div>
<dl class="ficha evitar">
  ${dato('Grupo misionero', r.grupo)}${dato('Encargado', r.lider)}${dato('Filial visitada', r.mision)}${dato('Pastor encargado', pastor || '—')}
  ${dato('Actividad', r.tipo)}${dato('Predicador', r.predicador)}${dato('Tema', r.tema)}${dato('Cita bíblica', r.cita)}
</dl>
<div class="cifras seis evitar">
  <div class="cifra"><b>${r.adultos}</b><span>Adultos</span></div>
  <div class="cifra"><b>${r.ninos}</b><span>Niños</span></div>
  <div class="cifra total"><b>${r.total}</b><span>Asistentes</span></div>
  <div class="cifra"><b>${r.personas.length}</b><span>Personas nuevas y decisiones</span></div>
  <div class="cifra"><b>${esc(fmtDinero(r.ofrenda))}</b><span>Ofrenda</span></div>
  <div class="cifra"><b>${c.asistio}/${r.equipo.length}</b><span>Equipo presente</span></div>
</div>
${r.personas.length ? `<div class="evitar"><h2>Personas nuevas y decisiones de fe</h2>
<p class="meta">${Object.entries(TIPOS_PERSONA).filter(([k]) => cp[k]).map(([k, t]) => `${t}: <b>${cp[k]}</b>`).join(' · ')}${decisiones ? ` · Total de decisiones: <b>${decisiones}</b>` : ''}</p>
${tablaPersonas(r.personas)}</div>` : ''}
<div class="evitar"><h2>Equipo misionero <small>· asistieron ${c.asistio}, faltaron ${c.falta}, con permiso ${c.permiso}</small></h2>
<div class="dos">${colEquipo(r.equipo.slice(0, mitad))}${colEquipo(r.equipo.slice(mitad))}</div></div>
${llenos.length ? `<div class="textos">${llenos.map(([t, v]) => `<div class="evitar"><h2>${t}</h2><p class="texto">${esc(v)}</p></div>`).join('')}</div>` : ''}
${vacios.length ? `<p class="meta vacio-lista">Sin información registrada en: ${esc(vacios.join(', '))}.</p>` : ''}
${r.revision?.comentario ? `<div class="evitar"><h2>Comentario del administrador</h2><p class="texto comentario">${esc(r.revision.comentario)}<br><small>— ${esc(r.revision.por)}, ${esc(fmtFecha(r.revision.fecha))}</small></p></div>` : ''}
<div class="evitar bloque-firmas">
<div class="firmas">
<div class="firma"><div class="espacio">${imgFirma(firmas.grupos?.[r.grupoId])}</div><div class="linea">${esc(r.lider)}<small>Encargado del ${esc(grupo.nombre || r.grupo)}</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
<div class="firma"><div class="espacio">${imgFirma(filial.firma)}</div><div class="linea">${esc(pastor) || '&nbsp;'}<small>Pastor encargado</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
<div class="firma"><div class="espacio">${imgFirma(firmas.pastorGeneral?.img)}</div><div class="linea">${esc(firmas.pastorGeneral?.nombre) || '&nbsp;'}<small>Recibido por: Pastor General</small></div><p class="fecha-firma">Fecha: ____________________</p></div>
</div></div>
${fotos.length ? `<div class="evitar anexo"><h2>Anexo: fotos de la actividad</h2><div class="fotos">${fotos.map(f => `<img src="${f}" alt="">`).join('')}</div></div>` : ''}`;
}

export function pdfReporte(r, config, fotos = []) {
    abrirVentana(`Informe ${r.mision} ${r.fecha}`, documento(`Informe ${r.mision} ${r.fecha}`, cuerpoReporte(r, config, fotos), config.ajustes));
}

// Contenido de la ventana de detalle (grupo y administrador). Las fotos se cargan aparte en [data-fotos].
export function detalleHTML(r, config) {
    const c = conteo(r.equipo);
    const cp = contarPersonas(r.personas);
    const bloque = (t, v) => `<h4>${t}</h4><div class="txt">${v ? esc(v) : '<span class="muted">Sin información</span>'}</div>`;
    const filial = config.filiales.find(f => f.id === r.filialId) || {};
    return `<div class="detalle">
    ${r.pendiente ? '<p><span class="chip pend">Pendiente de envío: se enviará al tener conexión</span></p>' : ''}
    ${r.revision ? `<div class="aviso-rev"><b>✓ Revisado por ${esc(r.revision.por)}</b> · ${esc(fmtFecha(r.revision.fecha))}${r.revision.comentario ? `<p>${esc(r.revision.comentario)}</p>` : ''}</div>` : ''}
    <dl>
      <dt>Grupo</dt><dd>${esc(config.grupos[r.grupoId]?.nombre || r.grupo)} · ${esc(r.lider)}</dd>
      <dt>Actividad</dt><dd>${esc(r.tipo)}</dd>
      ${r.predicador ? `<dt>Predicador</dt><dd>${esc(r.predicador)}</dd>` : ''}
      ${r.tema || r.cita ? `<dt>Tema</dt><dd>${esc([r.tema, r.cita].filter(Boolean).join(' — '))}</dd>` : ''}
      <dt>Asistentes</dt><dd>${r.total} (${r.adultos} adultos, ${r.ninos} niños)</dd>
      <dt>Ofrenda</dt><dd>${esc(fmtDinero(r.ofrenda))}</dd>
      <dt>Pastor filial</dt><dd>${esc(r.pastorFilial || filial.pastor || '—')}</dd>
      ${r.proximaFecha ? `<dt>Próxima visita</dt><dd>${esc(fmtFecha(r.proximaFecha, true))}</dd>` : ''}
      <dt>Registrado por</dt><dd>${esc(r.creadoPorNombre || r.lider)}${r.editadoEn ? ' · corregido' : ''}</dd>
    </dl>
    <h4>Personas nuevas y decisiones</h4>
    ${r.personas.length ? `<div class="resumen-eq">${Object.entries(TIPOS_PERSONA).filter(([k]) => cp[k]).map(([k, t]) => `<span class="chip${k === 'acepto' ? ' si' : ''}">${cp[k]} · ${t}</span>`).join('')}</div>
      <ul class="lista-simple">${r.personas.map(p => `<li><b>${esc(p.nombre)}</b> · ${esc(TIPOS_PERSONA[p.tipo] || '')}${p.telefono ? ` · <a href="tel:${esc(p.telefono)}">${esc(p.telefono)}</a>` : ''}</li>`).join('')}</ul>` : '<div class="txt"><span class="muted">Ninguna registrada</span></div>'}
    <h4>Equipo (${c.asistio} de ${r.equipo.length} asistieron)</h4>
    <div class="resumen-eq">${r.equipo.map(m => `<span class="chip ${ESTADOS[m.estado]?.clase || ''}" title="${esc(ESTADOS[m.estado]?.texto || '')}">${esc(m.nombre)}</span>`).join('')}</div>
    ${bloque('Actividad realizada', r.actividadRealizada)}${bloque('Actividad programada', r.actividadProgramada)}
    ${bloque('Visitas a hermanos', r.visitasRealizadas)}${bloque('Hermanos enfermos y oración', textoOracion(r))}${bloque('Observaciones', r.observaciones)}
    ${r.numFotos ? `<h4>Fotos</h4><div class="galeria" data-fotos><span class="muted">Cargando fotos…</span></div>` : ''}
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
${completo ? reportes.map(r => `<div class="salto">${cuerpoReporte(r, config)}</div>`).join('') : ''}`;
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
    lineas.push('', `*Asistencia en la filial:* ${r.total} (${r.adultos} adultos, ${r.ninos} niños)`, `*Equipo:* ${c.asistio} de ${r.equipo.length} presentes`);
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
        ofrenda: lista.reduce((s, r) => s + r.ofrenda, 0)
    };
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
    const fila = (nombre, a, b, extra = '') => `<tr><td>${esc(nombre)}</td><td class="num">${a.n}</td><td class="num">${a.total}</td><td>${delta(a.total, b.total)}</td><td class="num">${a.nuevos}</td><td class="num">${a.decisiones}</td><td class="num">${esc(fmtDinero(a.ofrenda))}</td>${extra}</tr>`;
    const porFilial = config.filiales.map(f => fila(f.mision, cifrasDe(delMes.filter(r => r.filialId === f.id)), cifrasDe(previo.filter(r => r.filialId === f.id)))).join('');
    const porGrupo = gruposOrdenados(config).map(g => {
        const rs = delMes.filter(r => r.grupoId === g.id);
        const eq = rs.reduce((a, r) => { const c = conteo(r.equipo); a.si += c.asistio; a.n += r.equipo.length; return a; }, { si: 0, n: 0 });
        return fila(`${g.nombre} · ${g.lider}`, cifrasDe(rs), cifrasDe(previo.filter(r => r.grupoId === g.id)), `<td class="num">${eq.n ? Math.round(100 * eq.si / eq.n) + '%' : '—'}</td>`);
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
<div class="evitar"><h2>Personas nuevas y decisiones de fe (${personas.length})</h2>${tablaPersonas(personas, true)}</div>
<div class="evitar"><h2>Peticiones de oración pendientes (${pendientes.length})</h2>${pendientes.length ? `<table><thead><tr><th>Nombre</th><th>Necesidad</th><th>Filial</th><th>Desde</th></tr></thead><tbody>${pendientes.map(o => `<tr><td>${esc(o.nombre)}</td><td>${esc(o.necesidad)}</td><td>${esc(o.mision)}</td><td>${esc(fmtFecha(o.creada))}</td></tr>`).join('')}</tbody></table>` : '<p class="texto vacio">No hay peticiones pendientes.</p>'}</div>
<div class="evitar"><h2>Visitas programadas para ${esc(nombreMes(finMesSig.slice(0, 7), true))}</h2>${proximas.length ? `<table><thead><tr><th>Fecha</th><th>Grupo</th><th>Filial</th><th>Actividad</th></tr></thead><tbody>${proximas.map(r => `<tr><td>${esc(fmtFecha(r.proximaFecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.mision)}</td><td>${esc(r.actividadProgramada || '—')}</td></tr>`).join('')}</tbody></table>` : '<p class="texto vacio">No hay visitas programadas.</p>'}</div>
<div class="salto"><h2>Detalle de reportes del mes</h2><table><thead><tr><th>Fecha</th><th>Grupo</th><th>Filial</th><th>Actividad</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Ofrenda</th><th>Revisado</th></tr></thead><tbody>
${delMes.map(r => `<tr><td>${esc(fmtFecha(r.fecha))}</td><td>${esc(r.grupo)}</td><td>${esc(r.mision)}</td><td>${esc(r.tipo)}</td><td class="num">${r.total}</td><td class="num">${r.personas.length}</td><td class="num">${esc(fmtDinero(r.ofrenda))}</td><td>${r.revision ? 'Sí' : 'No'}</td></tr>`).join('') || '<tr><td colspan="8" class="vacio">Sin reportes este mes</td></tr>'}</tbody></table></div>`;
    abrirVentana('Informe mensual', documento(`Informe mensual ${ym}`, cuerpo, config.ajustes));
}

// ---------------------------------------------------------------- Informe anual
export function pdfAnual(todos, config, anio, seguimiento = []) {
    const delAnio = todos.filter(r => r.fecha.startsWith(anio));
    const previo = todos.filter(r => r.fecha.startsWith(String(anio - 1)));
    const A = cifrasDe(delAnio), B = cifrasDe(previo);
    const hayPrevio = previo.length > 0;
    const meses = Array.from({ length: 12 }, (_, i) => `${anio}-${String(i + 1).padStart(2, '0')}`);
    const filaMes = meses.map(m => { const c = cifrasDe(delAnio.filter(r => r.fecha.startsWith(m))); return { m, c }; });
    const maxMes = Math.max(1, ...filaMes.map(x => x.c.total));
    const fila = (nombre, a, extra = '') => `<tr><td>${esc(nombre)}</td><td class="num">${a.n}</td><td class="num">${a.total}</td><td class="num">${a.nuevos}</td><td class="num">${a.decisiones}</td><td class="num">${esc(fmtDinero(a.ofrenda))}</td>${extra}</tr>`;
    const porFilial = config.filiales.map(f => fila(f.mision, cifrasDe(delAnio.filter(r => r.filialId === f.id)))).join('');
    const porGrupo = gruposOrdenados(config).map(g => {
        const rs = delAnio.filter(r => r.grupoId === g.id);
        const eq = rs.reduce((a, r) => { const c = conteo(r.equipo); a.si += c.asistio; a.n += r.equipo.length; return a; }, { si: 0, n: 0 });
        return fila(`${g.nombre} · ${g.lider}`, cifrasDe(rs), `<td class="num">${eq.n ? Math.round(100 * eq.si / eq.n) + '%' : '—'}</td>`);
    }).join('');
    const segAnio = seguimiento.filter(x => x.r.fecha.startsWith(anio));
    const cuentaSeg = Object.keys(ESTADOS_SEGUIMIENTO).map(k => [ESTADOS_SEGUIMIENTO[k], segAnio.filter(x => x.estado === k).length]);
    const cifra = (v, t, d, cls = '') => `<div class="cifra ${cls}"><b>${v}</b><span>${t}</span>${hayPrevio ? `<span style="display:block;margin-top:2px">${d} <span class="muted">vs ${anio - 1}</span></span>` : ''}</div>`;
    const cuerpo = `${membrete(config.ajustes, 'Departamento de Misiones')}
<h1>Informe anual de misiones ${esc(anio)}</h1>
<p class="meta">${delAnio.length} reportes de ${gruposOrdenados(config).length} grupos en ${config.filiales.length} filiales</p>
<div class="cifras evitar">
${cifra(A.n, 'Visitas realizadas', delta(A.n, B.n))}
${cifra(A.total, 'Personas alcanzadas', delta(A.total, B.total), 'total')}
${cifra(A.nuevos, 'Personas nuevas', delta(A.nuevos, B.nuevos))}
${cifra(A.decisiones, 'Decisiones de fe', delta(A.decisiones, B.decisiones))}
</div>
<p class="meta">Adultos ${A.adultos} · Niños ${A.ninos} · Aceptaron a Cristo ${A.acepto} · Reconciliaciones ${A.reconcilio} · Quieren bautizarse ${A.bautismo} · Ofrendas ${esc(fmtDinero(A.ofrenda))}</p>
<div class="evitar"><h2>Mes a mes</h2><table><thead><tr><th>Mes</th><th class="num">Visitas</th><th class="num">Asistentes</th><th style="width:38%"></th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th></tr></thead><tbody>
${filaMes.map(({ m, c }) => `<tr><td>${esc(nombreMes(m, true).split(' ')[0].replace(/^./, x => x.toUpperCase()))}</td><td class="num">${c.n}</td><td class="num">${c.total}</td><td><span style="display:block;height:8px;border-radius:4px;background:#2f6b4f;width:${Math.round(100 * c.total / maxMes)}%;-webkit-print-color-adjust:exact;print-color-adjust:exact"></span></td><td class="num">${c.nuevos}</td><td class="num">${c.decisiones}</td><td class="num">${esc(fmtDinero(c.ofrenda))}</td></tr>`).join('')}
</tbody></table></div>
<div class="evitar"><h2>Por filial</h2><table><thead><tr><th>Filial</th><th class="num">Visitas</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th></tr></thead><tbody>${porFilial}</tbody></table></div>
<div class="evitar"><h2>Por grupo misionero</h2><table><thead><tr><th>Grupo</th><th class="num">Reportes</th><th class="num">Asistentes</th><th class="num">Nuevos</th><th class="num">Decisiones</th><th class="num">Ofrenda</th><th class="num">Equipo</th></tr></thead><tbody>${porGrupo}</tbody></table></div>
${segAnio.length ? `<div class="evitar"><h2>Seguimiento de personas nuevas</h2><p class="meta">${cuentaSeg.map(([t, n]) => `${t}: <b>${n}</b>`).join(' · ')}</p>
<table><thead><tr><th>Nombre</th><th>Tipo</th><th>Filial</th><th>Fecha</th><th>Seguimiento</th></tr></thead><tbody>${segAnio.map(x => `<tr><td>${esc(x.nombre)}</td><td>${esc(TIPOS_PERSONA[x.tipo] || x.tipo || '')}</td><td>${esc(x.r.mision)}</td><td>${esc(fmtFecha(x.r.fecha))}</td><td>${esc(ESTADOS_SEGUIMIENTO[x.estado])}${x.nota ? ` · ${esc(x.nota)}` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
    abrirVentana(`Informe anual ${anio}`, documento(`Informe anual ${anio}`, cuerpo, config.ajustes));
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
            Adultos: r.adultos, Niños: r.ninos, Total: r.total, 'Primera vez': cp.nuevo, 'Aceptaron a Cristo': cp.acepto, Reconciliaciones: cp.reconcilio, 'Quieren bautizarse': cp.bautismo,
            Ofrenda: r.ofrenda, 'Equipo asistió': c.asistio, 'Equipo faltó': c.falta, 'Equipo con permiso': c.permiso,
            'Actividad realizada': r.actividadRealizada || '', 'Próxima visita': r.proximaFecha || '', 'Actividad programada': r.actividadProgramada || '',
            'Visitas realizadas': r.visitasRealizadas || '', 'Hermanos enfermos y oración': textoOracion(r) || '', Observaciones: r.observaciones || '',
            Revisado: r.revision ? 'Sí' : 'No', 'Comentario del administrador': r.revision?.comentario || ''
        };
    });
    const hojaPersonas = reportes.flatMap(r => r.personas.map(p => ({ Fecha: r.fecha, Filial: r.mision, Grupo: r.grupo, Nombre: p.nombre, Teléfono: p.telefono || '', Registro: TIPOS_PERSONA[p.tipo] || p.tipo })));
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
    Object.keys(hr).forEach(k => { if (/^Q\d+$/.test(k) && typeof hr[k].v === 'number') hr[k].z = '"$"#,##0.00'; });
    agregar(hojaPersonas, 'Personas y decisiones', [11, 12, 12, 26, 12, 20]);
    const he = agregar(hojaEquipo, 'Asistencia del equipo', [12, 26, 9, 9, 9, 13]);
    Object.keys(he).forEach(k => { if (/^F\d+$/.test(k) && typeof he[k].v === 'number') he[k].z = '0%'; });
    agregar(hojaOracion, 'Oración', [24, 36, 12, 12, 18, 11, 11]);
    XLSX.writeFile(libro, nombreArchivo);
    return 'xlsx';
}

export { conteo, nombreMes };
