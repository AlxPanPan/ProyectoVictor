/* ══════════════════════════════════════════════════════════════════════════════
   SIDEBAR-TUTOR.JS — Menú lateral + Vistas para el rol Tutor/Asesor
══════════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── Datos de citas del asesor ──────────────────────────────────────────────── */
  const CITAS_DATA = [
    { id: 1, alumno: 'Alexa Rawles',     materia: 'Asesoría POO',        fecha: 'Miércoles 27 de mayo 2026', correo: 'alexa@gmail.com',       hora: '10:30 AM' },
    { id: 2, alumno: 'Carlos Méndez',    materia: 'Asesoría Algoritmos', fecha: 'Lunes 18 de mayo de 2026',  correo: 'carlos@iest.edu.mx',    hora: '12:30 PM' },
    { id: 3, alumno: 'Sofía Torres',     materia: 'Cálculo Integral',    fecha: 'Miércoles 27 de mayo 2026', correo: 'sofia@iest.edu.mx',     hora: '02:30 PM' },
    { id: 4, alumno: 'Luis Hernández',   materia: 'Bases de Datos',      fecha: 'Jueves 29 de mayo 2026',    correo: 'luis@iest.edu.mx',      hora: '03:30 PM' },
  ];

  /* ─── Datos de evaluaciones recibidas ───────────────────────────────────────── */
  const EVAL_RECIBIDAS = {
    asesoriasEsteMes: 26,
    ratingPromedio: 4.5,
    criterios: {
      claridad:      75,
      puntualidad:   75,
      dominio:       75,
      disponibilidad:75,
    },
    comentarios: [
      { alumno: 'Estudiante Anónimo', fecha: '22 Jul', badge: 'Excelente', badgeColor: '#E85D04', texto: 'Explica muy bien los temas, tiene mucha paciencia y siempre se asegura de que entendamos antes de continuar.' },
      { alumno: 'Estudiante anónimo', fecha: '22 Jul', badge: 'Bueno',     badgeColor: '#E85D04', texto: 'Buen tutor, domina bien el tema. A veces tarda en responder mensajes fuera de sesión pero en clase es muy claro.' },
      { alumno: 'Estudiante Anónimo', fecha: '22 Jul', badge: 'A mejorar', badgeColor: '#E85D04', texto: 'Podría mejorar el material de apoyo. Las sesiones son útiles pero sería mejor si compartiera más ejercicios para practicar por cuenta propia.' },
    ],
  };

  /* ─── Estado interno ─────────────────────────────────────────────────────────── */
  let citasState     = CITAS_DATA.map(c => ({ ...c }));
  let citaAEliminar  = null;
  let citaAReagendar = null;

  let rMes = new Date().getMonth();
  let rAnio = new Date().getFullYear();
  let rDia  = null;
  let rHora = null;
  let rDiaSemana = null;

  let perfilModoEdicion = false;
  let perfilOriginal    = {};

  const HORAS_R = ['10:30 AM','12:30 PM','01:30 PM','02:30 PM','03:30 PM','04:30 PM'];
  const DISP_R  = { 1:[1,3,5], 2:[2,4], 3:[0,2,4], 4:[1,3], 5:[0,2,5], 6:[1,4] };

  /* ══════════════════════════════════════════════════════════════════════════════
     INIT
  ══════════════════════════════════════════════════════════════════════════════ */
  function init() {
    inyectarSidebar();
    inyectarVistas();
    bindMenuBtn();
  }

  /* ─── Sidebar HTML ───────────────────────────────────────────────────────────── */
  function inyectarSidebar() {
    const cfg = window.SB_CONFIG || {};
    const logoSrc = cfg.logoSrc || '';

    const html = `
      <div id="sidebar-overlay" onclick="SBT.cerrar()"></div>
      <nav id="sidebar">
        <div class="sidebar-header">
          <div class="sb-logo">${logoSrc ? `<img src="${logoSrc}" alt="logo">` : 'A'}</div>
          <div>
            <div class="sb-title">Centro de Asesorías</div>
            <div class="sb-sub">Académicas</div>
          </div>
        </div>
        <div class="sidebar-nav">
          <button class="sb-item activo" id="sb-btn-inicio"  onclick="SBT.navegar('inicio')"><span class="sb-icon">🏠</span> Inicio</button>
          <button class="sb-item"        id="sb-btn-citas"   onclick="SBT.navegar('citas')"><span class="sb-icon">📅</span> Citas</button>
          <button class="sb-item"        id="sb-btn-miseval" onclick="SBT.navegar('miseval')"><span class="sb-icon">⭐</span> Mis evaluaciones</button>
          <button class="sb-item"        id="sb-btn-perfil"  onclick="SBT.navegar('perfil')"><span class="sb-icon">👤</span> Perfil</button>
          <div class="sb-divider"></div>
          <button class="sb-item"        id="sb-btn-salir"   onclick="SBT.navegar('salir')"><span class="sb-icon">🚪</span> Salir</button>
        </div>
      </nav>
    `;
    document.body.insertAdjacentHTML('afterbegin', html);
  }

  /* ─── Vistas HTML ────────────────────────────────────────────────────────────── */
  function inyectarVistas() {
    const html = `
<!-- ════════════ VISTA: CITAS (TUTOR) ════════════ -->
<div id="vista-citas-tutor" class="vista-sidebar">
  <h2 class="vs-titulo">Mis citas</h2>
  <div class="citas-buscador-wrap">
    <span>🔍</span>
    <input class="citas-buscador" id="citas-busqueda-t" type="text"
           placeholder="Buscar por fecha o nombre..." oninput="SBT.filtrarCitas()"/>
  </div>
  <div class="citas-tabla" id="citas-lista-t"></div>
</div>

<!-- ════════════ VISTA: MIS EVALUACIONES (TUTOR) ════════════ -->
<div id="vista-miseval" class="vista-sidebar">
  <h2 class="vs-titulo">Mis evaluaciones</h2>
  <div class="miseval-layout">

    <!-- Columna izquierda: métricas -->
    <div class="miseval-col-izq">
      <div class="miseval-metrica-card">
        <p class="miseval-metrica-label">Asesorías este mes</p>
        <p class="miseval-metrica-val">26</p>
      </div>
      <div class="miseval-metrica-card">
        <p class="miseval-metrica-label">Rating Promedio General</p>
        <div class="miseval-rating-wrap">
          <span class="miseval-rating-num">4.5</span>
          <div class="miseval-estrellas" id="miseval-estrellas"></div>
        </div>
      </div>
    </div>

    <!-- Columna central: desglose por criterio -->
    <div class="miseval-col-centro">
      <p class="miseval-desglose-titulo">Desglose por criterio:</p>
      <div class="miseval-criterios" id="miseval-criterios"></div>
    </div>

    <!-- Columna derecha: comentarios -->
    <div class="miseval-col-der">
      <p class="miseval-comentarios-titulo">Comentarios recibidos</p>
      <div id="miseval-comentarios"></div>
    </div>

  </div>
</div>

<!-- ════════════ VISTA: PERFIL DEL ASESOR ════════════ -->
<div id="vista-perfil-asesor" class="vista-sidebar">
  <div class="perfil-alumno-card">
    <div class="perfil-banner"></div>
    <div class="perfil-alumno-inner">
      <div class="perfil-alumno-avatar-wrap">
        <div class="perfil-alumno-avatar" id="pt-avatar">
          <span id="pt-avatar-inicial">C</span>
        </div>
      </div>
      <p class="perfil-alumno-rol">Asesor</p>
      <button class="perfil-editar-btn" onclick="SBT.toggleEditarPerfil()">Editar Perfil</button>
      <div class="perfil-campos">
        <div class="perfil-campo">
          <label>Nombre completo</label>
          <input type="text" id="pt-nombre" value="Mtro. Cristian Hernández" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Correo</label>
          <input type="email" id="pt-correo" value="cristian@iest.edu.mx" disabled/>
        </div>
        <div class="perfil-campo">
          <label>ID IEST</label>
          <input type="text" id="pt-id" value="78901" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Teléfono</label>
          <input type="tel" id="pt-telefono" value="8441230987" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Language</label>
          <select id="pt-language" disabled>
            <option value="">Seleccionar...</option>
            <option value="es" selected>Español</option>
            <option value="en">English</option>
          </select>
        </div>
        <div class="perfil-campo">
          <label>Time Zone</label>
          <select id="pt-timezone" disabled>
            <option value="">Seleccionar...</option>
            <option value="cst" selected>CST (UTC-6)</option>
            <option value="est">EST (UTC-5)</option>
            <option value="pst">PST (UTC-8)</option>
          </select>
        </div>
      </div>
      <div class="perfil-guardar-wrap">
        <button class="btn-cancelar-edicion" id="pt-btn-cancelar" onclick="SBT.cancelarEdicion()">Cancelar</button>
        <button class="btn-guardar-perfil"   id="pt-btn-guardar"  onclick="SBT.guardarPerfil()">Guardar cambios</button>
      </div>
    </div>
  </div>
</div>

<!-- ════════════ MODAL: CANCELAR CITA ════════════ -->
<div id="modal-cancelar-cita-t">
  <div class="modal-cancelar-box">
    <div class="modal-cancelar-icono">⚠️</div>
    <h3>¿Seguro que quieres cancelar esta cita?</h3>
    <p>Una vez dando click a "Cancelar Cita", la cita se borrará y no podrás recuperarla. Esta acción se le notificará al alumno.</p>
    <div class="modal-cancelar-btns">
      <button class="btn-mc-cancelar"   onclick="SBT.cerrarModalCancelar()">Cancelar</button>
      <button class="btn-mc-confirmar"  onclick="SBT.confirmarEliminarCita()">Cancelar cita</button>
    </div>
  </div>
</div>

<!-- ════════════ MODAL: REAGENDAR CITA ════════════ -->
<div id="modal-reagendar-t">
  <div class="modal-reagendar-box">
    <button class="modal-reagendar-cerrar" onclick="SBT.cerrarModalReagendar()">✕</button>
    <h3>Reagendar cita — <span id="reagendar-alumno-nombre"></span></h3>
    <div class="cal-y-horas">
      <div class="calendario-wrap">
        <div class="cal-nav">
          <button class="cal-nav-btn" onclick="SBT.rMesAnterior()">&#8592;</button>
          <span id="rt-cal-mes-label" style="font-size:15px;font-weight:700;min-width:140px;text-align:center;"></span>
          <button class="cal-nav-btn activo" onclick="SBT.rMesSiguiente()">&#8594;</button>
        </div>
        <div id="rt-cal-grid"></div>
      </div>
      <div class="horas-wrap" id="rt-horas-lista">
        <p class="horas-hint">Selecciona un día para ver los horarios disponibles.</p>
      </div>
    </div>
    <div class="btns-accion" style="margin-top:20px;">
      <button class="btn-cancelar" onclick="SBT.cerrarModalReagendar()">Cancelar</button>
      <button class="btn-agendar"  onclick="SBT.confirmarReagendar()">Confirmar reagenda</button>
    </div>
  </div>
</div>

<!-- ════════════ TOASTS ════════════ -->
<div id="toast-reagendar-t"></div>
<div id="toast-perfil-t"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);

    renderCitas();
    renderMisEval();
  }

  /* ─── Bind botón menú ────────────────────────────────────────────────────────── */
  function bindMenuBtn() {
    const btn = document.querySelector('.menu-btn');
    if (btn) btn.onclick = abrir;
  }

  /* ══════════════════════════════════════════════════════════════════════════════
     NAVEGACIÓN
  ══════════════════════════════════════════════════════════════════════════════ */
  function abrir() {
    document.getElementById('sidebar').classList.add('abierto');
    document.getElementById('sidebar-overlay').classList.add('visible');
  }
  function cerrar() {
    document.getElementById('sidebar').classList.remove('abierto');
    document.getElementById('sidebar-overlay').classList.remove('visible');
  }

  function navegar(id) {
    cerrar();
    document.querySelectorAll('.sb-item').forEach(b => b.classList.remove('activo'));
    const btn = document.getElementById(`sb-btn-${id}`);
    if (btn) btn.classList.add('activo');

    if (id === 'salir') { window.location.href = 'login.html'; return; }

    ocultarTodasLasVistas();

    if      (id === 'inicio')  { mostrarMain(); }
    else if (id === 'citas')   { mostrarVista('vista-citas-tutor'); }
    else if (id === 'miseval') { mostrarVista('vista-miseval'); }
    else if (id === 'perfil')  { mostrarVista('vista-perfil-asesor'); }
  }

  function ocultarTodasLasVistas() {
    document.querySelectorAll('.vista-sidebar').forEach(v => v.classList.remove('activa'));
    const main = document.querySelector('main');
    if (main) main.style.display = 'none';
  }
  function mostrarMain() {
    const main = document.querySelector('main');
    if (main) main.style.display = 'block';
  }
  function mostrarVista(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('activa');
  }

  /* ══════════════════════════════════════════════════════════════════════════════
     VISTA: CITAS
  ══════════════════════════════════════════════════════════════════════════════ */
  function renderCitas(filtro) {
    const lista = document.getElementById('citas-lista-t');
    if (!lista) return;

    let datos = citasState;
    if (filtro) {
      const q = filtro.toLowerCase();
      datos = datos.filter(c =>
        c.alumno.toLowerCase().includes(q) ||
        c.materia.toLowerCase().includes(q) ||
        c.fecha.toLowerCase().includes(q)
      );
    }

    if (datos.length === 0) {
      lista.innerHTML = '<p style="padding:24px;text-align:center;color:#aaa;font-size:14px;">No se encontraron citas.</p>';
      return;
    }

    lista.innerHTML = datos.map(c => `
      <div class="cita-fila" id="cita-row-t-${c.id}">
        <div><div class="cita-nombre">${c.alumno}</div></div>
        <div class="cita-materia">${c.materia}</div>
        <div class="cita-fecha">${c.fecha}<br><small style="color:#aaa">${c.hora}</small></div>
        <div class="cita-correo">${c.correo}</div>
        <div><span class="cita-badge">📅 Agendada</span></div>
        <div class="cita-acciones">
          <button class="btn-cita-accion btn-reagendar" title="Reagendar" onclick="SBT.abrirModalReagendar(${c.id})">✏️</button>
          <button class="btn-cita-accion btn-eliminar"  title="Eliminar"  onclick="SBT.abrirModalCancelar(${c.id})">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function filtrarCitas() {
    renderCitas(document.getElementById('citas-busqueda-t').value);
  }

  /* ─── Modal cancelar ─────────────────────────────────────────────────────────── */
  function abrirModalCancelar(id) {
    citaAEliminar = id;
    const m = document.getElementById('modal-cancelar-cita-t');
    m.style.display = 'flex';
    m.classList.add('visible');
  }
  function cerrarModalCancelar() {
    citaAEliminar = null;
    const m = document.getElementById('modal-cancelar-cita-t');
    m.style.display = 'none';
    m.classList.remove('visible');
  }
  function confirmarEliminarCita() {
    if (citaAEliminar !== null) {
      citasState = citasState.filter(c => c.id !== citaAEliminar);
      renderCitas(document.getElementById('citas-busqueda-t')?.value || '');
    }
    cerrarModalCancelar();
  }

  /* ─── Modal reagendar ────────────────────────────────────────────────────────── */
  function abrirModalReagendar(id) {
    citaAReagendar = citasState.find(c => c.id === id);
    if (!citaAReagendar) return;
    rMes = new Date().getMonth();
    rAnio = new Date().getFullYear();
    rDia = null; rHora = null;

    document.getElementById('reagendar-alumno-nombre').textContent = citaAReagendar.alumno;
    const m = document.getElementById('modal-reagendar-t');
    m.style.display = 'flex';
    m.classList.add('visible');
    rRenderCalendario();
    rRenderHoras();
  }
  function cerrarModalReagendar() {
    const m = document.getElementById('modal-reagendar-t');
    m.style.display = 'none';
    m.classList.remove('visible');
    citaAReagendar = null;
  }
  function confirmarReagendar() {
    if (!rDia || !rHora) {
      mostrarToast('toast-reagendar-t', '⚠️ Por favor, elige una fecha y un horario.');
      return;
    }
    const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    const dias  = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    const idx = citasState.findIndex(c => c.id === citaAReagendar.id);
    if (idx > -1) {
      citasState[idx].fecha = `${dias[rDiaSemana]} ${rDia} de ${meses[rMes]} ${rAnio}`;
      citasState[idx].hora  = rHora;
    }
    cerrarModalReagendar();
    renderCitas(document.getElementById('citas-busqueda-t')?.value || '');
    mostrarToast('toast-reagendar-t', '✅ Cita reagendada correctamente.');
  }

  /* ─── Calendario reagendar ───────────────────────────────────────────────────── */
  function rRenderCalendario() {
    const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const label = document.getElementById('rt-cal-mes-label');
    if (label) label.textContent = `${meses[rMes]} ${rAnio}`;

    const hoy = new Date();
    const primerDia = new Date(rAnio, rMes, 1).getDay();
    const diasEnMes = new Date(rAnio, rMes + 1, 0).getDate();
    const grid = document.getElementById('rt-cal-grid');
    if (!grid) return;
    grid.innerHTML = '';
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:6px;';

    ['So.','Mo.','Di.','Mi.','Do.','Fr.','Sa.'].forEach(d => {
      const el = document.createElement('div');
      el.className = 'cal-header';
      el.textContent = d;
      grid.appendChild(el);
    });
    for (let i = 0; i < primerDia; i++) {
      const el = document.createElement('div');
      el.className = 'cal-cell empty';
      grid.appendChild(el);
    }
    for (let d = 1; d <= diasEnMes; d++) {
      const fecha     = new Date(rAnio, rMes, d);
      const diaSemana = fecha.getDay();
      const esPasado  = fecha < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
      const tieneDisp = DISP_R[diaSemana]?.length > 0;
      const el = document.createElement('div');
      el.className = 'cal-cell' + (esPasado || !tieneDisp ? ' disabled' : ' disponible');
      if (!esPasado && tieneDisp) {
        if (rDia === d) el.classList.add('selected');
        el.onclick = () => rSeleccionarDia(d, diaSemana);
      }
      el.textContent = d;
      grid.appendChild(el);
    }
  }
  function rSeleccionarDia(dia, diaSemana) {
    rDia = dia; rDiaSemana = diaSemana; rHora = null;
    document.querySelectorAll('#rt-cal-grid .cal-cell.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#rt-cal-grid .cal-cell.disponible').forEach(c => {
      if (parseInt(c.textContent) === dia) c.classList.add('selected');
    });
    rRenderHoras(diaSemana);
  }
  function rRenderHoras(diaSemana) {
    const contenedor = document.getElementById('rt-horas-lista');
    if (!contenedor) return;
    contenedor.innerHTML = '';
    if (rDia === null) {
      contenedor.innerHTML = '<p class="horas-hint">Selecciona un día para ver los horarios disponibles.</p>';
      return;
    }
    const indicesDisp = DISP_R[diaSemana] || [];
    HORAS_R.forEach((hora, idx) => {
      const disponible = indicesDisp.includes(idx);
      const btn = document.createElement('button');
      btn.className = 'hora-btn' + (disponible ? ' disponible' : ' ocupada');
      btn.disabled = !disponible;
      btn.innerHTML = `<span class="hora-icon">${disponible ? '○' : '✗'}</span> ${hora}`;
      if (disponible) btn.onclick = () => rSeleccionarHora(hora, btn);
      contenedor.appendChild(btn);
    });
  }
  function rSeleccionarHora(hora, btnEl) {
    rHora = hora;
    document.querySelectorAll('#rt-horas-lista .hora-btn.activa').forEach(b => {
      b.classList.remove('activa');
      b.innerHTML = b.innerHTML.replace('✔', '○');
    });
    btnEl.classList.add('activa');
    btnEl.innerHTML = `<span class="hora-icon">✔</span> ${hora}`;
  }
  function rMesAnterior() {
    const hoy = new Date();
    if (rAnio === hoy.getFullYear() && rMes === hoy.getMonth()) return;
    rMes--; if (rMes < 0) { rMes = 11; rAnio--; }
    rDia = null; rHora = null;
    rRenderCalendario(); rRenderHoras();
  }
  function rMesSiguiente() {
    rMes++; if (rMes > 11) { rMes = 0; rAnio++; }
    rDia = null; rHora = null;
    rRenderCalendario(); rRenderHoras();
  }

  /* ══════════════════════════════════════════════════════════════════════════════
     VISTA: MIS EVALUACIONES
  ══════════════════════════════════════════════════════════════════════════════ */
  function renderMisEval() {
    // Estrellas del rating
    const starsEl = document.getElementById('miseval-estrellas');
    if (starsEl) {
      const rating = EVAL_RECIBIDAS.ratingPromedio;
      starsEl.innerHTML = [1,2,3,4,5].map(n => {
        const llena = n <= Math.floor(rating);
        const media = !llena && n === Math.ceil(rating) && rating % 1 >= 0.3;
        return `<span class="miseval-star ${llena ? 'llena' : media ? 'media' : 'vacia'}">★</span>`;
      }).join('');
    }

    // Desglose por criterio
    const criteriosEl = document.getElementById('miseval-criterios');
    if (criteriosEl) {
      const labels = {
        claridad:      'Claridad en las explicaciones:',
        puntualidad:   'Puntualidad y compromiso:',
        dominio:       'Dominio del tema:',
        disponibilidad:'Disponibilidad y respuesta:',
      };
      criteriosEl.innerHTML = Object.entries(EVAL_RECIBIDAS.criterios).map(([key, val]) => `
        <div class="miseval-criterio">
          <p class="miseval-criterio-label">${labels[key]}</p>
          <div class="miseval-bar-row">
            <span class="miseval-bar-pct">${val}%</span>
            <div class="miseval-bar-bg">
              <div class="miseval-bar-fill" style="width:${val}%"></div>
            </div>
          </div>
        </div>
      `).join('');
    }

    // Comentarios
    const comEl = document.getElementById('miseval-comentarios');
    if (comEl) {
      comEl.innerHTML = EVAL_RECIBIDAS.comentarios.map(c => `
        <div class="miseval-comentario-card">
          <div class="miseval-com-header">
            <span class="miseval-com-alumno">${c.alumno}</span>
            <span class="miseval-com-fecha">· ${c.fecha}</span>
            <span class="miseval-com-badge" style="background:${c.badgeColor}">${c.badge}</span>
          </div>
          <p class="miseval-com-texto">${c.texto}</p>
        </div>
      `).join('');
    }
  }

  /* ══════════════════════════════════════════════════════════════════════════════
     VISTA: PERFIL ASESOR
  ══════════════════════════════════════════════════════════════════════════════ */
  function toggleEditarPerfil() {
    perfilModoEdicion = !perfilModoEdicion;
    const campos = document.querySelectorAll('#vista-perfil-asesor input, #vista-perfil-asesor select');
    const btnGuardar  = document.getElementById('pt-btn-guardar');
    const btnCancelar = document.getElementById('pt-btn-cancelar');
    const btnEditar   = document.querySelector('#vista-perfil-asesor .perfil-editar-btn');

    if (perfilModoEdicion) {
      perfilOriginal = {};
      campos.forEach(c => { perfilOriginal[c.id] = c.value; c.disabled = false; });
      btnGuardar.classList.add('visible');
      btnCancelar.classList.add('visible');
      if (btnEditar) btnEditar.style.display = 'none';
    } else {
      campos.forEach(c => c.disabled = true);
      btnGuardar.classList.remove('visible');
      btnCancelar.classList.remove('visible');
      if (btnEditar) btnEditar.style.display = '';
    }
  }

  function cancelarEdicion() {
    const campos = document.querySelectorAll('#vista-perfil-asesor input, #vista-perfil-asesor select');
    campos.forEach(c => { if (perfilOriginal[c.id] !== undefined) c.value = perfilOriginal[c.id]; c.disabled = true; });
    perfilModoEdicion = false;
    document.getElementById('pt-btn-guardar').classList.remove('visible');
    document.getElementById('pt-btn-cancelar').classList.remove('visible');
    const btnEditar = document.querySelector('#vista-perfil-asesor .perfil-editar-btn');
    if (btnEditar) btnEditar.style.display = '';
  }

  function guardarPerfil() {
    document.querySelectorAll('#vista-perfil-asesor input, #vista-perfil-asesor select')
      .forEach(c => c.disabled = true);
    perfilModoEdicion = false;
    document.getElementById('pt-btn-guardar').classList.remove('visible');
    document.getElementById('pt-btn-cancelar').classList.remove('visible');
    const btnEditar = document.querySelector('#vista-perfil-asesor .perfil-editar-btn');
    if (btnEditar) btnEditar.style.display = '';
    mostrarToast('toast-perfil-t', '✅ Perfil actualizado correctamente.');
  }

  /* ─── Toast ──────────────────────────────────────────────────────────────────── */
  function mostrarToast(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 3200);
  }

  /* ─── API pública ────────────────────────────────────────────────────────────── */
  window.SBT = {
    abrir, cerrar, navegar,
    filtrarCitas,
    abrirModalCancelar, cerrarModalCancelar, confirmarEliminarCita,
    abrirModalReagendar, cerrarModalReagendar, confirmarReagendar,
    rMesAnterior, rMesSiguiente,
    toggleEditarPerfil, cancelarEdicion, guardarPerfil,
  };

  /* ─── Auto-init ──────────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();