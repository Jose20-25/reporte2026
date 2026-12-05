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
    if (!c || typeof c !== 'object') return base;
    const grupos = c.grupos && Object.keys(c.grupos).length ? c.grupos : base.grupos;
    Object.values(grupos).forEach(g => {
        g.auxiliares = (Array.isArray(g.auxiliares) ? g.auxiliares : []).map(a => typeof a === 'string' ? { nombre: a } : { nombre: a.nombre || '' }).filter(a => a.nombre);
    });
    const filiales = (Array.isArray(c.filiales) && c.filiales.length ? c.filiales : base.filiales)
        .map(f => ({ pastor: '', descripcion: '', activa: true, ...f }));
    return { version: 2, ajustes: { ...base.ajustes, ...(c.ajustes || {}) }, grupos, filiales };
}

export const gruposOrdenados = config => Object.entries(config.grupos)
    .map(([id, g]) => ({ id, ...g }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));

// Completa los reportes antiguos (sin grupoId/filialId) y unifica tipos de datos.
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
    out.adultos = parseInt(r.adultos) || 0;
    out.ninos = parseInt(r.ninos) || 0;
    out.total = parseInt(r.total) || out.adultos + out.ninos;
    if (!Array.isArray(out.equipo)) {
        out.equipo = Object.entries(r.asistencia || {}).map(([nombre, estado]) => ({
            nombre: nombre.replace(/ \(Líder\)$/, ''), rol: / \(Líder\)$/.test(nombre) ? 'lider' : 'auxiliar', estado
        })).sort((a, b) => (a.rol === 'lider' ? -1 : 0) - (b.rol === 'lider' ? -1 : 0));
    }
    return out;
}

export const ordenarReportes = lista => lista.sort((a, b) =>
    (b.fecha || '').localeCompare(a.fecha || '') || (b.fechaCreacion || '').localeCompare(a.fechaCreacion || ''));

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
        escucharReportes({ grupoId } = {}, cb, onError) {
            const col = fs.collection(db, 'reportes');
            const q = grupoId ? fs.query(col, fs.where('grupoId', '==', grupoId)) : col;
            return fs.onSnapshot(q, { includeMetadataChanges: true }, snap => {
                cb(snap.docs.map(x => ({ id: x.id, ...x.data(), pendiente: x.metadata.hasPendingWrites })));
            }, onError);
        },
        crearReporte(data) {
            const ref = fs.doc(fs.collection(db, 'reportes'));
            const enviado = fs.setDoc(ref, { ...data, creadoPor: perfilActual.uid });
            return { id: ref.id, enviado };
        },
        eliminarReporte: id => fs.deleteDoc(d('reportes', id)),
        actualizarReporte: (id, data) => fs.updateDoc(d('reportes', id), data),
        async borrarTodosLosReportes() {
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
    const KEY = 'demoMisiones';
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
            reportes: {}
        };
        const tipos = ['Culto Regular', 'Evangelismo', 'Visitación', 'Estudio Bíblico'];
        let n = 0;
        ['sauce', 'pital', 'tekera'].forEach((gid, gi) => {
            const g = st.config.grupos[gid];
            for (let m = 0; m < 6; m++) {
                const f = st.config.filiales[(gi + m) % 3];
                const ahora = new Date(); const fd = new Date(ahora.getFullYear(), ahora.getMonth() - 6 + m, 2 + gi * 6); const fecha = fd.toISOString().slice(0, 10);
                const equipo = [{ nombre: g.lider, rol: 'lider', estado: 'asistio' }, ...g.auxiliares.map((a, i) => ({ nombre: a.nombre, rol: 'auxiliar', estado: (i + m) % 5 === 0 ? 'falta' : (i + m) % 7 === 0 ? 'permiso' : 'asistio' }))];
                const adultos = 14 + ((gi * 7 + m * 3) % 12), ninos = 6 + ((gi + m * 2) % 8);
                st.reportes['r' + (++n)] = { fecha, tipo: tipos[(m + gi) % 4], adultos, ninos, total: adultos + ninos, observaciones: 'Se compartió la Palabra y hubo buena participación de las familias.', actividadRealizada: 'Culto y oración por las familias de la comunidad.', actividadProgramada: 'Visita casa por casa el próximo mes.', visitasRealizadas: 'Familia López (oración), hermana Rosa (seguimiento).', hermanosEnfermos: m % 2 ? 'Hermano Julio, recuperándose de una operación.' : '', equipo, grupo: g.nombre, grupoId: gid, mision: f.mision, filialId: f.id, pastorFilial: f.pastor, lider: g.lider, creadoPor: 'u' + (gi + 1), creadoPorNombre: g.lider, fechaCreacion: fd.toISOString() };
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
        escucharReportes({ grupoId } = {}, cb) {
            const emitir = () => cb(Object.entries(st.reportes).filter(([, r]) => !grupoId || r.grupoId === grupoId).map(([id, r]) => ({ id, ...r, pendiente: false })));
            oyentes.add(emitir); setTimeout(emitir, 50);
            return () => oyentes.delete(emitir);
        },
        crearReporte(data) {
            const id = 'r' + Date.now();
            st.reportes[id] = { ...data, creadoPor: perfil.uid };
            guardar();
            return { id, enviado: Promise.resolve() };
        },
        async eliminarReporte(id) { delete st.reportes[id]; guardar(); },
        async actualizarReporte(id, data) { Object.assign(st.reportes[id], data); guardar(); },
        async borrarTodosLosReportes() { st.reportes = {}; guardar(); },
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

export function confirmar(titulo, texto, { boton = 'Confirmar', peligro = false } = {}) {
    return new Promise(res => {
        let ok = false;
        const dlg = abrirModal({
            titulo, cuerpo: `<p>${esc(texto)}</p>`,
            acciones: [
                { texto: 'Cancelar', onClick: d => d.close() },
                { texto: boton, clase: peligro ? 'btn-peligro' : 'btn-pri', onClick: d => { ok = true; d.close(); } }
            ]
        });
        dlg.addEventListener('close', () => res(ok));
    });
}

export function marcarConexion() {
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
