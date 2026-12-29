// Núcleo de Reportes Misioneros: conexión a Firebase, sesión, datos y utilidades de interfaz.
// Con ?demo=1 funciona sin internet usando datos de prueba guardados solo en este navegador.

export const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAwmRlPyHbhwdxpcTZXCihF4OwkW6yde0M",
    authDomain: "reporte2027.firebaseapp.com",
    projectId: "reporte2027",
    storageBucket: "reporte2027.firebasestorage.app",
    messagingSenderId: "459626323339",
    appId: "1:459626323339:web:6217e0ee47216723af238e",
    measurementId: "G-EFT7NTMHB4"
};
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const DOMINIO = 'misiones-refugio.app';
export const correoDe = usuario => `${String(usuario).trim().toLowerCase()}@${DOMINIO}`;

// ---------------------------------------------------------------- Datos iniciales
export const CONFIG_INICIAL = {
    version: 2,
    ajustes: { nombreIglesia: 'Iglesia Refugio de Jehová', whatsapp: '50370122548' },
    firmas: { grupos: {}, pastorEncargado: { nombre: '', img: '' }, pastorGeneral: { nombre: '', img: '' } },
    grupos: {
        sauce: { nombre: 'Grupo N°1', mision: 'El Sauce', emoji: '🌿', lider: 'Pastor Denis Mayora', auxiliares: ['Maribel de Mayora', 'Denis Jr Mayora', 'Jeremy Mayora', 'Ezequiel Ayala', 'Alejandra de Leon', 'Alvaro Leon', 'Maite Leon', 'Glenda de Yanez', 'David Yanez', 'Douglas Jimenez', 'Maura de Jimenez', 'Angel Ayala'].map(nombre => ({ nombre })) },
        pital: { nombre: 'Grupo N°2', mision: 'El Pital', emoji: '⛰️', lider: 'Pastor Cesar Cuchillas', auxiliares: ['Melissa de Cuchillas', 'Blanquita', 'Neysi de Sandoval', 'Brenda de Mejia', 'Mauricio Mejia', 'Kenneth Mejia', 'Belen Mejia', 'Joselyn Mejia', 'Francisquito Sandoval'].map(nombre => ({ nombre })) },
        tekera: { nombre: 'Grupo N°3', mision: 'La Tekera', emoji: '🏘️', lider: 'Damaris de Nolasco', auxiliares: ['Joselito Nolasco', 'Anthony Nolasco', 'Ariadna Nolasco', 'Antonio Mayora', 'Kevin Rodriguez', 'Vanessa de Rodriguez', 'Moises Rodriguez', 'Hazel Rodriguez'].map(nombre => ({ nombre })) }
    },
    filiales: [
        { id: 'sauce', mision: 'El Sauce', emoji: '🌿', logo: 'logo/El Sauce.png', pastor: '', descripcion: 'Comunidad agrícola dedicada al servicio y la evangelización.', activa: true },
        { id: 'pital', mision: 'El Pital', emoji: '⛰️', logo: 'logo/El Pital.png', pastor: '', descripcion: 'Misión de montaña que acompaña a familias rurales.', activa: true },
        { id: 'tekera', mision: 'La Tekera', emoji: '🏘️', logo: 'logo/La Tekera.png', pastor: '', descripcion: 'Comunidad enfocada en fortalecer familias y nuevas generaciones.', activa: true }
    ]
};

export function normalizarConfig(c) {
    const base = JSON.parse(JSON.stringify(CONFIG_INICIAL));
    if (!c || typeof c !== 'object') c = JSON.parse(JSON.stringify(base));
    const grupos = c.grupos && Object.keys(c.grupos).length ? c.grupos : base.grupos;
    Object.values(grupos).forEach(g => {
        g.origen = g.origen || 'Iglesia Central';
        g.metaVisitas = Number(g.metaVisitas) || 0;
        g.auxiliares = (Array.isArray(g.auxiliares) ? g.auxiliares : []).map(a => typeof a === 'string' ? { nombre: a } : { nombre: a.nombre || '' }).filter(a => a.nombre);
    });
    const filiales = (Array.isArray(c.filiales) && c.filiales.length ? c.filiales : base.filiales)
        .map((f, i) => ({ pastor: '', descripcion: '', activa: true, firma: '', emblema: '', patron: '', ...f, color: f.color || COLORES_FILIAL[i % COLORES_FILIAL.length], metaVisitas: Number(f.metaVisitas) || 0, metaAsistentes: Number(f.metaAsistentes) || 0 }));
    const fi = c.firmas || {};
    const firmas = { grupos: { ...(fi.grupos || {}) }, pastorEncargado: { nombre: '', img: '', ...(fi.pastorEncargado || {}) }, pastorGeneral: { nombre: '', img: '', ...(fi.pastorGeneral || {}) } };
    return { version: 2, ajustes: { ...base.ajustes, ...(c.ajustes || {}) }, avisos: { canal: '', ...(c.avisos || {}) }, firmas, grupos, filiales };
}

export const gruposOrdenados = config => Object.entries(config.grupos)
    .map(([id, g]) => ({ id, ...g }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));

// Completa los reportes antiguos (sin grupoId/filialId) y unifica tipos de datos.
export const COLORES_FILIAL = ['#2E7D8C', '#C0702E', '#7A5BA6', '#B8476A', '#4F7A2A', '#3B5BA8'];
// ---------------------------------------------------------------- Identidad de filiales y grupos
// Cada filial tiene color, patrón de fondo, emblema (dibujo propio) y logo; cada grupo, su color e insignia.
export const COLORES_GRUPO = ['#D99A12', '#D6457A', '#2F8FD0', '#5AA83A', '#E06A2C', '#8E6BD8'];
export const EMBLEMAS = {
    sauce: ['Árbol de sauce', '<path d="M12 21v-7"/><path d="M12 14c-1-3-1-6 0-9 1 3 1 6 0 9z"/><path d="M12 9c-3 0-6 2-7 7M12 9c3 0 6 2 7 7M12 11.5c-2 .5-3.5 2.5-4 6M12 11.5c2 .5 3.5 2.5 4 6"/>'],
    pita: ['Planta de pita', '<path d="M12 21V8M12 21l-4-9M12 21l4-9M12 21l-7.5-5M12 21l7.5-5M12 21L9.5 4M12 21l2.5-17"/><path d="M4 21h16"/>'],
    monte: ['Montaña y estrella', '<path d="M2.5 19.5l6-10 4 6 2.5-3.5 6.5 7.5z"/><circle cx="17" cy="6" r="2.2"/>'],
    estrella: ['Estrella', '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'],
    palma: ['Palmera', '<path d="M12 21c0-5 .5-9 2-12"/><path d="M14 9c-2-3-6-3-8-1M14 9c2-3 6-3 8 0M14 9c0-3-2-5-5-5M14 9c1-3 4-4 6-3"/><path d="M8 21h10"/>'],
    rio: ['Río', '<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0"/>'],
    sol: ['Sol naciente', '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 6v3M5.6 9.6l2 2M18.4 9.6l-2 2M2.5 14h2.5M19 14h2.5"/>'],
    paloma: ['Paloma', '<path d="M3 13c4 0 6-3 8-6 1 3 3 4 6 4l4-2-2 4c-1 4-5 6-9 6-3 0-5-2-7-6z"/><circle cx="15.5" cy="10.5" r=".6"/>'],
    biblia: ['Biblia', '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M12 7v5M9.5 9h5"/>'],
    cruz: ['Cruz', '<path d="M12 3.5v17M7 8.5h10"/><path d="M12 1.8l8.2 4.7v9.5L12 20.7 3.8 16V6.5z" opacity=".55"/>']
};
export const PATRONES = { ondas: 'Ondas', diag: 'Líneas diagonales', puntos: 'Puntos', hex: 'Hexágonos', cuadros: 'Cuadrícula', zigzag: 'Zigzag' };
const ORDEN_EMBLEMAS = ['sauce', 'pita', 'monte', 'estrella', 'palma', 'rio'];
const ORDEN_PATRONES = ['ondas', 'diag', 'puntos', 'hex', 'cuadros', 'zigzag'];
export const emblemaSVG = (k, s = 24, grosor = 1.7) => `<svg class="emblema" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(EMBLEMAS[k] || EMBLEMAS.cruz)[1]}</svg>`;
// Patrón como fondo CSS (SVG en línea), en el color pedido.
export function patronURL(k, color, op = .35) {
    const c = encodeURIComponent(color || '#56675E');
    const t = {
        hex: `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='48' viewBox='0 0 28 48'><path d='M14 0l14 8v16l-14 8L0 24V8zM14 32v16' fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1'/></svg>`,
        ondas: `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='16' viewBox='0 0 40 16'><path d='M0 8c5-6 15-6 20 0s15 6 20 0' fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1.2'/></svg>`,
        diag: `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'><path d='M-2 16L16 -2' stroke='${c}' stroke-opacity='${op}' stroke-width='1.2'/></svg>`,
        puntos: `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'><circle cx='7' cy='7' r='1.5' fill='${c}' fill-opacity='${op}'/></svg>`,
        cuadros: `<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 18 18'><path d='M18 0H0v18' fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1'/></svg>`,
        zigzag: `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='12' viewBox='0 0 24 12'><path d='M0 9l6-6 6 6 6-6 6 6' fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1.2'/></svg>`
    }[PATRONES[k] ? k : 'ondas'];
    return `url('data:image/svg+xml,${t.replace(/'/g, '%27').replace(/#/g, '%23')}')`;
}
// Datos de identidad de una filial (con valores por defecto según su lugar en la lista).
export function identidadFilial(config, idOFilial) {
    const f = typeof idOFilial === 'object' && idOFilial ? idOFilial : (config.filiales.find(x => x.id === idOFilial) || {});
    const i = Math.max(0, config.filiales.indexOf(config.filiales.find(x => x.id === f.id)));
    return { nombre: f.mision || '', color: f.color || COLORES_FILIAL[i % COLORES_FILIAL.length], emblema: EMBLEMAS[f.emblema] ? f.emblema : ORDEN_EMBLEMAS[i % ORDEN_EMBLEMAS.length],
        patron: PATRONES[f.patron] ? f.patron : ORDEN_PATRONES[i % ORDEN_PATRONES.length], logo: f.logo || '' };
}
// Variables CSS de la filial para pintar tarjetas: --fc (color) y --pat (patrón).
export function estiloFilial(config, idOFilial) {
    const d = identidadFilial(config, idOFilial);
    return `--fc:${d.color};--pat:${patronURL(d.patron, d.color, .5)}`;
}
export const numeroGrupo = g => (String(g?.nombre || '').match(/\d+/) || [String(g?.nombre || '?').trim().charAt(0).toUpperCase() || '?'])[0];
export function colorGrupo(config, id) {
    const g = config.grupos[id]; if (!g) return '#8a9a92';
    if (g.color) return g.color;
    const orden = gruposOrdenados(config).map(x => x.id);
    return COLORES_GRUPO[Math.max(0, orden.indexOf(id)) % COLORES_GRUPO.length];
}
// Insignia hexagonal con el número del grupo, en el color del grupo.
export function insigniaGrupo(config, id, s = 26) {
    const g = config.grupos[id], c = colorGrupo(config, id), n = esc(numeroGrupo(g));
    return `<svg class="insignia" width="${s}" height="${s}" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 1.5l10 5.75v11.5L13 24.5 3 18.75V7.25z" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="1.8"/><text x="13" y="17.2" text-anchor="middle" font-size="${n.length > 1 ? 9.5 : 12}" font-weight="700" font-family="Chakra Petch, Arial, sans-serif" fill="${c}">${n}</text></svg>`;
}
export const colorFilial = (config, id) => config.filiales.find(f => f.id === id)?.color || '#56675E';
export const EDADES = { nino: 'Niño', joven: 'Joven', adulto: 'Adulto', mayor: 'Adulto mayor' };
export const PRIORIDADES = { alta: 'Urgente', media: 'Importante', baja: 'Puede esperar' };
export const ESTADOS_NECESIDAD = { pendiente: 'Pendiente', proceso: 'En proceso', resuelta: 'Resuelta' };
export const PAGO_GASTO = { misioneros: 'Los misioneros, de su bolsa', iglesia: 'La iglesia (fondo de misiones)', ofrenda: 'La ofrenda de la filial', varios: 'Entre varios' };
export const TIPOS_AYUDA = { dinero: 'Ofrenda en dinero', viveres: 'Víveres', ropa: 'Ropa', medicina: 'Medicinas', otro: 'Otra ayuda' };
export const DIFICULTADES = ['Lluvia o mal clima', 'Poca convocatoria', 'Transporte', 'Falta de equipo de sonido', 'Problemas en la comunidad'];
const num = v => Math.max(0, Number(v) || 0);
export const claveNecesidad = (n, i) => `${i}-${String(n.descripcion || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '').slice(0, 30)}`;

export function normalizarReporte(r, config) {
    const out = { ...r };
    if (!out.grupoId) {
        const g = gruposOrdenados(config).find(g => (r.grupo || '').startsWith(g.nombre) || (r.lider && r.lider === g.lider));
        out.grupoId = g ? g.id : '';
    }
    if (!out.filialId) {
        const f = config.filiales.find(f => f.mision === r.mision);
        out.filialId = f ? f.id : '';
    }
    out.personas = Array.isArray(r.personas) ? r.personas : [];
    out.oracion = Array.isArray(r.oracion) ? r.oracion : [];
    out.ofrenda = Number(r.ofrenda) || 0;
    out.numFotos = r.numFotos || 0;
    const ce = r.creadoEn;
    out.creadoEnMs = ce && typeof ce.toMillis === 'function' ? ce.toMillis() : (typeof ce === 'number' ? ce : null);
    out.ninos = parseInt(r.ninos) || 0;
    out.hombres = num(r.hombres); out.mujeres = num(r.mujeres); out.jovenes = num(r.jovenes);
    out.conDesglose = out.hombres + out.mujeres + out.jovenes > 0;
    out.adultos = out.conDesglose ? out.hombres + out.mujeres + out.jovenes : parseInt(r.adultos) || 0;
    out.total = parseInt(r.total) || out.adultos + out.ninos;
    out.miembros = r.miembros === '' || r.miembros == null ? null : Math.min(out.total, num(r.miembros));
    out.visitantes = out.miembros === null ? null : out.total - out.miembros;
    out.gastos = { transporte: num(r.gastos?.transporte), alimentacion: num(r.gastos?.alimentacion), materiales: num(r.gastos?.materiales), pagadoPor: PAGO_GASTO[r.gastos?.pagadoPor] ? r.gastos.pagadoPor : 'misioneros' };
    out.gastoTotal = Math.round((out.gastos.transporte + out.gastos.alimentacion + out.gastos.materiales) * 100) / 100;
    out.inversionMisioneros = out.gastos.pagadoPor === 'misioneros' ? out.gastoTotal : 0;
    out.material = { tratados: num(r.material?.tratados), biblias: num(r.material?.biblias), folletos: num(r.material?.folletos) };
    out.eventos = { bautismos: num(r.eventos?.bautismos), presentaciones: num(r.eventos?.presentaciones), santaCena: !!r.eventos?.santaCena, otro: r.eventos?.otro || '' };
    out.ayuda = (Array.isArray(r.ayuda) ? r.ayuda : []).filter(a => a && a.beneficiario).map(a => ({ beneficiario: String(a.beneficiario), tipo: TIPOS_AYUDA[a.tipo] ? a.tipo : 'otro', detalle: a.detalle || '', valor: num(a.valor) }));
    out.ayudaTotal = Math.round(out.ayuda.reduce((s, a) => s + a.valor, 0) * 100) / 100;
    out.necesidades = Array.isArray(r.necesidades) ? r.necesidades.filter(n => n && n.descripcion) : [];
    out.dificultades = Array.isArray(r.dificultades) ? r.dificultades : [];
    out.calificacion = Math.min(5, num(r.calificacion));
    out.ubicacion = r.ubicacion && isFinite(r.ubicacion.lat) && isFinite(r.ubicacion.lng) ? r.ubicacion : null;
    ['horaInicio', 'horaFin', 'lugar', 'testimonio'].forEach(k => { out[k] = r[k] || ''; });
    if (!Array.isArray(out.equipo)) {
        out.equipo = Object.entries(r.asistencia || {}).map(([nombre, estado]) => ({
            nombre: nombre.replace(/ \(Líder\)$/, ''), rol: / \(Líder\)$/.test(nombre) ? 'lider' : 'auxiliar', estado
        })).sort((a, b) => (a.rol === 'lider' ? -1 : 0) - (b.rol === 'lider' ? -1 : 0));
    }
    return out;
}

export const ordenarReportes = lista => lista.sort((a, b) =>
    (b.fecha || '').localeCompare(a.fecha || '') || (b.fechaCreacion || '').localeCompare(a.fechaCreacion || ''));

export const TIPOS_PERSONA = {
    nuevo: 'Primera vez',
    acepto: 'Aceptó a Cristo',
    reconcilio: 'Reconciliación',
    bautismo: 'Quiere bautizarse'
};
export function contarPersonas(lista) {
    const c = { nuevo: 0, acepto: 0, reconcilio: 0, bautismo: 0 };
    (lista || []).forEach(p => { if (c[p.tipo] !== undefined) c[p.tipo]++; });
    return c;
}
export const ESTADOS_ORACION = { activa: 'Pendiente', visitado: 'Visitado', respondida: 'Oración contestada' };
function itemOracion(o, rep, reporteId, perfil) {
    return { nombre: o.nombre, necesidad: o.necesidad || '', grupoId: rep.grupoId, filialId: rep.filialId, mision: rep.mision, reporteId,
        estado: 'activa', creada: new Date().toISOString(), creadaPorNombre: perfil?.nombre || '' };
}

// ---------------------------------------------------------------- Backend Firebase
async function crearBackendFirebase() {
    const [appMod, authMod, fs] = await Promise.all([
        import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
    ]);
    const app = appMod.initializeApp(FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    let db;
    try {
        db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
    } catch (e) {
        db = fs.getFirestore(app);
    }
    const d = (...p) => fs.doc(db, ...p);
    let perfilActual = null;

    async function conAuthSecundaria(fn) {
        const sec = appMod.initializeApp(FIREBASE_CONFIG, 'sec-' + Date.now());
        const sAuth = authMod.initializeAuth(sec, { persistence: authMod.inMemoryPersistence });
        try { return await fn(sAuth); } finally { await authMod.signOut(sAuth).catch(() => {}); await appMod.deleteApp(sec).catch(() => {}); }
    }

    async function cargarPerfil(user) {
        const snap = await fs.getDoc(d('usuarios', user.uid));
        if (!snap.exists()) return null;
        const p = snap.data();
        if (p.activo === false) return null;
        return { uid: user.uid, ...p };
    }

    const api = {
        demo: false,
        onAuth(cb) {
            return authMod.onAuthStateChanged(auth, async user => {
                if (!user) { perfilActual = null; return cb(null); }
                try { perfilActual = await cargarPerfil(user); } catch (e) { perfilActual = null; }
                cb(perfilActual);
            });
        },
        async login(usuario, password) {
            const cred = await authMod.signInWithEmailAndPassword(auth, correoDe(usuario), password);
            const p = await cargarPerfil(cred.user);
            if (!p) { await authMod.signOut(auth); throw Object.assign(new Error('perfil'), { code: 'app/sin-perfil' }); }
            perfilActual = p;
            return p;
        },
        logout: () => authMod.signOut(auth),
        async sistemaIniciado() {
            const s = await fs.getDoc(d('configuracion', 'sistema'));
            return s.exists();
        },
        async cuentasPublicas() {
            const s = await fs.getDoc(d('configuracion', 'cuentas'));
            return s.exists() ? (s.data().lista || []) : [];
        },
        async configurarSistema({ admin, grupos }) {
            let user;
            try {
                user = (await authMod.createUserWithEmailAndPassword(auth, correoDe(admin.usuario), admin.password)).user;
            } catch (e) {
                if (e.code !== 'auth/email-already-in-use') throw e;
                user = (await authMod.signInWithEmailAndPassword(auth, correoDe(admin.usuario), admin.password)).user;
            }
            const b = fs.writeBatch(db);
            b.set(d('usuarios', user.uid), { usuario: admin.usuario, nombre: admin.nombre, rol: 'administrador', grupoId: '', activo: true });
            b.set(d('configuracion', 'sistema'), { iniciado: true, fecha: new Date().toISOString() });
            b.set(d('configuracion', 'cuentas'), { lista: [{ usuario: admin.usuario, nombre: admin.nombre }] });
            await b.commit();
            perfilActual = { uid: user.uid, usuario: admin.usuario, nombre: admin.nombre, rol: 'administrador', grupoId: '' };
            const cfg = await fs.getDoc(d('configuracion', 'grupos'));
            await fs.setDoc(d('configuracion', 'grupos'), normalizarConfig(cfg.exists() ? cfg.data() : null));
            for (const g of grupos) await api.crearUsuario({ ...g, rol: 'lider' });
            await api.borrarDatosAntiguos();
            return perfilActual;
        },
        async obtenerConfig() {
            const s = await fs.getDoc(d('configuracion', 'grupos'));
            return normalizarConfig(s.exists() ? s.data() : null);
        },
        guardarConfig: config => fs.setDoc(d('configuracion', 'grupos'), normalizarConfig(config)),
        escucharReportes({ grupoId, desde } = {}, cb, onError) {
            const col = fs.collection(db, 'reportes');
            const q = grupoId ? fs.query(col, fs.where('grupoId', '==', grupoId)) : desde ? fs.query(col, fs.where('fecha', '>=', desde)) : col;
            return fs.onSnapshot(q, { includeMetadataChanges: true }, snap => {
                cb(snap.docs.map(x => ({ id: x.id, ...x.data({ serverTimestamps: 'estimate' }), pendiente: x.metadata.hasPendingWrites })));
            }, onError);
        },
        // Guarda el reporte, sus fotos y sus peticiones de oración en una sola operación (funciona sin señal).
        crearReporte(data, { fotos = [], oracion = [] } = {}) {
            const ref = fs.doc(fs.collection(db, 'reportes'));
            const b = fs.writeBatch(db);
            b.set(ref, { ...data, numFotos: fotos.length, creadoPor: perfilActual.uid, creadoEn: fs.serverTimestamp() });
            if (fotos.length) b.set(d('fotosReportes', ref.id), { grupoId: data.grupoId, fotos });
            oracion.forEach(o => b.set(fs.doc(fs.collection(db, 'oracion')), itemOracion(o, data, ref.id, perfilActual)));
            return { id: ref.id, enviado: b.commit() };
        },
        editarReporte(id, data, { fotos, teniaFotos = false, oracionNueva = [] } = {}) {
            const b = fs.writeBatch(db);
            b.update(d('reportes', id), { ...data, ...(fotos ? { numFotos: fotos.length } : {}), editadoEn: new Date().toISOString() });
            if (fotos && fotos.length) b.set(d('fotosReportes', id), { grupoId: data.grupoId, fotos });
            else if (fotos && teniaFotos) b.delete(d('fotosReportes', id));
            oracionNueva.forEach(o => b.set(fs.doc(fs.collection(db, 'oracion')), itemOracion(o, data, id, perfilActual)));
            return b.commit();
        },
        async obtenerFotos(id) {
            const s = await fs.getDoc(d('fotosReportes', id));
            return s.exists() ? (s.data().fotos || []) : [];
        },
        eliminarReporte(id, { numFotos = 0 } = {}) {
            const b = fs.writeBatch(db);
            b.delete(d('reportes', id));
            if (numFotos) b.delete(d('fotosReportes', id));
            return b.commit();
        },
        actualizarReporte: (id, data) => fs.updateDoc(d('reportes', id), data),
        guardarSeguimiento: (id, clave, valor) => fs.updateDoc(d('reportes', id), { ['seguimiento.' + clave]: valor }),
        guardarNecesidad: (id, clave, valor) => fs.updateDoc(d('reportes', id), { ['necesidadesEstado.' + clave]: valor }),
        async respaldo() {
            const leer = async nombre => (await fs.getDocs(fs.collection(db, nombre))).docs.map(x => ({ id: x.id, ...x.data() }));
            const [reportes, oracion, cfg] = await Promise.all([leer('reportes'), leer('oracion'), fs.getDoc(d('configuracion', 'grupos'))]);
            return { config: cfg.data() || null, reportes, oracion };
        },
        revisarReporte: (id, comentario) => fs.updateDoc(d('reportes', id), { revision: { estado: 'revisado', comentario: comentario || '', fecha: new Date().toISOString(), por: perfilActual.nombre } }),
        escucharOracion({ grupoId } = {}, cb, onError) {
            const col = fs.collection(db, 'oracion');
            const q = grupoId ? fs.query(col, fs.where('grupoId', '==', grupoId)) : col;
            return fs.onSnapshot(q, snap => cb(snap.docs.map(x => ({ id: x.id, ...x.data() }))), onError);
        },
        actualizarOracion: (id, data) => fs.updateDoc(d('oracion', id), { ...data, actualizada: new Date().toISOString(), actualizadaPor: perfilActual.nombre }),
        eliminarOracion: id => fs.deleteDoc(d('oracion', id)),
        async borrarTodosLosReportes() {
            const fotos = await fs.getDocs(fs.collection(db, 'fotosReportes'));
            for (const x of fotos.docs) await fs.deleteDoc(x.ref);
            const snap = await fs.getDocs(fs.collection(db, 'reportes'));
            for (let i = 0; i < snap.docs.length; i += 400) {
                const b = fs.writeBatch(db);
                snap.docs.slice(i, i + 400).forEach(x => b.delete(x.ref));
                await b.commit();
            }
        },
        async listarUsuarios() {
            const snap = await fs.getDocs(fs.collection(db, 'usuarios'));
            return snap.docs.map(x => ({ uid: x.id, ...x.data() }));
        },
        async actualizarCuentasPublicas() {
            const lista = (await api.listarUsuarios()).filter(u => u.activo !== false)
                .map(u => ({ usuario: u.usuario, nombre: u.nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
            await fs.setDoc(d('configuracion', 'cuentas'), { lista });
        },
        async crearUsuario({ usuario, nombre, password, rol, grupoId }) {
            const uid = await conAuthSecundaria(async sAuth => {
                try {
                    return (await authMod.createUserWithEmailAndPassword(sAuth, correoDe(usuario), password)).user.uid;
                } catch (e) {
                    if (e.code !== 'auth/email-already-in-use') throw e;
                    return (await authMod.signInWithEmailAndPassword(sAuth, correoDe(usuario), password)).user.uid;
                }
            });
            const b = fs.writeBatch(db);
            b.set(d('usuarios', uid), { usuario, nombre, rol, grupoId: rol === 'administrador' ? '' : grupoId, activo: true });
            b.set(d('credenciales', uid), { usuario, password });
            await b.commit();
            await api.actualizarCuentasPublicas();
            return uid;
        },
        async editarUsuario(uid, datos) {
            await fs.updateDoc(d('usuarios', uid), datos);
            await api.actualizarCuentasPublicas();
        },
        async cambiarPassword(uid, nueva) {
            const c = await fs.getDoc(d('credenciales', uid));
            if (!c.exists()) throw Object.assign(new Error('sin credencial'), { code: 'app/sin-credencial' });
            const { usuario, password } = c.data();
            await conAuthSecundaria(async sAuth => {
                const cred = await authMod.signInWithEmailAndPassword(sAuth, correoDe(usuario), password);
                await authMod.updatePassword(cred.user, nueva);
            });
            await fs.updateDoc(d('credenciales', uid), { password: nueva });
        },
        async cambiarMiPassword(actual, nueva) {
            const user = auth.currentUser;
            await authMod.reauthenticateWithCredential(user, authMod.EmailAuthProvider.credential(user.email, actual));
            await authMod.updatePassword(user, nueva);
        },
        async eliminarUsuario(uid) {
            const c = await fs.getDoc(d('credenciales', uid));
            if (c.exists()) {
                const { usuario, password } = c.data();
                await conAuthSecundaria(async sAuth => {
                    const cred = await authMod.signInWithEmailAndPassword(sAuth, correoDe(usuario), password);
                    await authMod.deleteUser(cred.user);
                }).catch(e => console.warn('No se pudo borrar la cuenta de acceso; se desactiva el perfil.', e));
            }
            const b = fs.writeBatch(db);
            b.delete(d('usuarios', uid));
            b.delete(d('credenciales', uid));
            await b.commit();
            await api.actualizarCuentasPublicas();
        },
        // Elimina el documento viejo que guardaba contraseñas a la vista.
        borrarDatosAntiguos: () => fs.deleteDoc(d('configuracion', 'usuarios')).catch(() => {})
    };
    return api;
}

// ---------------------------------------------------------------- Backend de demostración (sin internet)
function crearBackendDemo() {
    const KEY = 'demoMisiones2';
    const leer = () => JSON.parse(localStorage.getItem(KEY) || 'null');
    let st = leer();
    if (!st) {
        st = {
            config: JSON.parse(JSON.stringify(CONFIG_INICIAL)),
            usuarios: {
                u0: { usuario: 'administrador', nombre: 'Administrador', rol: 'administrador', grupoId: '', activo: true, password: 'admin2026' },
                u1: { usuario: 'pastor_denis', nombre: 'Pastor Denis', rol: 'lider', grupoId: 'sauce', activo: true, password: 'denis2027' },
                u2: { usuario: 'pastor_cesar', nombre: 'Pastor Cesar', rol: 'lider', grupoId: 'pital', activo: true, password: 'cesar2027' },
                u3: { usuario: 'damaris_mayora', nombre: 'Damaris Mayora', rol: 'lider', grupoId: 'tekera', activo: true, password: 'damaris2027' }
            },
            reportes: {}, fotos: {}, oracion: {}
        };
        const nombresN = ['Rosa Hernández', 'José Martínez', 'Carmen López', 'Luis Ramírez', 'Ana Portillo', 'Pedro Guzmán', 'Marta Flores', 'Juan Alvarado'];
        const tiposP = ['nuevo', 'acepto', 'nuevo', 'reconcilio', 'bautismo', 'nuevo'];
        const predicadores = ['Pastor Denis Mayora', 'Pastor Cesar Cuchillas', 'Hno. Ezequiel Ayala', 'Hna. Damaris de Nolasco'];
        const citas = [['La fe que mueve montañas', 'Mateo 17:20'], ['El buen pastor', 'Juan 10:11'], ['Venid a mí', 'Mateo 11:28'], ['La gran comisión', 'Mateo 28:19-20']];
        const tipos = ['Culto Regular', 'Evangelismo', 'Visitación', 'Estudio Bíblico'];
        st.config.filiales.forEach((f, i) => { f.metaVisitas = 2; f.metaAsistentes = [30, 25, 28][i] || 25; });
        Object.values(st.config.grupos).forEach(g => { g.metaVisitas = 2; });
        let n = 0;
        ['sauce', 'pital', 'tekera'].forEach((gid, gi) => {
            const g = st.config.grupos[gid];
            for (let m = 0; m < 6; m++) {
                const f = st.config.filiales[(gi + m) % 3];
                const ahora = new Date(); const fd = new Date(ahora.getFullYear(), ahora.getMonth() - 6 + m, 2 + gi * 6); const fecha = fd.toISOString().slice(0, 10);
                const equipo = [{ nombre: g.lider, rol: 'lider', estado: 'asistio' }, ...g.auxiliares.map((a, i) => ({ nombre: a.nombre, rol: 'auxiliar', estado: (i + m) % 5 === 0 ? 'falta' : (i + m) % 7 === 0 ? 'permiso' : 'asistio' }))];
                const hombres = 5 + ((gi * 3 + m * 2) % 6), mujeres = 7 + ((gi * 5 + m) % 6), jovenes = 2 + ((gi + m * 3) % 5), ninos = 6 + ((gi + m * 2) % 8);
                const adultos = hombres + mujeres + jovenes;
                const edades = ['adulto', 'joven', 'adulto', 'mayor', 'nino'], sectores = ['Caserío Los Pinos', 'Barrio El Centro', 'Cantón La Loma', 'Colonia San José'];
                const personas = Array.from({ length: (gi + m) % 4 }, (_, k) => ({ nombre: nombresN[(gi * 3 + m + k) % 8], telefono: k % 2 ? '' : '7' + String(1000000 + (gi * 97 + m * 31 + k * 7) * 1373 % 8999999).slice(0, 7), tipo: tiposP[(gi + m + k) % 6], edad: edades[(gi + m + k) % 5], sexo: (gi + k) % 2 ? 'M' : 'H', sector: sectores[(m + k) % 4], invitadoPor: k % 2 ? '' : g.auxiliares[(m + k) % g.auxiliares.length].nombre }));
                const fi = st.config.filiales.indexOf(f);
                const extra = { hombres, mujeres, jovenes, miembros: Math.round((adultos + ninos) * (0.55 + ((gi + m) % 3) * 0.1)), horaInicio: '15:00', horaFin: m % 2 ? '17:30' : '17:00', lugar: ['Casa de la familia Hernández', 'Ermita de la comunidad', 'Patio de la hermana Rosa'][(gi + m) % 3],
                    ubicacion: { lat: Math.round((13.74 + fi * 0.06 + ((m * 7 + gi) % 5) * 0.004) * 1e5) / 1e5, lng: Math.round((-89.24 + fi * 0.08 + ((m * 3 + gi) % 5) * 0.005) * 1e5) / 1e5 },
                    gastos: { transporte: 15 + ((gi + m) % 4) * 5, alimentacion: (m % 3) * 6, materiales: m % 2 ? 4.5 : 0, pagadoPor: (gi + m) % 5 === 0 ? 'iglesia' : 'misioneros' }, material: { tratados: 20 + ((gi + m) % 3) * 10, biblias: (m % 3 === 0) ? 2 : 0, folletos: 10 },
                    eventos: { bautismos: m === 4 && gi === 1 ? 3 : 0, presentaciones: m === 2 ? 1 : 0, santaCena: m === 5, otro: '' },
                    ayuda: m >= 3 && fi === 0 ? [{ beneficiario: 'Hna. Marta López', tipo: 'viveres', detalle: '1 canasta: arroz, frijol, aceite y azúcar', valor: 25 }, { beneficiario: 'Familia Ramírez', tipo: 'dinero', detalle: 'Ofrenda que recogieron los hermanos para medicina', valor: 40 }] : m >= 3 && fi === 2 ? [{ beneficiario: 'Hno. José Pérez', tipo: 'ropa', detalle: 'Ropa y zapatos para los niños', valor: 0 }] : [],
                    necesidades: m >= 3 ? [[{ descripcion: 'Sillas plásticas para los asistentes', prioridad: 'media' }], [{ descripcion: 'Equipo de sonido (bocina y micrófono)', prioridad: 'alta' }], [{ descripcion: 'Láminas para reparar el techo de la ermita', prioridad: 'alta' }]][fi] : [],
                    calificacion: 3 + ((gi + m) % 3), dificultades: m % 3 === 1 ? ['Lluvia o mal clima'] : m % 4 === 2 ? ['Transporte'] : [],
                    testimonio: m % 2 === 0 ? 'Una hermana testificó que su hijo fue sanado después de la oración de la visita anterior.' : '' };
                const oracion = m % 2 ? [{ nombre: 'Hno. Julio ' + f.mision, necesidad: 'Recuperación de una operación' }] : [];
                const pf = new Date(fd); pf.setDate(pf.getDate() + 30);
                const [tema, cita] = citas[(gi + m) % 4];
                const rid = 'r' + (n + 1);
                oracion.forEach((o, k) => { st.oracion[rid + 'o' + k] = { ...o, grupoId: gid, filialId: f.id, mision: f.mision, reporteId: rid, estado: m < 2 ? 'respondida' : m < 4 ? 'visitado' : 'activa', creada: fd.toISOString(), creadaPorNombre: g.lider }; });
                st.reportes['r' + (++n)] = { personas, oracion, ofrenda: Math.round((18 + (gi * 5 + m * 7) % 25) * 100 + (m * 25)) / 100, predicador: predicadores[(gi + m) % 4], tema, cita, proximaFecha: pf.toISOString().slice(0, 10), numFotos: 0, creadoEn: fd.getTime(), revision: m < 4 ? { estado: 'revisado', comentario: m === 3 ? 'Excelente trabajo, sigan adelante.' : '', fecha: fd.toISOString(), por: 'Administrador' } : undefined, fecha, tipo: tipos[(m + gi) % 4], adultos, ninos, total: adultos + ninos, observaciones: 'Se compartió la Palabra y hubo buena participación de las familias.', actividadRealizada: 'Culto y oración por las familias de la comunidad.', actividadProgramada: 'Visita casa por casa el próximo mes.', visitasRealizadas: 'Familia López (oración), hermana Rosa (seguimiento).', hermanosEnfermos: m % 2 ? 'Hermano Julio, recuperándose de una operación.' : '', ...extra, equipo, grupo: g.nombre, grupoId: gid, mision: f.mision, filialId: f.id, pastorFilial: f.pastor, lider: g.lider, creadoPor: 'u' + (gi + 1), creadoPorNombre: g.lider, fechaCreacion: fd.toISOString() };
            }
        });
    }
    const guardar = () => { localStorage.setItem(KEY, JSON.stringify(st)); oyentes.forEach(o => o()); };
    const oyentes = new Set();
    let perfil = null;
    const sesion = sessionStorage.getItem('demoUid');
    const perfilDe = uid => st.usuarios[uid] ? { uid, ...st.usuarios[uid] } : null;
    const espera = v => new Promise(r => setTimeout(() => r(v), 120));
    const err = code => Object.assign(new Error(code), { code });
    const api = {
        demo: true,
        onAuth(cb) { perfil = sesion ? perfilDe(sesion) : null; setTimeout(() => cb(perfil), 30); return () => {}; },
        async login(usuario, password) {
            const e = Object.entries(st.usuarios).find(([, u]) => u.usuario === usuario);
            if (!e || e[1].password !== password) throw err('auth/invalid-credential');
            sessionStorage.setItem('demoUid', e[0]);
            perfil = perfilDe(e[0]);
            return espera(perfil);
        },
        async logout() { sessionStorage.removeItem('demoUid'); perfil = null; },
        sistemaIniciado: () => espera(true),
        cuentasPublicas: () => espera(Object.values(st.usuarios).filter(u => u.activo).map(u => ({ usuario: u.usuario, nombre: u.nombre }))),
        configurarSistema: async () => { throw err('app/demo'); },
        obtenerConfig: () => espera(normalizarConfig(st.config)),
        async guardarConfig(c) { st.config = normalizarConfig(c); guardar(); },
        escucharReportes({ grupoId, desde } = {}, cb) {
            const emitir = () => cb(Object.entries(st.reportes).filter(([, r]) => (!grupoId || r.grupoId === grupoId) && (!desde || r.fecha >= desde)).map(([id, r]) => ({ id, ...JSON.parse(JSON.stringify(r)), pendiente: false })));
            oyentes.add(emitir); setTimeout(emitir, 50);
            return () => oyentes.delete(emitir);
        },
        crearReporte(data, { fotos = [], oracion = [] } = {}) {
            const id = 'r' + Date.now();
            st.reportes[id] = { ...data, numFotos: fotos.length, creadoPor: perfil.uid, creadoEn: Date.now() };
            if (fotos.length) st.fotos[id] = fotos;
            oracion.forEach((o, k) => { st.oracion[id + 'o' + k] = itemOracion(o, data, id, perfil); });
            guardar();
            return { id, enviado: Promise.resolve() };
        },
        async editarReporte(id, data, { fotos, oracionNueva = [] } = {}) {
            Object.assign(st.reportes[id], data, { editadoEn: new Date().toISOString() });
            if (fotos) { st.reportes[id].numFotos = fotos.length; if (fotos.length) st.fotos[id] = fotos; else delete st.fotos[id]; }
            oracionNueva.forEach((o, k) => { st.oracion[id + 'e' + Date.now() + k] = itemOracion(o, data, id, perfil); });
            guardar();
        },
        obtenerFotos: id => espera(st.fotos[id] || []),
        async eliminarReporte(id) { delete st.reportes[id]; delete st.fotos[id]; guardar(); },
        async actualizarReporte(id, data) { Object.assign(st.reportes[id], data); guardar(); },
        async guardarSeguimiento(id, clave, valor) { (st.reportes[id].seguimiento ||= {})[clave] = valor; guardar(); },
        async guardarNecesidad(id, clave, valor) { (st.reportes[id].necesidadesEstado ||= {})[clave] = valor; guardar(); },
        async respaldo() { return { config: st.config, reportes: Object.entries(st.reportes).map(([id, r]) => ({ id, ...r })), oracion: Object.entries(st.oracion).map(([id, o]) => ({ id, ...o })) }; },
        async revisarReporte(id, comentario) { st.reportes[id].revision = { estado: 'revisado', comentario: comentario || '', fecha: new Date().toISOString(), por: perfil.nombre }; guardar(); },
        escucharOracion({ grupoId } = {}, cb) {
            const emitir = () => cb(Object.entries(st.oracion).filter(([, o]) => !grupoId || o.grupoId === grupoId).map(([id, o]) => ({ id, ...o })));
            oyentes.add(emitir); setTimeout(emitir, 50);
            return () => oyentes.delete(emitir);
        },
        async actualizarOracion(id, data) { Object.assign(st.oracion[id], data, { actualizada: new Date().toISOString(), actualizadaPor: perfil.nombre }); guardar(); },
        async eliminarOracion(id) { delete st.oracion[id]; guardar(); },
        async borrarTodosLosReportes() { st.reportes = {}; st.fotos = {}; guardar(); },
        listarUsuarios: () => espera(Object.entries(st.usuarios).map(([uid, u]) => ({ uid, ...u, password: undefined }))),
        async crearUsuario(u) {
            if (Object.values(st.usuarios).some(x => x.usuario === u.usuario)) throw err('auth/email-already-in-use');
            st.usuarios['u' + Date.now()] = { ...u, activo: true }; guardar();
        },
        async editarUsuario(uid, datos) { Object.assign(st.usuarios[uid], datos); guardar(); },
        async cambiarPassword(uid, nueva) { st.usuarios[uid].password = nueva; guardar(); },
        async cambiarMiPassword(actual, nueva) {
            if (st.usuarios[perfil.uid].password !== actual) throw err('auth/invalid-credential');
            st.usuarios[perfil.uid].password = nueva; guardar();
        },
        async eliminarUsuario(uid) { delete st.usuarios[uid]; guardar(); },
        borrarDatosAntiguos: async () => {}
    };
    return api;
}

// ---------------------------------------------------------------- Selección de backend
const params = new URLSearchParams(location.search);
if (params.has('demo')) sessionStorage.setItem('modoDemo', params.get('demo') === '0' ? '' : '1');
export const MODO_DEMO = sessionStorage.getItem('modoDemo') === '1';
let _api;
export async function obtenerApi() {
    if (!_api) _api = MODO_DEMO ? crearBackendDemo() : await crearBackendFirebase();
    return _api;
}

// Espera la sesión. Si no hay sesión o el rol no coincide, vuelve al inicio.
export async function exigirSesion(roles) {
    const api = await obtenerApi();
    const perfil = await new Promise(res => { const off = api.onAuth(p => { res(p); if (typeof off === 'function') off(); }); });
    if (!perfil || (roles && !roles.includes(perfil.rol))) {
        location.replace('index.html');
        throw new Error('sin sesión');
    }
    return { api, perfil };
}

export function mensajeError(e) {
    const c = e && e.code || '';
    const m = {
        'auth/invalid-credential': 'Usuario o contraseña incorrectos.',
        'auth/wrong-password': 'Usuario o contraseña incorrectos.',
        'auth/user-not-found': 'Usuario o contraseña incorrectos.',
        'auth/invalid-email': 'El nombre de usuario solo puede tener letras, números y guion bajo.',
        'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a intentar.',
        'auth/network-request-failed': 'No hay conexión a internet. Revisa tu señal e inténtalo de nuevo.',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
        'auth/email-already-in-use': 'Ese nombre de usuario ya existe. Elige otro.',
        'auth/operation-not-allowed': 'Falta activar el inicio de sesión con correo y contraseña en Firebase (ver LEEME.md).',
        'auth/configuration-not-found': 'Falta activar el inicio de sesión con correo y contraseña en Firebase (ver LEEME.md).',
        'permission-denied': 'No tienes permiso para esta acción. Si eres administrador, revisa que las reglas estén publicadas.',
        'app/sin-perfil': 'Esta cuenta no está registrada en el sistema. Pide ayuda al administrador.',
        'app/sin-credencial': 'Esta cuenta se creó fuera del panel. Elimínala y créala de nuevo para poder cambiar su contraseña.',
        'app/demo': 'No disponible en modo demostración.'
    };
    return m[c] || 'Algo salió mal' + (c ? ` (${c})` : '') + '. Inténtalo de nuevo.';
}

// ---------------------------------------------------------------- Utilidades de interfaz
export const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fmtFecha(iso, largo = false) {
    if (!iso) return '—';
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return largo ? `${d} de ${MESES_LARGOS[m - 1]} de ${y}` : `${d} ${MESES[m - 1]} ${y}`;
}
export const nombreMes = (ym, largo) => { const [y, m] = ym.split('-').map(Number); return (largo ? MESES_LARGOS : MESES)[m - 1] + ' ' + y; };
export const hoyISO = () => { const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); return t.toISOString().slice(0, 10); };

export function toast(texto, tipo = 'ok') {
    let zona = $('#toasts');
    if (!zona) { zona = document.createElement('div'); zona.id = 'toasts'; zona.setAttribute('role', 'status'); document.body.appendChild(zona); }
    const t = document.createElement('div');
    t.className = 'toast toast-' + tipo;
    t.textContent = texto;
    zona.appendChild(t);
    setTimeout(() => t.classList.add('sale'), 3800);
    setTimeout(() => t.remove(), 4300);
}

// Ventana modal. `cuerpo` es HTML ya escapado. Devuelve el <dialog>.
export function abrirModal({ titulo, cuerpo, acciones = [], ancho = '' }) {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal ' + ancho;
    dlg.innerHTML = `<div class="modal-cab"><h2>${esc(titulo)}</h2><button class="btn-icono" data-cerrar aria-label="Cerrar">✕</button></div>
        <div class="modal-cuerpo">${cuerpo}</div>
        ${acciones.length ? '<div class="modal-pie"></div>' : ''}`;
    const pie = $('.modal-pie', dlg);
    acciones.forEach(a => {
        const b = document.createElement('button');
        b.type = a.submit ? 'submit' : 'button';
        b.className = 'btn ' + (a.clase || 'btn-sec');
        b.textContent = a.texto;
        if (a.form) b.setAttribute('form', a.form);
        if (a.onClick) b.addEventListener('click', () => a.onClick(dlg));
        pie.appendChild(b);
    });
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cerrar]')) dlg.close(); });
    dlg.addEventListener('close', () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal();
    return dlg;
}

export function confirmar(titulo, texto, { boton = 'Confirmar', peligro = false, cancelar = 'Cancelar' } = {}) {
    return new Promise(res => {
        let ok = false;
        const dlg = abrirModal({
            titulo, cuerpo: `<p style="white-space:pre-line">${esc(texto)}</p>`,
            acciones: [
                { texto: cancelar, onClick: d => d.close() },
                { texto: boton, clase: peligro ? 'btn-peligro' : 'btn-pri', onClick: d => { ok = true; d.close(); } }
            ]
        });
        dlg.addEventListener('close', () => res(ok));
    });
}

// ---------------------------------------------------------------- Tema claro u oscuro
const leerTema = () => { try { return localStorage.getItem('tema') || 'oscuro'; } catch { return 'oscuro'; } };
const oscuroDelSistema = matchMedia('(prefers-color-scheme: dark)');
export function aplicarTema() {
    const t = leerTema();
    document.documentElement.dataset.tema = t === 'auto' ? (oscuroDelSistema.matches ? 'oscuro' : 'claro') : t;
    document.querySelectorAll('.btn-tema').forEach(b => { const o = document.documentElement.dataset.tema === 'oscuro'; b.setAttribute('aria-label', o ? 'Usar tema claro' : 'Usar tema oscuro'); b.title = b.getAttribute('aria-label'); b.innerHTML = o ? icono('sol') : icono('luna'); });
}
oscuroDelSistema.addEventListener?.('change', aplicarTema);
function botonTema() {
    const barra = document.querySelector('.barra-sup');
    if (!barra || barra.querySelector('.btn-tema')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-tema';
    b.addEventListener('click', () => { const nuevo = document.documentElement.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'; try { localStorage.setItem('tema', nuevo); } catch {} aplicarTema(); });
    const ultimo = barra.querySelector('.btn:last-of-type');
    barra.insertBefore(b, ultimo ? (barra.querySelector('#volverAdmin') || ultimo) : null);
    aplicarTema();
}

export function marcarConexion() {
    botonTema();
    const pintar = () => document.body.classList.toggle('sin-conexion', !navigator.onLine);
    addEventListener('online', () => { pintar(); toast('Conexión recuperada. Enviando reportes pendientes…'); });
    addEventListener('offline', () => { pintar(); toast('Sin conexión. Puedes seguir trabajando; se enviará al volver la señal.', 'aviso'); });
    pintar();
    if (MODO_DEMO) document.body.classList.add('es-demo');
}

export function registrarSW() {
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

export const ESTADOS = {
    asistio: { texto: 'Asistió', corto: 'Asistió', clase: 'si' },
    falta: { texto: 'Faltó', corto: 'Faltó', clase: 'no' },
    permiso: { texto: 'Con permiso', corto: 'Permiso', clase: 'perm' }
};

// Reduce una foto del celular (varios MB) a un JPG liviano para guardarla junto al reporte.
export function reducirImagen(archivo, max = 1100, calidad = 0.62) {
    return new Promise((res, rej) => {
        const url = URL.createObjectURL(archivo);
        const img = new Image();
        img.onload = () => {
            const k = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            let dato = c.toDataURL('image/jpeg', calidad);
            if (dato.length > 260000) dato = c.toDataURL('image/jpeg', 0.45);
            res(dato);
        };
        img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo leer la imagen')); };
        img.src = url;
    });
}

export const puedeEditar = (r, perfil) => perfil.rol === 'administrador'
    || (r.creadoPor === perfil.uid && !r.revision && r.creadoEnMs && Date.now() - r.creadoEnMs < 24 * 3600 * 1000);

export const fmtDinero = n => { const v = Math.round((Number(n) || 0) * 100) / 100; return (v < 0 ? '-$' : '$') + Math.abs(v).toFixed(2); };

// ---------------------------------------------------------------- Seguimiento de personas nuevas
export const ESTADOS_SEGUIMIENTO = {
    pendiente: 'Sin contactar',
    contactado: 'Contactado',
    visitado: 'Visitado',
    congregandose: 'Se congrega'
};
export const claveSeguimiento = (p, i) => `${i}-${String(p.nombre || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '').slice(0, 30)}`;

// ---------------------------------------------------------------- Íconos (trazos propios, 24×24)
const TRAZOS = {
    reportar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    reportes: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    oracion: '<path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10z"/>',
    equipo: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>',
    resumen: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    seguimiento: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2.4-5-6-5 0 3 2.4 5 6 5z"/>',
    asistencia: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>',
    grupos: '<circle cx="12" cy="7.5" r="3"/><path d="M6 20a6 6 0 0 1 12 0"/><circle cx="4.5" cy="11" r="2"/><circle cx="19.5" cy="11" r="2"/>',
    filiales: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    usuarios: '<circle cx="8.5" cy="14.5" r="4"/><path d="M11.5 11.5L20 3M17 6l2.5 2.5M15 8l1.8 1.8"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    luna: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M8 13.5h2M14 13.5h2M8 17h2"/>',
    imprimir: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    mas: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    filtro: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
    whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.3 2.2 4.2 4.5 4.5l1-1.3 2 .9c-.3 1.3-1.4 2-2.6 1.8A7 7 0 0 1 8.3 10c-.2-1.2.5-2.3 1.8-2.6l.9 2z"/>'
};
export const icono = (nombre, clase = 'ico') => `<svg class="${clase}" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[nombre] || ''}</svg>`;
export function pintarIconos(raiz = document) {
    raiz.querySelectorAll('[data-ico]').forEach(el => { el.outerHTML = icono(el.dataset.ico); });
}

try { aplicarTema(); } catch {}
