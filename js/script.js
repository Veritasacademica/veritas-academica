// Veritas Académica V2.0.0

const WHATSAPP_BASE = 'https://wa.me/50237653725';
const WHATSAPP_MESSAGE = 'Hola, quisiera solicitar información sobre sus servicios de asesoría académica.';
const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function whatsappUrl(message = WHATSAPP_MESSAGE) {
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
}

// Todos los enlaces de WhatsApp llevan un mensaje inicial y se abren en otra pestaña.
function configurarEnlacesWhatsApp() {
    document.querySelectorAll('a[href*="wa.me/50237653725"]').forEach(link => {
        const current = link.getAttribute('href') || '';
        if (!current.includes('?text=')) link.setAttribute('href', whatsappUrl());
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
    });
}

// Menú del móvil
function configurarMenu() {
    const menuBtn = document.getElementById('menuBtn');
    const nav = document.getElementById('nav');
    if (!menuBtn || !nav) return;
    const icono = menuBtn.querySelector('use');

    const cerrar = () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Abrir menú');
        if (icono) icono.setAttribute('href', 'img/iconos.svg#menu');
    };

    menuBtn.addEventListener('click', () => {
        const abierto = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(abierto));
        menuBtn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        if (icono) icono.setAttribute('href', abierto ? 'img/iconos.svg#cerrar' : 'img/iconos.svg#menu');
    });

    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', cerrar));
    document.addEventListener('click', e => {
        if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) cerrar();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
}

// Cabecera más compacta al bajar, botón «volver arriba» y fondos con efecto de profundidad
function configurarDesplazamiento() {
    const cabecera = document.querySelector('.header');
    const topButton = document.getElementById('topButton');
    const fondos = movimientoReducido ? [] : [...document.querySelectorAll('[data-parallax]')];
    let pendiente = false;

    const actualizar = () => {
        pendiente = false;
        const y = window.scrollY;
        if (cabecera) cabecera.classList.toggle('compacta', y > 40);
        if (topButton) topButton.classList.toggle('show', y > 600);
        if (window.innerWidth > 980) {
            const alto = window.innerHeight;
            fondos.forEach(f => {
                const caja = f.parentElement.getBoundingClientRect();
                if (caja.bottom < 0 || caja.top > alto) return;
                const avance = (caja.top + caja.height / 2 - alto / 2) / alto;
                f.style.transform = `translate3d(0, ${(avance * -60).toFixed(1)}px, 0)`;
            });
        }
    };

    window.addEventListener('scroll', () => {
        if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); }
    }, { passive: true });
    actualizar();

    if (topButton) {
        topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: movimientoReducido ? 'auto' : 'smooth' }));
    }
}

// Los bloques aparecen suavemente al llegar a ellos.
// Todo lo que ya está a la vista o por encima se muestra, aunque se baje muy rápido.
function configurarApariciones() {
    let pendientes = [...document.querySelectorAll('.reveal, .timeline')];
    if (movimientoReducido) {
        pendientes.forEach(el => el.classList.add('visible'));
        return;
    }
    let programado = false;
    const revisar = () => {
        programado = false;
        const limite = window.innerHeight * 0.92;
        pendientes = pendientes.filter(el => {
            if (el.getBoundingClientRect().top < limite) { el.classList.add('visible'); return false; }
            return true;
        });
        if (!pendientes.length) {
            window.removeEventListener('scroll', alDesplazar);
            window.removeEventListener('resize', alDesplazar);
        }
    };
    const alDesplazar = () => { if (!programado) { programado = true; requestAnimationFrame(revisar); } };
    window.addEventListener('scroll', alDesplazar, { passive: true });
    window.addEventListener('resize', alDesplazar);
    revisar();
    window.addEventListener('load', revisar);
}

configurarEnlacesWhatsApp();
configurarMenu();
configurarDesplazamiento();
configurarApariciones();
configurarPortadaNoche();
configurarProcesoCine();

// Portada nocturna: polvo dorado que sube y un brillo que sigue al ratón (solo en computadora).
function configurarPortadaNoche() {
    const portada = document.querySelector('.hero-noche');
    if (!portada || movimientoReducido) return;

    const polvo = portada.querySelector('.hero-polvo');
    if (polvo) {
        const cantidad = window.innerWidth < 620 ? 12 : 22;
        for (let i = 0; i < cantidad; i++) {
            const p = document.createElement('i');
            const t = (1.5 + Math.random() * 2.5).toFixed(1);
            p.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--t:${t}px;--d:${(12 + Math.random() * 14).toFixed(1)}s;--r:-${(Math.random() * 20).toFixed(1)}s;--o:${(.35 + Math.random() * .5).toFixed(2)};--deriva:${(Math.random() * 60 - 30).toFixed(0)}px`;
            polvo.appendChild(p);
        }
    }

    const foco = portada.querySelector('.hero-foco');
    if (foco && window.matchMedia('(hover: hover)').matches) {
        let pendiente = false, ultimo;
        portada.addEventListener('pointermove', e => {
            ultimo = e;
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(() => {
                pendiente = false;
                const caja = portada.getBoundingClientRect();
                foco.style.setProperty('--mx', `${ultimo.clientX - caja.left}px`);
                foco.style.setProperty('--my', `${ultimo.clientY - caja.top}px`);
            });
        });
    }
}

// Proceso «de película»: la sección se queda fija y los pasos cambian al bajar.
// Sin JavaScript o con «reducir movimiento» se ve como una lista normal.
function configurarProcesoCine() {
    const seccion = document.querySelector('.proceso-cine');
    if (!seccion || movimientoReducido) return;
    document.documentElement.classList.add('cine');

    const cabecera = document.querySelector('.header');
    const fijo = seccion.querySelector('.cine-fijo');
    const pasos = [...seccion.querySelectorAll('.cine-paso')];
    const fotos = [...seccion.querySelectorAll('.cine-fotos img')];
    const puntos = [...seccion.querySelectorAll('.cine-puntos li')];
    const total = pasos.length;
    let actual = -1, pendiente = false, altoCabecera = 0;

    const marcar = i => {
        if (i === actual) return;
        actual = i;
        pasos.forEach((p, n) => { p.classList.toggle('activo', n === i); p.classList.toggle('antes', n < i); });
        fotos.forEach((f, n) => f.classList.toggle('activa', n === i));
        puntos.forEach((p, n) => { p.classList.toggle('activo', n === i); p.classList.toggle('hecho', n < i); });
    };

    const actualizar = () => {
        pendiente = false;
        const alto = cabecera ? cabecera.offsetHeight : 0;
        if (alto !== altoCabecera) {
            altoCabecera = alto;
            document.documentElement.style.setProperty('--cab', `${alto}px`);
        }
        const caja = seccion.getBoundingClientRect();
        const recorrido = caja.height - fijo.offsetHeight;
        const avance = Math.min(1, Math.max(0, (alto - caja.top) / recorrido));
        seccion.style.setProperty('--avance', avance.toFixed(4));
        marcar(Math.min(total - 1, Math.floor(avance * total)));
    };
    const programar = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };

    // Las fotos se cargan un poco antes de llegar, para que el cambio sea limpio.
    const precargar = new IntersectionObserver(entradas => {
        if (entradas.some(e => e.isIntersecting)) {
            fotos.forEach(f => { f.loading = 'eager'; });
            precargar.disconnect();
        }
    }, { rootMargin: '600px 0px' });
    precargar.observe(seccion);

    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);
    actualizar();
}

// ---------- Formulario de contacto ----------
function obtenerValor(id) {
    return document.getElementById(id)?.value.trim() || '';
}

function enviarWhatsApp() {
    const nombre = obtenerValor('nombre');
    const telefono = obtenerValor('telefono');
    const correo = obtenerValor('correo');
    const universidad = obtenerValor('universidad');
    const carrera = obtenerValor('carrera');
    const nivel = obtenerValor('nivel');
    const tipoProyecto = obtenerValor('tipoProyecto');
    const estadoTrabajo = obtenerValor('estadoTrabajo');
    const fechaEntrega = obtenerValor('fechaEntrega');
    const mensajeUsuario = obtenerValor('mensaje');
    const procedencia = obtenerValor('procedencia');
    const aviso = document.getElementById('formMensaje');

    const faltan = [['nombre', nombre], ['telefono', telefono], ['mensaje', mensajeUsuario]].filter(([, v]) => !v);
    ['nombre', 'telefono', 'mensaje'].forEach(id => document.getElementById(id)?.classList.remove('error'));

    if (faltan.length) {
        faltan.forEach(([id]) => document.getElementById(id)?.classList.add('error'));
        if (aviso) {
            aviso.textContent = 'Por favor completa tu nombre, WhatsApp y mensaje antes de enviar.';
            aviso.classList.add('visible');
        }
        document.getElementById(faltan[0][0])?.focus();
        return;
    }
    if (aviso) aviso.classList.remove('visible');

    const texto = `Vengo de la página web.\nHola Veritas Académica, deseo solicitar una asesoría.\n\nNombre: ${nombre}\nWhatsApp del cliente: ${telefono}\nCorreo: ${correo || 'No indicado'}\nUniversidad / institución: ${universidad || 'No indicada'}\nCarrera / área: ${carrera || 'No indicada'}\nNivel académico: ${nivel || 'No indicado'}\nTipo de proyecto: ${tipoProyecto || 'No indicado'}\nEstado actual del trabajo: ${estadoTrabajo || 'No indicado'}\nFecha aproximada de entrega: ${fechaEntrega || 'No indicada'}\nNos conoció por: ${procedencia || 'No indicado'}\n\nMensaje:\n${mensajeUsuario}`;

    window.open(whatsappUrl(texto), '_blank', 'noopener,noreferrer');
}

document.querySelectorAll('.formulario input, .formulario textarea').forEach(campo => {
    campo.addEventListener('input', () => campo.classList.remove('error'));
});
