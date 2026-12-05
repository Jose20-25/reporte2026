// Informes: PDF (por impresión del navegador), Excel (CSV) y resumen para WhatsApp.
import { esc, fmtFecha, nombreMes, ESTADOS, gruposOrdenados, hoyISO } from './app.js';

const ORIGEN = location.href.replace(/[^/]*$/, '');
const conteo = equipo => equipo.reduce((c, m) => (c[m.estado] = (c[m.estado] || 0) + 1, c), { asistio: 0, falta: 0, permiso: 0 });

const ESTILO = `
@page { size: letter; margin: 14mm 14mm 16mm; }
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
.evitar { break-inside: avoid; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.barra-pct { height: 8px; background: #e6ece8; border-radius: 4px; overflow: hidden; min-width: 60px; }
.barra-pct i { display: block; height: 100%; background: #2f6b4f; }
@media print { .barra { display: none; } .hoja { padding: 0; } }
`;

function documento(titulo, cuerpo, ajustes) {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="${esc(ORIGEN)}">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,700&display=swap" rel="stylesheet">
<style>${ESTILO}</style></head><body>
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

function cuerpoReporte(r, config) {
    const filial = config.filiales.find(f => f.id === r.filialId) || {};
    const grupo = config.grupos[r.grupoId] || {};
    const c = conteo(r.equipo);
    const filas = r.equipo.map(m => `<tr><td>${esc(m.nombre)}${m.rol === 'lider' ? ' <b>(encargado)</b>' : ''}</td><td><span class="est ${ESTADOS[m.estado]?.clase || ''}">${esc(ESTADOS[m.estado]?.texto || m.estado)}</span></td></tr>`).join('');
    return `${membrete(config.ajustes, 'Departamento de Misiones', filial.logo)}
<h1>Informe de visita misionera</h1>
<p class="meta">Filial ${esc(r.mision)} · ${esc(fmtFecha(r.fecha, true))}</p>
<table class="datos evitar">
<tr><td>Grupo misionero</td><td>${esc(r.grupo)}</td></tr>
<tr><td>Encargado del grupo</td><td>${esc(r.lider)}</td></tr>
<tr><td>Filial visitada</td><td>${esc(r.mision)}</td></tr>
<tr><td>Pastor de la filial</td><td>${esc(r.pastorFilial || filial.pastor || '—')}</td></tr>
<tr><td>Tipo de actividad</td><td>${esc(r.tipo)}</td></tr>
<tr><td>Fecha de la actividad</td><td>${esc(fmtFecha(r.fecha, true))}</td></tr>
</table>
<h2>Asistencia en la filial</h2>
<div class="cifras evitar">
<div class="cifra"><b>${r.adultos}</b><span>Adultos</span></div>
<div class="cifra"><b>${r.ninos}</b><span>Niños</span></div>
<div class="cifra total"><b>${r.total}</b><span>Total de asistentes</span></div>
<div class="cifra"><b>${c.asistio}/${r.equipo.length}</b><span>Equipo presente</span></div>
</div>
<h2>Asistencia del equipo misionero</h2>
<table class="evitar"><thead><tr><th>Integrante</th><th style="width:130px">Estado</th></tr></thead><tbody>${filas || '<tr><td colspan="2" class="vacio">Sin lista de asistencia</td></tr>'}</tbody></table>
<p class="meta" style="margin-top:6px">Asistieron ${c.asistio} · Faltaron ${c.falta} · Con permiso ${c.permiso}</p>
<div class="evitar"><h2>Actividad realizada</h2>${parrafo(r.actividadRealizada)}</div>
<div class="evitar"><h2>Actividad programada</h2>${parrafo(r.actividadProgramada)}</div>
<div class="evitar"><h2>Visitas realizadas a hermanos</h2>${parrafo(r.visitasRealizadas)}</div>
<div class="evitar"><h2>Hermanos enfermos o con necesidad de oración</h2>${parrafo(r.hermanosEnfermos)}</div>
<div class="evitar"><h2>Observaciones</h2>${parrafo(r.observaciones)}</div>
<div class="firmas evitar">
<div>${esc(r.lider)}<small>Encargado del ${esc(grupo.nombre || r.grupo)}</small></div>
<div>${esc(r.pastorFilial || filial.pastor || '') || '&nbsp;'}<small>Pastor de la filial</small></div>
<div>&nbsp;<small>Recibido por</small></div>
</div>`;
}

export function pdfReporte(r, config) {
    abrirVentana(`Informe ${r.mision} ${r.fecha}`, documento(`Informe ${r.mision} ${r.fecha}`, cuerpoReporte(r, config), config.ajustes));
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
    const lista = estado => r.equipo.filter(m => m.estado === estado).map(m => m.nombre).join(', ');
    const lineas = [
        `*Informe de visita misionera*`,
        `📍 Filial: ${r.mision}`,
        `📅 Fecha: ${fmtFecha(r.fecha, true)}`,
        `👥 ${r.grupo} · ${r.lider}`,
        `🙏 Actividad: ${r.tipo}`,
        ``,
        `*Asistencia en la filial:* ${r.total} (${r.adultos} adultos, ${r.ninos} niños)`,
        `*Equipo:* ${c.asistio} de ${r.equipo.length} presentes`
    ];
    if (c.falta) lineas.push(`Faltaron: ${lista('falta')}`);
    if (c.permiso) lineas.push(`Con permiso: ${lista('permiso')}`);
    const extra = [['Actividad realizada', r.actividadRealizada], ['Próxima actividad', r.actividadProgramada], ['Visitas', r.visitasRealizadas], ['Hermanos enfermos', r.hermanosEnfermos], ['Observaciones', r.observaciones]];
    extra.forEach(([t, v]) => { if (v && v.trim()) lineas.push('', `*${t}:* ${v.trim()}`); });
    return lineas.join('\n');
}

export function enviarWhatsApp(r, numero) {
    const n = String(numero || '').replace(/\D/g, '');
    window.open(`https://wa.me/${n}?text=${encodeURIComponent(textoWhatsApp(r))}`, '_blank');
}

export { conteo, nombreMes };
