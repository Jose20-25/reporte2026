// Sistema de autenticación para Reporte Misioneros
// Usuarios y contraseñas del sistema

const usuarios = {
    administrador: {
        password: 'admin2026',
        rol: 'administrador',
        nombre: 'Administrador',
        pagina: 'dashboard-admin.html',
        grupoAsignado: null
    },
    pastor_denis: {
        password: 'denis2027',
        rol: 'lider',
        nombre: 'Pastor Denis',
        pagina: 'reportes-misiones.html',
        grupo: 'Iglesia Central - Grupo N°1',
        grupoAsignado: 'N°1'
    },
    pastor_cesar: {
        password: 'cesar2027',
        rol: 'lider',
        nombre: 'Pastor Cesar',
        pagina: 'reportes-misiones.html',
        grupo: 'Iglesia Central - Grupo N°2',
        grupoAsignado: 'N°2'
    },
    damaris_mayora: {
        password: 'damaris2027',
        rol: 'lider',
        nombre: 'Damaris Mayora',
        pagina: 'reportes-misiones.html',
        grupo: 'Iglesia Central - Grupo N°3',
        grupoAsignado: 'N°3'
    }
};

// Usuarios adicionales creados desde el panel administrativo.
// Se guardan en Firestore (configuracion/usuarios) con copia local en localStorage.
const CLAVE_USUARIOS_EXTRA = 'usuariosExtra';

function obtenerUsuariosExtra() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_USUARIOS_EXTRA) || '{}');
    } catch (e) {
        return {};
    }
}

function aplicarUsuariosExtra(extra) {
    Object.keys(extra).forEach(clave => {
        if (!usuarios[clave] || usuarios[clave].extra) {
            usuarios[clave] = Object.assign({ pagina: 'reportes-misiones.html', extra: true }, extra[clave], { extra: true });
        }
    });
}

function poblarSelectorUsuarios() {
    const select = document.getElementById('usuario');
    if (!select) return;
    const actual = select.value;
    select.innerHTML = '<option value="">Selecciona tu cuenta</option>';
    Object.keys(usuarios).forEach(clave => {
        const opt = document.createElement('option');
        opt.value = clave;
        opt.textContent = usuarios[clave].nombre;
        select.appendChild(opt);
    });
    select.value = actual;
}

aplicarUsuariosExtra(obtenerUsuariosExtra());
poblarSelectorUsuarios();

// Refrescar desde Firebase para ver usuarios creados en otros dispositivos
if (document.getElementById('loginForm')) {
    import('./firebase-config.js')
        .then(m => m.obtenerUsuariosFirebase())
        .then(extra => {
            if (!extra) return;
            localStorage.setItem(CLAVE_USUARIOS_EXTRA, JSON.stringify(extra));
            aplicarUsuariosExtra(extra);
            poblarSelectorUsuarios();
        })
        .catch(err => console.warn('No se pudieron cargar usuarios de Firebase:', err));
}

// Manejar el envío del formulario
const loginForm = document.getElementById('loginForm');
if (loginForm) loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const usuarioSeleccionado = document.getElementById('usuario').value;
    const passwordIngresado = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    // Limpiar mensaje de error previo
    errorMessage.textContent = '';
    
    // Validar que se haya seleccionado un usuario
    if (!usuarioSeleccionado) {
        errorMessage.textContent = 'Por favor seleccione un usuario';
        return;
    }
    
    // Validar contraseña
    const usuario = usuarios[usuarioSeleccionado];
    
    if (usuario && passwordIngresado === usuario.password) {
        // Login exitoso
        // Guardar información de sesión
        sessionStorage.setItem('usuarioActivo', usuarioSeleccionado);
        sessionStorage.setItem('nombreUsuario', usuario.nombre);
        sessionStorage.setItem('rolUsuario', usuario.rol);
        sessionStorage.setItem('grupoUsuario', usuario.grupo || '');
        sessionStorage.setItem('grupoAsignado', usuario.grupoAsignado || '');
        
        // Redirigir a la página correspondiente
        window.location.href = usuario.pagina;
    } else {
        // Contraseña incorrecta
        errorMessage.textContent = 'Contraseña incorrecta. Intente nuevamente.';
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
});

// Función para verificar si hay una sesión activa
function verificarSesion() {
    const usuarioActivo = sessionStorage.getItem('usuarioActivo');
    return usuarioActivo !== null;
}

// Función para cerrar sesión
function cerrarSesion() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// Función para obtener información del usuario actual
function obtenerUsuarioActual() {
    return {
        usuario: sessionStorage.getItem('usuarioActivo'),
        nombre: sessionStorage.getItem('nombreUsuario'),
        rol: sessionStorage.getItem('rolUsuario'),
        grupo: sessionStorage.getItem('grupoUsuario'),
        grupoAsignado: sessionStorage.getItem('grupoAsignado')
    };
}
