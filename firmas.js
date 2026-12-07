// Captura de firmas: dibujadas con el dedo o tomadas de una foto de la firma en papel.
// El resultado es un PNG con fondo transparente, recortado y liviano, listo para el PDF.
import { abrirModal, $ } from './app.js';

const TINTA = [24, 36, 74];

// Recorta el área con trazo y devuelve un PNG pequeño.
function recortar(canvas) {
    const ctx = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    const px = ctx.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0 || (x1 - x0) * (y1 - y0) < 60) return null;
    const m = 6;
    x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const ancho = x1 - x0 + 1, alto = y1 - y0 + 1;
    const esc = Math.min(1, 600 / ancho, 220 / alto);
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(ancho * esc)); out.height = Math.max(1, Math.round(alto * esc));
    out.getContext('2d').drawImage(canvas, x0, y0, ancho, alto, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
}

// Convierte una foto (papel claro, tinta oscura) en firma con fondo transparente.
export function firmaDesdeArchivo(archivo) {
    return new Promise((res, rej) => {
        const url = URL.createObjectURL(archivo);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            const esc = Math.min(1, 1200 / img.width, 600 / img.height);
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * esc); c.height = Math.round(img.height * esc);
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, c.width, c.height);
            const datos = ctx.getImageData(0, 0, c.width, c.height);
            const px = datos.data;
            const lum = new Float32Array(px.length / 4);
            for (let i = 0; i < lum.length; i++) lum[i] = px[i * 4 + 3] < 20 ? 255 : 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
            // Tono del papel: percentil 85 de la luminosidad.
            const orden = Array.from(lum).sort((a, b) => a - b);
            const papel = orden[Math.floor(orden.length * 0.85)];
            const corte = papel * 0.72;
            for (let i = 0; i < lum.length; i++) {
                const a = lum[i] >= corte ? 0 : Math.min(255, ((corte - lum[i]) / corte) * 255 * 3);
                px[i * 4] = TINTA[0]; px[i * 4 + 1] = TINTA[1]; px[i * 4 + 2] = TINTA[2]; px[i * 4 + 3] = a;
            }
            ctx.putImageData(datos, 0, 0);
            const r = recortar(c);
            r ? res(r) : rej(new Error('No se encontró una firma en la foto. Usa papel blanco y tinta oscura.'));
        };
        img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo abrir la imagen.')); };
        img.src = url;
    });
}

// Abre un recuadro para firmar con el dedo o el mouse. Devuelve el PNG o null si se cancela.
export function dibujarFirma(titulo) {
    return new Promise(res => {
        let resultado = null;
        const dlg = abrirModal({
            titulo,
            cuerpo: `<p class="muted pequeno" style="margin-top:0">Firma dentro del recuadro con el dedo o el mouse.</p>
                <div class="pad-firma"><canvas width="900" height="340"></canvas><span class="pad-linea"></span></div>`,
            acciones: [
                { texto: 'Borrar', onClick: () => { ctx.clearRect(0, 0, cv.width, cv.height); } },
                { texto: 'Usar esta firma', clase: 'btn-pri', onClick: d => { resultado = recortar(cv); if (!resultado) { alertaVacia(d); return; } d.close(); } }
            ]
        });
        const cv = $('canvas', dlg);
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgb(${TINTA})`; ctx.lineWidth = 5;
        const punto = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
        let previo = null;
        cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); previo = punto(e); ctx.beginPath(); ctx.arc(previo[0], previo[1], 2.4, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); });
        cv.addEventListener('pointermove', e => {
            if (!previo) return;
            const p = punto(e);
            ctx.beginPath(); ctx.moveTo(previo[0], previo[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            previo = p;
        });
        const soltar = () => { previo = null; };
        cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
        dlg.addEventListener('close', () => res(resultado));
    });
}

function alertaVacia(dlg) {
    let p = $('.error', dlg);
    if (!p) { p = document.createElement('p'); p.className = 'error'; $('.modal-cuerpo', dlg).appendChild(p); }
    p.textContent = 'El recuadro está vacío. Firma antes de continuar.';
}
