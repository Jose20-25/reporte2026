// Avisos automáticos al celular del administrador cuando un grupo envía su reporte.
// Canales gratuitos que funcionan sin servidor propio: Telegram, ntfy y WhatsApp por CallMeBot.
import { fmtFecha, contarPersonas } from './app.js';

const CLAVE = 'avisosPendientes';
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch { return []; } };
const guardar = l => { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch {} };

export const CANALES = {
    '': 'Ninguno',
    telegram: 'Telegram',
    ntfy: 'Notificación con la app ntfy',
    whatsapp: 'WhatsApp (CallMeBot)'
};

export const avisosActivos = a => !!(a && (
    (a.canal === 'telegram' && a.telegramToken && a.telegramChat) ||
    (a.canal === 'ntfy' && a.ntfyTema) ||
    (a.canal === 'whatsapp' && a.waTelefono && a.waApikey)));

export function textoAviso(r) {
    const cp = contarPersonas(r.personas);
    const nuevos = r.personas.length ? ` · ${r.personas.length} personas nuevas${cp.acepto ? ` (${cp.acepto} aceptaron a Cristo)` : ''}` : '';
    return `📋 Nuevo reporte de ${r.grupo} (${r.lider})\n📍 ${r.mision} · ${fmtFecha(r.fecha, true)}\n👥 ${r.total} asistentes${nuevos}`;
}

// Envía un mensaje por el canal configurado. Lanza error si no se pudo enviar.
export async function enviarAviso(a, texto) {
    if (!avisosActivos(a)) throw new Error('Avisos sin configurar');
    if (a.canal === 'telegram') {
        const url = `https://api.telegram.org/bot${encodeURIComponent(a.telegramToken.trim())}/sendMessage`;
        const cuerpo = new URLSearchParams({ chat_id: a.telegramChat.trim(), text: texto });
        let r;
        try { r = await fetch(url, { method: 'POST', body: cuerpo }); }
        catch { await fetch(url, { method: 'POST', body: cuerpo, mode: 'no-cors' }); return; }
        if (!r.ok) throw new Error('Telegram respondió ' + r.status + '. Revisa el token y el número de chat.');
        return;
    }
    if (a.canal === 'ntfy') {
        const tema = a.ntfyTema.trim().replace(/[^A-Za-z0-9_-]/g, '');
        const r = await fetch(`https://ntfy.sh/${tema}?title=${encodeURIComponent('Reportes misioneros')}&tags=church`, { method: 'POST', body: texto });
        if (!r.ok) throw new Error('ntfy respondió ' + r.status);
        return;
    }
    if (a.canal === 'whatsapp') {
        const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(a.waTelefono.replace(/\D/g, ''))}&text=${encodeURIComponent(texto)}&apikey=${encodeURIComponent(a.waApikey.trim())}`;
        await fetch(url, { mode: 'no-cors' });
    }
}

// Guarda el aviso de un reporte recién creado; se envía cuando el reporte llega al sistema.
export function encolarAviso(id, texto) {
    const l = leer().filter(x => x.id !== id);
    l.push({ id, texto, desde: Date.now() });
    guardar(l);
}

// Revisa la cola: los reportes que ya llegaron al sistema disparan su aviso.
let enCurso = false;
export async function procesarAvisos(avisos, reportes) {
    if (enCurso || !navigator.onLine) return;
    const l = leer();
    if (!l.length) return;
    if (!avisosActivos(avisos)) { guardar([]); return; }
    enCurso = true;
    try {
        const quedan = [];
        for (const x of l) {
            const r = reportes.find(r => r.id === x.id);
            const viejo = Date.now() - x.desde > 7 * 864e5;
            if (!r) { if (!viejo) quedan.push(x); continue; }
            if (r.pendiente) { quedan.push(x); continue; }
            try { await enviarAviso(avisos, x.texto); }
            catch (e) { console.warn('Aviso no enviado', e); if (!viejo) quedan.push(x); }
        }
        guardar([...quedan, ...leer().filter(y => !l.some(x => x.id === y.id))]);
    } finally { enCurso = false; }
}
