/* =========================================================================
   VITALIS Club — funciones.js
   Lógica del sitio (JavaScript puro + componentes de Materialize CSS 1.0.0).

   Índice
   1.  Datos del sitio (listado del instructor, usuario de prueba, claves)
   2.  Utilidades
   3.  Inicialización de componentes de Materialize
   4.  Encabezado y barra promocional con cuenta regresiva
   5.  Animaciones (aparición al hacer scroll y contadores)
   6.  Sesión de usuario: inicio de sesión y cierre de sesión
   7.  Panel: generación de la tabla con el listado
   8.  Formulario de registro
   9.  Formulario de contacto
   10. Membresías (mensual / anual) y tienda
   11. Arranque
   ========================================================================= */
'use strict';

/* 1. DATOS DEL SITIO ====================================================== */

/**
 * Listado que se muestra en una tabla después de iniciar sesión.
 * El instructor asignó el tema "página de un gimnasio", así que el listado
 * son los miembros del club. Para mostrar otro listado basta con cambiar
 * "titulo", "columnas" y "filas": la tabla se genera sola con estos datos.
 */
const LISTADO = {
  titulo: 'Listado de miembros',
  descripcion: 'Miembros inscritos en Vitalis Club con su plan, el coach asignado y el estado de la membresía.',
  columnas: ['#', 'Miembro', 'Documento', 'Plan', 'Coach', 'Ingreso', 'Estado'],
  filas: [
    [1, 'Ana María Restrepo', 'CC 1.020.456.781', 'Privé', 'Laura Méndez', '12/02/2024', 'Activo'],
    [2, 'Juan Esteban Gómez', 'CC 1.015.332.904', 'Signature', 'Santiago Pérez', '03/05/2024', 'Activo'],
    [3, 'Luisa Fernanda Castro', 'CC 1.032.118.476', 'Esencial', 'Camila Ortiz', '21/07/2024', 'Congelado'],
    [4, 'Carlos Andrés Molina', 'CC 80.245.613', 'Signature', 'Andrés Rojas', '09/09/2024', 'Activo'],
    [5, 'Sara Valentina Ruiz', 'TI 1.011.457.882', 'Esencial', 'Camila Ortiz', '15/01/2025', 'Activo'],
    [6, 'Miguel Ángel Torres', 'CC 1.019.874.120', 'Privé', 'Daniel Herrera', '02/03/2025', 'Activo'],
    [7, 'Paula Andrea Vargas', 'CC 52.876.390', 'Signature', 'Valentina Gómez', '18/04/2025', 'Pendiente'],
    [8, 'Sebastián Cárdenas', 'CE 734.551', 'Signature', 'Andrés Rojas', '27/06/2025', 'Activo'],
    [9, 'Daniela Ospina Mejía', 'CC 1.000.623.775', 'Privé', 'Laura Méndez', '05/08/2025', 'Activo'],
    [10, 'Andrés Felipe Lozano', 'CC 1.026.540.338', 'Esencial', 'Santiago Pérez', '30/10/2025', 'Congelado'],
    [11, 'Mariana Quintero', 'CC 1.144.087.219', 'Signature', 'Valentina Gómez', '14/01/2026', 'Activo'],
    [12, 'Tomás Arango Vélez', 'CC 1.037.665.402', 'Esencial', 'Daniel Herrera', '22/03/2026', 'Pendiente']
  ]
};

/** Usuario de prueba para la demostración del inicio de sesión. */
const USUARIO_DEMO = {
  usuario: 'admin',
  clave: 'Vitalis2026*',
  nombre: 'Administrador Vitalis',
  tipoDocumento: 'CC',
  documento: '1000000000',
  correo: 'admin@vitalisclub.co'
};

/** Claves usadas en localStorage / sessionStorage. */
const CLAVES = {
  usuarios: 'vitalis_usuarios',
  sesion: 'vitalis_sesion',
  carrito: 'vitalis_carrito',
  mensajes: 'vitalis_mensajes',
  promo: 'vitalis_promo_cerrada'
};

/** Traducción del selector de fechas (Datepicker) al español. */
const I18N_FECHAS = {
  cancel: 'Cancelar',
  clear: 'Limpiar',
  done: 'Aceptar',
  months: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  monthsShort: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  weekdays: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  weekdaysShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  weekdaysAbbrev: ['D', 'L', 'M', 'M', 'J', 'V', 'S']
};

/* 2. UTILIDADES =========================================================== */
const $ = (selector, contexto = document) => contexto.querySelector(selector);
const $$ = (selector, contexto = document) => Array.from(contexto.querySelectorAll(selector));
// Materialize necesita un NodeList (resultado de querySelectorAll), no un arreglo:
const todos = (selector, contexto = document) => contexto.querySelectorAll(selector);
const formatoNumero = new Intl.NumberFormat('es-CO');
const formatoPesos = (valor) => '$' + formatoNumero.format(Math.round(valor));
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

function leerJSON(clave, porDefecto, almacen = localStorage) {
  try {
    const valor = almacen.getItem(clave);
    return valor ? JSON.parse(valor) : porDefecto;
  } catch (error) {
    return porDefecto;
  }
}

function guardarJSON(clave, valor, almacen = localStorage) {
  try {
    almacen.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (error) {
    return false;
  }
}

function borrarClave(clave) {
  try { localStorage.removeItem(clave); } catch (e) { /* sin acceso */ }
  try { sessionStorage.removeItem(clave); } catch (e) { /* sin acceso */ }
}

/** Quita tildes y pasa a minúsculas para comparar textos. */
function normalizar(texto) {
  return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function mostrarToast(html, tipo = '') {
  if (window.M) M.toast({ html, classes: 'toast-vitalis ' + tipo, displayLength: 4200 });
}

/**
 * Convierte la contraseña en un resumen SHA-256 para no guardarla en texto plano.
 * (En un sistema real esto se hace en el servidor; aquí es una demostración.)
 */
async function cifrarTexto(texto) {
  if (window.crypto && window.crypto.subtle && window.TextEncoder) {
    const datos = new TextEncoder().encode(texto);
    const resumen = await window.crypto.subtle.digest('SHA-256', datos);
    return Array.from(new Uint8Array(resumen)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Respaldo para navegadores sin crypto.subtle (solo ofusca el texto).
  return 'b64:' + btoa(unescape(encodeURIComponent(texto)));
}

function formatoFecha(iso) {
  const fecha = new Date(iso);
  return isNaN(fecha) ? '—' : fecha.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* 3. COMPONENTES DE MATERIALIZE =========================================== */
function iniciarComponentes() {
  if (!window.M) {
    console.warn('Materialize no se cargó. Revisa la conexión a internet o el enlace del CDN.');
    return;
  }

  // Menú lateral para celulares (Sidenav)
  M.Sidenav.init(todos('.sidenav'), { edge: 'left', draggable: true });

  // Menú desplegable "Sitios de interés" (Dropdown)
  M.Dropdown.init(todos('.dropdown-trigger'), {
    coverTrigger: false,
    constrainWidth: false,
    alignment: 'right',
    hover: false
  });

  // Ventanas modales (inicio de sesión)
  M.Modal.init(todos('.modal'), {
    opacity: 0.75,
    startingTop: '4%',
    endingTop: '5%',
    onOpenEnd: () => {
      const campo = $('#login-usuario');
      if (campo && !campo.value) campo.focus();
    }
  });

  // Slider de la portada
  M.Slider.init(todos('.slider'), { indicators: true, duration: 650, interval: 7000 });

  // Imágenes con efecto parallax
  M.Parallax.init(todos('.parallax'));

  // Carrusel de testimonios (ancho completo) con avance automático
  $$('.carousel.carousel-slider').forEach((elemento) => {
    const carrusel = M.Carousel.init(elemento, { fullWidth: true, indicators: true, duration: 300 });
    let temporizador = setInterval(() => carrusel.next(), 6500);
    elemento.addEventListener('mouseenter', () => clearInterval(temporizador));
    elemento.addEventListener('mouseleave', () => { temporizador = setInterval(() => carrusel.next(), 6500); });
  });

  // Carrusel 3D de coaches
  M.Carousel.init(todos('.carousel:not(.carousel-slider)'), { dist: -60, padding: 30, numVisible: 5, indicators: true, shift: 10 });

  // Galería: ampliar imágenes (Materialbox)
  M.Materialbox.init(todos('.materialboxed'));

  // Pestañas del horario, acordeones, selects y contador de caracteres
  M.Tabs.init(todos('.tabs'));
  M.Collapsible.init(todos('.collapsible'), { accordion: true });
  M.FormSelect.init(todos('select'));
  M.CharacterCounter.init(todos('[data-length]'));

  // Selector de fecha en español
  M.Datepicker.init(todos('.datepicker'), {
    format: 'dd/mm/yyyy',
    i18n: I18N_FECHAS,
    firstDay: 1,
    autoClose: true,
    maxDate: new Date(),
    yearRange: [1940, new Date().getFullYear()],
    defaultDate: new Date(2000, 0, 1),
    container: document.body
  });

  // Tooltips, botón flotante y menú de secciones con scrollspy
  M.Tooltip.init(todos('.tooltipped'), { enterDelay: 120 });
  M.FloatingActionButton.init(todos('.fixed-action-btn'), { direction: 'top', hoverEnabled: true });
  M.ScrollSpy.init(todos('.scrollspy'), { scrollOffset: 190 });
}

/* 4. ENCABEZADO Y BARRA PROMOCIONAL ======================================= */
function actualizarAltoHeader() {
  const header = $('.site-header');
  if (header) document.documentElement.style.setProperty('--alto-header', header.offsetHeight + 'px');
}

function iniciarEncabezado() {
  const header = $('.site-header');
  if (!header) return;
  const revisar = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
  revisar();
  window.addEventListener('scroll', revisar, { passive: true });
  window.addEventListener('resize', actualizarAltoHeader);
  actualizarAltoHeader();
}

/** Cuenta regresiva hasta el último día del mes actual (membresía fundadora). */
function iniciarPromo() {
  const barra = $('#promo-bar');
  if (!barra) return;

  if (leerJSON(CLAVES.promo, false, sessionStorage)) {
    barra.classList.add('oculta');
    actualizarAltoHeader();
    return;
  }

  const salida = $('#promo-countdown');
  const ahora = new Date();
  const fin = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59);
  const dos = (n) => String(n).padStart(2, '0');

  const pintar = () => {
    const resta = Math.max(0, fin - new Date());
    const d = Math.floor(resta / 86400000);
    const h = Math.floor((resta % 86400000) / 3600000);
    const m = Math.floor((resta % 3600000) / 60000);
    const s = Math.floor((resta % 60000) / 1000);
    if (salida) salida.textContent = `${dos(d)}d ${dos(h)}h ${dos(m)}m ${dos(s)}s`;
  };
  pintar();
  setInterval(pintar, 1000);

  const cerrar = $('#promo-close');
  if (cerrar) {
    cerrar.addEventListener('click', () => {
      barra.classList.add('oculta');
      guardarJSON(CLAVES.promo, true, sessionStorage);
      actualizarAltoHeader();
    });
  }
}

/* 5. ANIMACIONES ========================================================== */
function iniciarAnimaciones() {
  const elementos = $$('.reveal');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('visible'));
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  // Retraso escalonado para elementos que están en la misma fila
  elementos.forEach((el) => {
    const hermanos = el.closest('.row') ? $$('.reveal', el.closest('.row')) : [];
    const indice = hermanos.indexOf(el);
    if (indice > 0) el.style.transitionDelay = Math.min(indice, 5) * 90 + 'ms';
    observador.observe(el);
  });
}

function iniciarContadores() {
  const contadores = $$('[data-contador]');
  if (!contadores.length) return;

  const animar = (el) => {
    const meta = Number(el.dataset.contador);
    const prefijo = el.dataset.prefijo || '';
    const duracion = 1600;
    const inicio = performance.now();
    const paso = (ahora) => {
      const avance = Math.min((ahora - inicio) / duracion, 1);
      const suavizado = 1 - Math.pow(1 - avance, 3);
      el.textContent = prefijo + formatoNumero.format(Math.round(meta * suavizado));
      if (avance < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  if (!('IntersectionObserver' in window)) { contadores.forEach(animar); return; }
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) { animar(entrada.target); observador.unobserve(entrada.target); }
    });
  }, { threshold: 0.6 });
  contadores.forEach((el) => observador.observe(el));
}

/* 6. SESIÓN DE USUARIO ==================================================== */
const obtenerUsuarios = () => leerJSON(CLAVES.usuarios, []);
const guardarUsuarios = (lista) => guardarJSON(CLAVES.usuarios, lista);

/** Crea el usuario de prueba la primera vez que se abre el sitio. */
async function asegurarUsuarioDemo() {
  const usuarios = obtenerUsuarios();
  if (usuarios.some((u) => u.usuario === USUARIO_DEMO.usuario)) return;
  usuarios.unshift({
    usuario: USUARIO_DEMO.usuario,
    nombre: USUARIO_DEMO.nombre,
    tipoDocumento: USUARIO_DEMO.tipoDocumento,
    documento: USUARIO_DEMO.documento,
    correo: USUARIO_DEMO.correo,
    clave: await cifrarTexto(USUARIO_DEMO.clave),
    fechaRegistro: new Date().toISOString(),
    demo: true
  });
  guardarUsuarios(usuarios);
}

function obtenerSesion() {
  return leerJSON(CLAVES.sesion, null, sessionStorage) || leerJSON(CLAVES.sesion, null, localStorage);
}

function guardarSesion(datos, recordar) {
  borrarClave(CLAVES.sesion);
  guardarJSON(CLAVES.sesion, datos, recordar ? localStorage : sessionStorage);
}

function cerrarSesion() {
  borrarClave(CLAVES.sesion);
  aplicarEstadoSesion();
  mostrarToast('Cerraste sesión. ¡Te esperamos pronto!');
  if (location.hash === '#panel') history.replaceState(null, '', location.pathname);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Muestra u oculta los elementos según haya o no una sesión iniciada. */
function aplicarEstadoSesion() {
  const sesion = obtenerSesion();
  document.body.classList.toggle('auth-in', Boolean(sesion));
  $$('.js-usuario').forEach((el) => { el.textContent = sesion ? sesion.usuario : ''; });
  $$('.js-nombre').forEach((el) => { el.textContent = sesion ? sesion.nombre.split(' ')[0] : ''; });
  if (sesion) renderizarPanel();
}

function mostrarAlertaLogin(mensaje) {
  const alerta = $('#login-alert');
  if (!alerta) return;
  alerta.textContent = mensaje;
  alerta.classList.remove('visible');
  void alerta.offsetWidth; // reinicia la animación
  alerta.classList.add('visible');
}

function iniciarLogin() {
  const formulario = $('#form-login');
  if (!formulario) return;

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const campoUsuario = $('#login-usuario');
    const campoClave = $('#login-password');
    const usuario = campoUsuario.value.trim().toLowerCase();
    const clave = campoClave.value;
    const recordar = $('#login-recordar').checked;
    $('#login-alert').classList.remove('visible');

    marcarCampo(campoUsuario, usuario.length > 0, 'Escribe tu usuario o correo');
    marcarCampo(campoClave, clave.length > 0, 'Escribe tu contraseña');
    if (!usuario || !clave) { mostrarAlertaLogin('Completa el usuario y la contraseña.'); return; }

    const progreso = $('#login-progress');
    const boton = formulario.querySelector('button[type="submit"]');
    progreso.classList.remove('hide');
    boton.disabled = true;
    await esperar(700); // simula la consulta al servidor

    const cuenta = obtenerUsuarios().find((u) => u.usuario === usuario || u.correo.toLowerCase() === usuario);
    const claveCifrada = await cifrarTexto(clave);
    progreso.classList.add('hide');
    boton.disabled = false;

    if (!cuenta || cuenta.clave !== claveCifrada) {
      campoClave.value = '';
      marcarCampo(campoClave, false, 'Revisa tu contraseña');
      mostrarAlertaLogin('Usuario o contraseña incorrectos. Inténtalo de nuevo.');
      return;
    }

    guardarSesion({ usuario: cuenta.usuario, nombre: cuenta.nombre, inicio: new Date().toISOString() }, recordar);
    formulario.reset();
    $$('input', formulario).forEach((campo) => campo.classList.remove('valid', 'invalid'));
    M.updateTextFields();
    M.Modal.getInstance($('#modal-login')).close();
    mostrarToast(`¡Bienvenido, ${cuenta.nombre.split(' ')[0]}! Ya puedes ver el listado.`, 'toast-ok');
    aplicarEstadoSesion();

    if ($('#panel')) {
      history.replaceState(null, '', '#panel');
      setTimeout(() => $('#panel').scrollIntoView({ behavior: 'smooth' }), 350);
    } else {
      location.href = 'index.html#panel';
    }
  });

  // Cerrar sesión desde cualquier botón con la clase .js-logout
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.js-logout');
    if (!boton) return;
    evento.preventDefault();
    cerrarSesion();
  });

  // Abrir el modal automáticamente con index.html#login o al pedir el panel sin sesión
  const parametros = new URLSearchParams(location.search);
  const usuarioSugerido = parametros.get('usuario');
  if (usuarioSugerido) {
    $('#login-usuario').value = usuarioSugerido;
    M.updateTextFields();
  }
  if (location.hash === '#login' || (location.hash === '#panel' && !obtenerSesion())) {
    setTimeout(() => M.Modal.getInstance($('#modal-login')).open(), 400);
  }
  if (location.hash === '#panel' && obtenerSesion() && $('#panel')) {
    setTimeout(() => $('#panel').scrollIntoView({ behavior: 'smooth' }), 500);
  }
}

/* 7. PANEL: TABLA GENERADA CON JAVASCRIPT ================================== */
/**
 * Construye una tabla de Materialize a partir de un arreglo de columnas y filas.
 * La columna "Estado" se muestra como una etiqueta de color.
 */
function crearTabla(columnas, filas) {
  const tabla = document.createElement('table');
  tabla.className = 'striped highlight tabla-vitalis';

  const encabezado = tabla.createTHead().insertRow();
  columnas.forEach((columna) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = columna;
    encabezado.appendChild(th);
  });

  const cuerpo = tabla.createTBody();
  filas.forEach((fila) => {
    const tr = cuerpo.insertRow();
    fila.forEach((valor, i) => {
      const td = tr.insertCell();
      if (columnas[i] === 'Estado') {
        const etiqueta = document.createElement('span');
        etiqueta.className = 'estado estado-' + normalizar(valor);
        etiqueta.textContent = valor;
        td.appendChild(etiqueta);
      } else {
        td.textContent = valor;
      }
    });
  });
  return tabla;
}

function renderizarPanel() {
  const panel = $('#panel');
  if (!panel) return;

  $('#titulo-listado').textContent = LISTADO.titulo;
  $('#panel-descripcion').textContent = LISTADO.descripcion;
  $('#tabla-listado').replaceChildren(crearTabla(LISTADO.columnas, LISTADO.filas));

  const usuarios = obtenerUsuarios();
  const filasUsuarios = usuarios.map((u, i) => [
    i + 1,
    u.usuario,
    u.nombre,
    `${u.tipoDocumento} ${u.documento}`,
    u.correo,
    formatoFecha(u.fechaRegistro)
  ]);
  $('#tabla-usuarios').replaceChildren(crearTabla(['#', 'Usuario', 'Nombre', 'Documento', 'Correo', 'Registro'], filasUsuarios));

  const indiceEstado = LISTADO.columnas.indexOf('Estado');
  $('#stat-total').textContent = LISTADO.filas.length;
  $('#stat-activos').textContent = indiceEstado >= 0 ? LISTADO.filas.filter((f) => f[indiceEstado] === 'Activo').length : '—';
  $('#stat-usuarios').textContent = usuarios.length;
  filtrarTabla();
}

/** Filtra las filas de la tabla del listado según el texto del buscador. */
function filtrarTabla() {
  const buscador = $('#buscar-listado');
  if (!buscador) return;
  const texto = normalizar(buscador.value);
  let visibles = 0;
  $$('#tabla-listado tbody tr').forEach((fila) => {
    const coincide = normalizar(fila.textContent).includes(texto);
    fila.style.display = coincide ? '' : 'none';
    if (coincide) visibles += 1;
  });
  $('#tabla-vacia').classList.toggle('hide', visibles > 0);
}

function iniciarPanel() {
  const buscador = $('#buscar-listado');
  if (buscador) buscador.addEventListener('input', filtrarTabla);
}

/* 8. FORMULARIO DE REGISTRO =============================================== */
const PATRONES = {
  nombre: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{3,}( [A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{2,})+$/,
  correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  usuario: /^[a-z0-9._]{4,20}$/,
  documentoNumerico: /^[0-9]{6,11}$/,
  pasaporte: /^[A-Za-z0-9]{6,12}$/
};

/**
 * Marca un campo como válido o inválido con los estilos de Materialize
 * y escribe el mensaje de error en su .helper-text (atributo data-error).
 */
function marcarCampo(campo, valido, mensaje = '') {
  if (!campo) return valido;
  const contenedor = campo.closest('.input-field');
  const ayuda = contenedor ? contenedor.querySelector('.helper-text') : null;
  campo.classList.toggle('invalid', !valido);
  campo.classList.toggle('valid', valido);
  if (ayuda) ayuda.setAttribute('data-error', mensaje);
  return valido;
}

/** Los select de Materialize se reemplazan por un input; el error se muestra aparte. */
function marcarSelect(select, valido, mensaje = '') {
  if (!select) return valido;
  const contenedor = select.closest('.input-field');
  let error = contenedor.querySelector('.select-error');
  if (!error) {
    error = document.createElement('span');
    error.className = 'select-error';
    contenedor.appendChild(error);
  }
  error.textContent = valido ? '' : mensaje;
  const visible = contenedor.querySelector('input.select-dropdown');
  if (visible) visible.classList.toggle('invalid', !valido);
  return valido;
}

function marcarCheck(check, valido, mensaje = '') {
  const error = document.getElementById('error-' + check.id);
  if (error) error.textContent = valido ? '' : mensaje;
  return valido;
}

/** Calcula los requisitos y el nivel de seguridad de una contraseña. */
function evaluarClave(clave) {
  const reglas = {
    largo: clave.length >= 8,
    mayuscula: /[A-ZÁÉÍÓÚÑ]/.test(clave),
    minuscula: /[a-záéíóúñ]/.test(clave),
    numero: /[0-9]/.test(clave),
    simbolo: /[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñ]/.test(clave)
  };
  const puntaje = Object.values(reglas).filter(Boolean).length; // de 0 a 5
  return { reglas, puntaje, valida: puntaje === 5 };
}

function pintarFuerzaClave(clave) {
  const barra = $('#fuerza-barra');
  const texto = $('#fuerza-texto');
  if (!barra) return;
  const { reglas, puntaje } = evaluarClave(clave);
  const niveles = [
    { ancho: 0, color: 'transparent', etiqueta: 'escribe una contraseña' },
    { ancho: 20, color: '#C2483E', etiqueta: 'muy débil' },
    { ancho: 40, color: '#C2483E', etiqueta: 'débil' },
    { ancho: 60, color: '#C98A3D', etiqueta: 'regular' },
    { ancho: 80, color: '#C5A46D', etiqueta: 'buena' },
    { ancho: 100, color: '#3E8E66', etiqueta: 'segura' }
  ];
  const nivel = clave ? niveles[Math.max(1, puntaje)] : niveles[0];
  barra.style.width = nivel.ancho + '%';
  barra.style.backgroundColor = nivel.color;
  texto.textContent = 'Seguridad: ' + nivel.etiqueta;
  Object.entries(reglas).forEach(([regla, cumple]) => {
    const item = $(`[data-regla="${regla}"]`);
    if (!item) return;
    item.classList.toggle('ok', cumple);
    item.querySelector('i').textContent = cumple ? 'check_circle' : 'radio_button_unchecked';
  });
}

function validarRegistro(mostrar = true) {
  const f = {
    nombre: $('#registro-nombre'),
    tipo: $('#registro-tipo'),
    documento: $('#registro-documento'),
    correo: $('#registro-correo'),
    usuario: $('#registro-usuario'),
    clave: $('#registro-password'),
    confirmar: $('#registro-confirmar'),
    nacimiento: $('#registro-nacimiento'),
    terminos: $('#registro-terminos')
  };
  const usuarios = obtenerUsuarios();
  const valores = {
    nombre: f.nombre.value.trim().replace(/\s+/g, ' '),
    tipo: f.tipo.value,
    documento: f.documento.value.trim().replace(/[.\s]/g, ''),
    correo: f.correo.value.trim().toLowerCase(),
    usuario: f.usuario.value.trim().toLowerCase(),
    clave: f.clave.value,
    confirmar: f.confirmar.value,
    nacimiento: f.nacimiento.value
  };

  const resultados = [];
  const marcar = (campo, ok, msg) => { resultados.push({ campo, ok }); return mostrar ? marcarCampo(campo, ok, msg) : ok; };

  marcar(f.nombre, PATRONES.nombre.test(valores.nombre), 'Escribe tu nombre y apellido (solo letras)');

  const tipoOk = Boolean(valores.tipo);
  resultados.push({ campo: f.tipo, ok: tipoOk });
  if (mostrar) marcarSelect(f.tipo, tipoOk, 'Selecciona el tipo de documento');

  const patronDoc = valores.tipo === 'PA' ? PATRONES.pasaporte : PATRONES.documentoNumerico;
  const docRepetido = usuarios.some((u) => u.documento === valores.documento && u.tipoDocumento === valores.tipo);
  marcar(f.documento, patronDoc.test(valores.documento) && !docRepetido,
    docRepetido ? 'Ya existe una cuenta con este documento' : (valores.tipo === 'PA' ? 'Entre 6 y 12 letras o números' : 'Solo números, entre 6 y 11 dígitos'));

  const correoRepetido = usuarios.some((u) => u.correo.toLowerCase() === valores.correo);
  marcar(f.correo, PATRONES.correo.test(valores.correo) && !correoRepetido,
    correoRepetido ? 'Este correo ya está registrado' : 'Escribe un correo válido, por ejemplo nombre@correo.com');

  const usuarioRepetido = usuarios.some((u) => u.usuario === valores.usuario);
  marcar(f.usuario, PATRONES.usuario.test(valores.usuario) && !usuarioRepetido,
    usuarioRepetido ? 'Ese usuario ya existe, prueba con otro' : 'De 4 a 20 caracteres: minúsculas, números, punto o guion bajo');

  marcar(f.clave, evaluarClave(valores.clave).valida, 'La contraseña no cumple todos los requisitos');
  marcar(f.confirmar, valores.confirmar.length > 0 && valores.confirmar === valores.clave, 'Las contraseñas no coinciden');

  if (valores.nacimiento) {
    const [d, m, a] = valores.nacimiento.split('/').map(Number);
    const fecha = new Date(a, m - 1, d);
    const edad = (Date.now() - fecha) / (365.25 * 24 * 3600 * 1000);
    marcar(f.nacimiento, edad >= 14, 'Debes tener al menos 14 años');
  } else {
    marcar(f.nacimiento, true, '');
  }

  const terminosOk = f.terminos.checked;
  resultados.push({ campo: f.terminos, ok: terminosOk });
  if (mostrar) marcarCheck(f.terminos, terminosOk, 'Debes aceptar los términos para continuar');

  return { valido: resultados.every((r) => r.ok), resultados, valores };
}

function iniciarRegistro() {
  const formulario = $('#form-registro');
  if (!formulario) return;
  let intentado = false;

  const clave = $('#registro-password');
  clave.addEventListener('input', () => pintarFuerzaClave(clave.value));
  pintarFuerzaClave('');

  // El usuario se escribe siempre en minúsculas
  const usuario = $('#registro-usuario');
  usuario.addEventListener('input', () => { usuario.value = usuario.value.toLowerCase().replace(/\s/g, ''); });

  // Después del primer intento, se revalida mientras la persona escribe
  formulario.addEventListener('input', () => { if (intentado) validarRegistro(true); });
  formulario.addEventListener('change', () => { if (intentado) validarRegistro(true); });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    intentado = true;
    const { valido, resultados, valores } = validarRegistro(true);
    if (!valido) {
      mostrarToast('Revisa los campos marcados en rojo.', 'toast-error');
      const primero = resultados.find((r) => !r.ok);
      if (primero) primero.campo.closest('.input-field, .campo-check').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const usuarios = obtenerUsuarios();
    usuarios.push({
      usuario: valores.usuario,
      nombre: valores.nombre,
      tipoDocumento: valores.tipo,
      documento: valores.documento,
      correo: valores.correo,
      nacimiento: valores.nacimiento || null,
      plan: $('#registro-plan').value || 'Sin definir',
      clave: await cifrarTexto(valores.clave),
      fechaRegistro: new Date().toISOString()
    });
    guardarUsuarios(usuarios);

    mostrarToast(`¡Registro exitoso, ${valores.nombre.split(' ')[0]}! Ahora inicia sesión.`, 'toast-ok');
    formulario.reset();
    intentado = false;
    $$('input, textarea', formulario).forEach((campo) => campo.classList.remove('valid', 'invalid'));
    $$('.select-error, .check-error', formulario).forEach((e) => { e.textContent = ''; });
    M.FormSelect.init(todos('select', formulario));
    M.updateTextFields();
    pintarFuerzaClave('');
    if (document.body.classList.contains('auth-in')) renderizarPanel();

    setTimeout(() => {
      location.href = 'index.html?usuario=' + encodeURIComponent(valores.usuario) + '#login';
    }, 1600);
  });
}

/* 9. FORMULARIO DE CONTACTO =============================================== */
function validarContacto(mostrar = true) {
  const f = {
    nombre: $('#contacto-nombre'),
    correo: $('#contacto-correo'),
    telefono: $('#contacto-telefono'),
    motivo: $('#contacto-motivo'),
    mensaje: $('#contacto-mensaje'),
    acepto: $('#contacto-acepto')
  };
  const telefono = f.telefono.value.replace(/[\s()+-]/g, '');
  const mensaje = f.mensaje.value.trim();
  const checks = [
    [f.nombre, /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{3,60}$/.test(f.nombre.value.trim()), 'Escribe tu nombre (mínimo 3 letras)'],
    [f.correo, PATRONES.correo.test(f.correo.value.trim()), 'Escribe un correo válido'],
    [f.telefono, /^[0-9]{7,13}$/.test(telefono), 'Escribe un teléfono de 7 a 13 dígitos'],
    [f.mensaje, mensaje.length >= 10 && mensaje.length <= 500, 'El mensaje debe tener entre 10 y 500 caracteres']
  ];
  const resultados = checks.map(([campo, ok, msg]) => ({ campo, ok: mostrar ? marcarCampo(campo, ok, msg) : ok }));

  const motivoOk = Boolean(f.motivo.value);
  if (mostrar) marcarSelect(f.motivo, motivoOk, 'Selecciona el motivo de tu mensaje');
  resultados.push({ campo: f.motivo, ok: motivoOk });

  const aceptoOk = f.acepto.checked;
  if (mostrar) marcarCheck(f.acepto, aceptoOk, 'Debes aceptar la política de datos');
  resultados.push({ campo: f.acepto, ok: aceptoOk });

  return { valido: resultados.every((r) => r.ok), resultados };
}

/** Rellena el formulario si se llega desde "Elegir plan" o "Agendar" (parámetros en la URL). */
function precargarContacto() {
  const parametros = new URLSearchParams(location.search);
  const plan = parametros.get('plan');
  const motivo = parametros.get('motivo');
  const select = $('#contacto-motivo');
  const mensaje = $('#contacto-mensaje');
  if (!select) return;

  const nombresPlan = { esencial: 'Esencial', signature: 'Signature', prive: 'Privé' };
  let valor = '';
  let texto = '';
  if (plan && nombresPlan[plan]) {
    valor = 'plan-' + plan;
    texto = `Hola, quiero más información sobre el plan ${nombresPlan[plan]}.`;
  } else if (motivo === 'clase') {
    valor = 'clase-prueba';
    texto = 'Hola, quiero agendar mi sesión de cortesía.';
  } else if (motivo === 'personal') {
    valor = 'entrenamiento-personal';
    texto = 'Hola, me interesa el entrenamiento personal 1:1.';
  }
  if (!valor) return;
  select.value = valor;
  M.FormSelect.init(select);
  if (!mensaje.value) mensaje.value = texto;
  M.updateTextFields();
  M.textareaAutoResize(mensaje);
}

function iniciarContacto() {
  const formulario = $('#form-contacto');
  if (!formulario) return;
  let intentado = false;
  precargarContacto();

  formulario.addEventListener('input', () => { if (intentado) validarContacto(true); });
  formulario.addEventListener('change', () => { if (intentado) validarContacto(true); });

  formulario.addEventListener('reset', () => {
    setTimeout(() => {
      intentado = false;
      $$('input, textarea', formulario).forEach((campo) => campo.classList.remove('valid', 'invalid'));
      $$('.select-error, .check-error', formulario).forEach((e) => { e.textContent = ''; });
      M.FormSelect.init(todos('select', formulario));
      M.updateTextFields();
    }, 0);
  });

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    intentado = true;
    const { valido, resultados } = validarContacto(true);
    if (!valido) {
      mostrarToast('Hay campos por corregir en el formulario.', 'toast-error');
      const primero = resultados.find((r) => !r.ok);
      if (primero) primero.campo.closest('.input-field, .campo-check').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const select = $('#contacto-motivo');
    const datos = {
      nombre: $('#contacto-nombre').value.trim(),
      correo: $('#contacto-correo').value.trim(),
      telefono: $('#contacto-telefono').value.trim(),
      motivo: select.options[select.selectedIndex].text,
      sede: $('#contacto-sede').value || 'Sin preferencia',
      mensaje: $('#contacto-mensaje').value.trim(),
      fecha: new Date().toISOString()
    };
    const mensajes = leerJSON(CLAVES.mensajes, []);
    mensajes.push(datos);
    guardarJSON(CLAVES.mensajes, mensajes);

    const aviso = $('#mensaje-enviado');
    $('#mensaje-enviado-texto').textContent = `Gracias, ${datos.nombre.split(' ')[0]}. Recibimos tu mensaje sobre «${datos.motivo}» y te responderemos a ${datos.correo} en menos de 24 horas.`;
    aviso.classList.add('visible');
    aviso.scrollIntoView({ behavior: 'smooth', block: 'center' });
    mostrarToast('¡Mensaje enviado con éxito!', 'toast-ok');
    formulario.reset();
  });
}

/* 10. MEMBRESÍAS Y TIENDA ================================================= */
function iniciarPlanes() {
  const interruptor = $('#switch-anual');
  if (!interruptor) return;
  const DESCUENTO = 0.15;

  const actualizar = () => {
    const anual = interruptor.checked;
    $$('.plan-card').forEach((tarjeta) => {
      const precio = tarjeta.querySelector('.precio');
      const nota = tarjeta.querySelector('.plan-nota');
      const mensual = Number(precio.dataset.mensual);
      const valorMes = anual ? Math.round(mensual * (1 - DESCUENTO) / 100) * 100 : mensual;
      precio.textContent = formatoNumero.format(valorMes);
      nota.textContent = anual ? `Pago anual de ${formatoPesos(valorMes * 12)} · ahorras ${formatoPesos((mensual - valorMes) * 12)}` : 'Pago mes a mes · sin permanencia';
      precio.classList.remove('cambio');
      void precio.offsetWidth;
      precio.classList.add('cambio');
    });
  };
  interruptor.addEventListener('change', actualizar);
  actualizar();
}

function iniciarTienda() {
  const resumen = $('#carrito-resumen');
  if (!resumen) return;
  let carrito = leerJSON(CLAVES.carrito, []);

  const pintar = () => {
    const total = carrito.reduce((suma, item) => suma + item.precio, 0);
    $('#carrito-cantidad').textContent = carrito.length;
    $('#carrito-total').textContent = formatoPesos(total);
    resumen.classList.remove('bump');
    void resumen.offsetWidth;
    resumen.classList.add('bump');
  };

  $$('.js-agregar').forEach((boton) => {
    boton.addEventListener('click', () => {
      carrito.push({ producto: boton.dataset.producto, precio: Number(boton.dataset.precio) });
      guardarJSON(CLAVES.carrito, carrito);
      pintar();
      mostrarToast(`Agregaste «${boton.dataset.producto}» a tu bolsa.`);
    });
  });

  $('#carrito-vaciar').addEventListener('click', () => {
    carrito = [];
    guardarJSON(CLAVES.carrito, carrito);
    pintar();
    mostrarToast('Vaciaste la bolsa de compras.');
  });
  pintar();
}

/* Mostrar u ocultar contraseñas */
function iniciarVerClave() {
  $$('.toggle-pass').forEach((boton) => {
    boton.addEventListener('click', () => {
      const campo = document.getElementById(boton.dataset.target);
      const visible = campo.type === 'text';
      campo.type = visible ? 'password' : 'text';
      boton.querySelector('i').textContent = visible ? 'visibility' : 'visibility_off';
      boton.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
    });
  });
}

/* 11. ARRANQUE ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  const anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();

  iniciarComponentes();
  iniciarEncabezado();
  iniciarPromo();
  iniciarAnimaciones();
  iniciarContadores();
  iniciarVerClave();
  iniciarPanel();
  iniciarPlanes();
  iniciarTienda();
  iniciarContacto();
  iniciarRegistro();

  await asegurarUsuarioDemo();
  aplicarEstadoSesion();
  iniciarLogin();
});
