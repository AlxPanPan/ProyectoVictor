/* ══════════════════════════════════════════════════════════════════════════════
   SIDEBAR.JS — Menú lateral + Vistas inyectadas
   Reutilizable para todos los roles. Cada página define SB_CONFIG antes de
   cargar este script.

   Ejemplo de SB_CONFIG para el alumno (en alumno.html):
   window.SB_CONFIG = {
     rol: 'alumno',
     logoSrc: 'assets/img/a.png',
     items: [
       { id: 'inicio',   icon: '🏠', label: 'Inicio' },
       { id: 'citas',    icon: '📅', label: 'Citas'  },
       { id: 'perfil',   icon: '👤', label: 'Perfil' },
       { id: 'eval',     icon: '⭐', label: 'Evaluacion de tutores' },
       { id: 'salir',    icon: '🚪', label: 'Salir', divider: true },
     ]
   };
══════════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── Datos de ejemplo (en producción vendrían del backend) ─────────────────── */
  const CITAS_DATA = [
    { id: 1, tutor: 'Mtro. Cristian Hernández', materia: 'Asesoría POO',        fecha: 'Miércoles 27 de mayo 2026',   correo: 'cristian@iest.edu.mx',  hora: '10:30 AM', tutorKey: 1 },
    { id: 2, tutor: 'Mtro. Alexandro Barrón',   materia: 'Asesoría Algoritmos', fecha: 'Lunes 18 de mayo de 2026',    correo: 'alexandro@iest.edu.mx', hora: '12:30 PM', tutorKey: 0 },
    { id: 3, tutor: 'Mtro. Cristian Hernández', materia: 'Asesoría POO',        fecha: 'Miércoles 27 de mayo 2026',   correo: 'cristian@iest.edu.mx',  hora: '02:30 PM', tutorKey: 1 },
    { id: 4, tutor: 'Mtro. Cristian Hernández', materia: 'Asesoría POO',        fecha: 'Miércoles 27 de mayo 2026',   correo: 'cristian@iest.edu.mx',  hora: '03:30 PM', tutorKey: 1 },
  ];

  const EVAL_DATA = [
    { id: 1, nombre: 'Ana Martínez',    cod: 'MAT  01', fecha: 'Nov 14, 07:00 AM', estado: 'en-progreso', materia: 'MATEMATICAS AVANZADAS', avatarInicial: 'AM', color: '#8e44ad' },
    { id: 2, nombre: 'Ing. Cristian',   cod: 'QUI  02', fecha: 'Nov 15, 08:00 AM', estado: 'completado',  materia: 'QUÍMICA ORGÁNICA',      avatarInicial: 'IC', color: '#2980b9' },
    { id: 3, nombre: 'Mtro. Alexandro', cod: 'MAT  03', fecha: 'Nov 16, 09:00 AM', estado: 'completado',  materia: 'ÁLGEBRA LINEAL',         avatarInicial: 'MA', color: '#27ae60' },
    { id: 4, nombre: 'Julia Edwards',   cod: 'ESP  04', fecha: 'Nov 17, 10:00 AM', estado: 'completado',  materia: 'ESPAÑOL AVANZADO',       avatarInicial: 'JE', color: '#e67e22' },
  ];

  /* ─── Estado interno ─────────────────────────────────────────────────────────── */
  let citasState   = CITAS_DATA.map(c => ({ ...c }));
  let citaAEliminar = null;
  let citaAReagendar = null;

  // Estado del calendario de reagendar
  let rMes = new Date().getMonth();
  let rAnio = new Date().getFullYear();
  let rDia  = null;
  let rHora = null;
  let rDiaSemana = null;

  // Estado de evaluaciones
  let evalActual = 0;
  let evalRatings = {}; // { tutorId: { g, c, p, d, disp, comentario } }

  // Estado del perfil
  let perfilModoEdicion = false;

  const HORAS_R = ['10:30 AM','12:30 PM','01:30 PM','02:30 PM','03:30 PM','04:30 PM'];
  const DISP_R  = { 1:[1,3,5], 2:[2,4], 3:[0,2,4], 4:[1,3], 5:[0,2,5], 6:[1,4] };

  /* ─── Inyección del HTML del sidebar ─────────────────────────────────────────── */
  function init() {
    const cfg = window.SB_CONFIG || { items: [] };
    inyectarSidebar(cfg);
    inyectarVistas();
    bindMenuBtn();
  }

  function inyectarSidebar(cfg) {
    const logoSrc = cfg.logoSrc || '';
    const items   = cfg.items  || [];

    const itemsHTML = items.map(item => {
      const divider = item.divider ? '<div class="sb-divider"></div>' : '';
      const isFooter = item.id === 'salir';
      return `${divider}<button class="sb-item" id="sb-btn-${item.id}" onclick="SB.navegar('${item.id}')">${item.icon ? `<span class="sb-icon">${item.icon}</span>` : ''} ${item.label}</button>`;
    }).join('');

    const html = `
      <div id="sidebar-overlay" onclick="SB.cerrar()"></div>
      <nav id="sidebar">
        <div class="sidebar-header">
          <div class="sb-logo">${logoSrc ? `<img src="${logoSrc}" alt="logo">` : 'A'}</div>
          <div>
            <div class="sb-title">Centro de Asesorías</div>
            <div class="sb-sub">Académicas</div>
          </div>
        </div>
        <div class="sidebar-nav">${itemsHTML}</div>
      </nav>
    `;

    document.body.insertAdjacentHTML('afterbegin', html);
  }

  /* ─── Inyección de las vistas sidebar ────────────────────────────────────────── */
  function inyectarVistas() {
    const html = `
<!-- ════════════ VISTA: CITAS ════════════ -->
<div id="vista-citas" class="vista-sidebar">
  <h2 class="vs-titulo">Mis citas</h2>
  <div class="citas-buscador-wrap">
    <span>🔍</span>
    <input class="citas-buscador" id="citas-busqueda" type="text"
           placeholder="Buscar por fecha o nombre..." oninput="SB.filtrarCitas()"/>
  </div>
  <div class="citas-tabla" id="citas-lista"></div>
</div>

<!-- ════════════ VISTA: PERFIL ════════════ -->
<div id="vista-perfil-alumno" class="vista-sidebar">
  <div class="perfil-alumno-card">
    <div class="perfil-banner"></div>
    <div class="perfil-alumno-inner">
      <div class="perfil-alumno-avatar-wrap">
        <div class="perfil-alumno-avatar" id="pa-avatar">
          <img src="" id="pa-avatar-img" alt="" style="display:none">
          <span id="pa-avatar-inicial">A</span>
        </div>
      </div>
      <p class="perfil-alumno-rol">Alumno</p>
      <button class="perfil-editar-btn" onclick="SB.toggleEditarPerfil()">Editar Perfil</button>
      <div class="perfil-campos">
        <div class="perfil-campo">
          <label>Nombre completo</label>
          <input type="text" id="pa-nombre" value="Alexa Rawles" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Correo</label>
          <input type="email" id="pa-correo" value="alexa@gmail.com" disabled/>
        </div>
        <div class="perfil-campo">
          <label>ID IEST</label>
          <input type="text" id="pa-id" value="56432" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Teléfono</label>
          <input type="tel" id="pa-telefono" value="9387480127" disabled/>
        </div>
        <div class="perfil-campo">
          <label>Language</label>
          <select id="pa-language" disabled>
            <option value="">Seleccionar...</option>
            <option value="es" selected>Español</option>
            <option value="en">English</option>
          </select>
        </div>
        <div class="perfil-campo">
          <label>Time Zone</label>
          <select id="pa-timezone" disabled>
            <option value="">Seleccionar...</option>
            <option value="cst" selected>CST (UTC-6)</option>
            <option value="est">EST (UTC-5)</option>
            <option value="pst">PST (UTC-8)</option>
          </select>
        </div>
      </div>
      <div class="perfil-guardar-wrap">
        <button class="btn-cancelar-edicion" id="btn-cancelar-edicion" onclick="SB.cancelarEdicion()">Cancelar</button>
        <button class="btn-guardar-perfil" id="btn-guardar-perfil" onclick="SB.guardarPerfil()">Guardar cambios</button>
      </div>
    </div>
  </div>
</div>

<!-- ════════════ VISTA: EVALUACIÓN ════════════ -->
<div id="vista-eval" class="vista-sidebar">
  <h2 class="vs-titulo">Evaluacion de tutores</h2>
  <div class="eval-layout">
    <!-- Lista de tutores -->
    <div>
      <div class="eval-panel-lista">
        <div class="eval-panel-lista-header">
          <span>Tutores</span>
          <button class="eval-ver-todo" onclick="SB.verTodosEval()">Mostrar todo</button>
        </div>
        <div id="eval-tutor-lista"></div>
        <div class="eval-progreso-wrap">
          <div class="eval-progreso-label">
            <span>Progreso de evaluaciones</span>
            <span id="eval-progreso-txt">0/4</span>
          </div>
          <div class="eval-progreso-bar-bg">
            <div class="eval-progreso-bar" id="eval-progreso-bar" style="width:0%"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- Formulario de evaluación -->
    <div class="eval-panel-form" id="eval-form-panel">
      <div class="eval-form-tutor-info">
        <div class="eval-form-avatar" id="eval-form-avatar"></div>
        <div>
          <div class="eval-form-nombre" id="eval-form-nombre">—</div>
          <div class="eval-form-materia" id="eval-form-materia">—</div>
        </div>
      </div>
      <div class="eval-criterios">
        ${['general','claridad','puntualidad','dominio','disponibilidad'].map((k, i) => {
          const labels = ['Calificación general:','Claridad en las explicaciones:','Puntualidad y compromiso:','Dominio del tema:','Disponibilidad y respuesta:'];
          return `
          <div class="eval-criterio">
            <label>${labels[i]}</label>
            <div class="estrellas" id="estrellas-${k}">
              ${[1,2,3,4,5].map(n => `<button class="estrella vacia" onclick="SB.setEstrella('${k}',${n})" data-val="${n}">★</button>`).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="eval-comentario-wrap">
        <label>Deja un comentario:</label>
        <textarea class="eval-comentario" id="eval-comentario" placeholder="Escribe tu comentario (opcional)..."></textarea>
      </div>
      <div class="eval-btns">
        <button class="btn-eval-omitir" onclick="SB.omitirEval()">Omitir</button>
        <button class="btn-eval-enviar" onclick="SB.enviarEval()">Enviar evaluación</button>
      </div>
    </div>
  </div>
</div>

<!-- ════════════ MODAL: CANCELAR CITA ════════════ -->
<div id="modal-cancelar-cita">
  <div class="modal-cancelar-box">
    <div class="modal-cancelar-icono">⚠️</div>
    <h3>¿Seguro que quieres cancelar tu cita?</h3>
    <p>Una vez dando click a "Cancelar Cita", la cita se borrará y no podrás recuperarla. Esta acción se le notificará al maestro.</p>
    <div class="modal-cancelar-btns">
      <button class="btn-mc-cancelar" onclick="SB.cerrarModalCancelar()">Cancelar</button>
      <button class="btn-mc-confirmar" onclick="SB.confirmarEliminarCita()">Cancelar cita</button>
    </div>
  </div>
</div>

<!-- ════════════ MODAL: REAGENDAR CITA ════════════ -->
<div id="modal-reagendar">
  <div class="modal-reagendar-box">
    <button class="modal-reagendar-cerrar" onclick="SB.cerrarModalReagendar()">✕</button>
    <h3>Reagendar cita — <span id="reagendar-tutor-nombre"></span></h3>
    <div class="cal-y-horas">
      <div class="calendario-wrap">
        <div class="cal-nav">
          <button class="cal-nav-btn" onclick="SB.rMesAnterior()">&#8592;</button>
          <span id="r-cal-mes-label" style="font-size:15px;font-weight:700;min-width:140px;text-align:center;"></span>
          <button class="cal-nav-btn activo" onclick="SB.rMesSiguiente()">&#8594;</button>
        </div>
        <div id="r-cal-grid"></div>
      </div>
      <div class="horas-wrap" id="r-horas-lista">
        <p class="horas-hint">Selecciona un día para ver los horarios disponibles.</p>
      </div>
    </div>
    <div class="btns-accion" style="margin-top:20px;">
      <button class="btn-cancelar" onclick="SB.cerrarModalReagendar()">Cancelar</button>
      <button class="btn-agendar" onclick="SB.confirmarReagendar()">Confirmar reagenda</button>
    </div>
  </div>
</div>

<!-- ════════════ MODAL: EVALUACIÓN ENVIADA ════════════ -->
<div id="modal-eval-ok">
  <div class="modal-eval-box">
    <button class="modal-eval-cerrar-btn" onclick="SB.cerrarModalEvalOk()">✕</button>
    <div class="modal-eval-icono">✔</div>
    <h3>Evaluación enviada correctamente</h3>
    <button class="btn-eval-regresar" onclick="SB.cerrarModalEvalOk(); SB.navegar('inicio')">Regresar al inicio</button>
  </div>
</div>

<!-- ════════════ TOASTS ════════════ -->
<div id="toast-reagendar"></div>
<div id="toast-perfil-ok"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);

    // Renderizar listas iniciales
    renderCitas();
    renderEvalLista();
    actualizarProgreso();
    seleccionarEvalTutor(0);
  }

  /* ─── Menú sidebar ───────────────────────────────────────────────────────────── */
  function bindMenuBtn() {
    const btn = document.querySelector('.menu-btn');
    if (btn) btn.onclick = abrir;
  }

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

    // Marcar activo
    document.querySelectorAll('.sb-item').forEach(b => b.classList.remove('activo'));
    const btn = document.getElementById(`sb-btn-${id}`);
    if (btn) btn.classList.add('activo');

    if (id === 'salir') { window.location.href = 'login.html'; return; }

    // Ocultar todas las vistas
    ocultarTodasLasVistas();

    if (id === 'inicio') {
      mostrarVistaPrincipal();
    } else if (id === 'citas') {
      mostrarVistaSidebar('vista-citas');
    } else if (id === 'perfil') {
      mostrarVistaSidebar('vista-perfil-alumno');
    } else if (id === 'eval') {
      mostrarVistaSidebar('vista-eval');
    }
  }

  function ocultarTodasLasVistas() {
    // Vistas del sidebar
    document.querySelectorAll('.vista-sidebar').forEach(v => v.classList.remove('activa'));
    // Vista perfil del tutor (agendamiento)
    const vp = document.getElementById('vista-perfil');
    if (vp) vp.style.display = 'none';
    // Vista principal (main)
    const main = document.querySelector('main');
    if (main) main.style.display = 'none';
  }

  function mostrarVistaPrincipal() {
    const main = document.querySelector('main');
    if (main) main.style.display = 'block';
    // Si estaba en vista-perfil del tutor, volver a lista
    if (typeof volverLista === 'function') { /* ya oculto arriba */ }
  }

  function mostrarVistaSidebar(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('activa');
  }

  /* ═══════════════════════════════════════════════════════════════════════════════
     VISTA: CITAS
  ═══════════════════════════════════════════════════════════════════════════════ */
  function renderCitas(filtro) {
    const lista = document.getElementById('citas-lista');
    if (!lista) return;

    let datos = citasState;
    if (filtro) {
      const q = filtro.toLowerCase();
      datos = datos.filter(c =>
        c.tutor.toLowerCase().includes(q) ||
        c.materia.toLowerCase().includes(q) ||
        c.fecha.toLowerCase().includes(q)
      );
    }

    if (datos.length === 0) {
      lista.innerHTML = '<p style="padding:24px;text-align:center;color:#aaa;font-size:14px;">No se encontraron citas.</p>';
      return;
    }

    lista.innerHTML = datos.map(c => `
      <div class="cita-fila" id="cita-row-${c.id}">
        <div>
          <div class="cita-nombre">${c.tutor}</div>
        </div>
        <div class="cita-materia">${c.materia}</div>
        <div class="cita-fecha">${c.fecha}<br><small style="color:#aaa">${c.hora}</small></div>
        <div class="cita-correo">${c.correo}</div>
        <div><span class="cita-badge">📅 Agendada</span></div>
        <div class="cita-acciones">
          <button class="btn-cita-accion btn-reagendar" title="Reagendar" onclick="SB.abrirModalReagendar(${c.id})">✏️</button>
          <button class="btn-cita-accion btn-eliminar"  title="Eliminar"  onclick="SB.abrirModalCancelar(${c.id})">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function filtrarCitas() {
    const q = document.getElementById('citas-busqueda').value;
    renderCitas(q);
  }

  /* ─── Modal cancelar cita ────────────────────────────────────────────────────── */
  function abrirModalCancelar(id) {
    citaAEliminar = id;
    document.getElementById('modal-cancelar-cita').classList.add('visible');
  }
  function cerrarModalCancelar() {
    citaAEliminar = null;
    document.getElementById('modal-cancelar-cita').classList.remove('visible');
  }
  function confirmarEliminarCita() {
    if (citaAEliminar !== null) {
      citasState = citasState.filter(c => c.id !== citaAEliminar);
      renderCitas(document.getElementById('citas-busqueda').value);
    }
    cerrarModalCancelar();
  }

  /* ─── Modal reagendar ────────────────────────────────────────────────────────── */
  function abrirModalReagendar(id) {
    citaAReagendar = citasState.find(c => c.id === id);
    if (!citaAReagendar) return;

    rMes  = new Date().getMonth();
    rAnio = new Date().getFullYear();
    rDia  = null;
    rHora = null;

    document.getElementById('reagendar-tutor-nombre').textContent = citaAReagendar.tutor;
    document.getElementById('modal-reagendar').classList.add('visible');
    rRenderCalendario();
    rRenderHoras();
  }
  function cerrarModalReagendar() {
    document.getElementById('modal-reagendar').classList.remove('visible');
    citaAReagendar = null;
  }
  function confirmarReagendar() {
    if (!rDia || !rHora) {
      mostrarToast('toast-error', 'Por favor, elige una fecha y un horario.');
      return;
    }
    const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    const idx = citasState.findIndex(c => c.id === citaAReagendar.id);
    if (idx > -1) {
      citasState[idx].fecha = `${['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'][rDiaSemana]} ${rDia} de ${meses[rMes]} ${rAnio}`;
      citasState[idx].hora  = rHora;
    }
    cerrarModalReagendar();
    renderCitas(document.getElementById('citas-busqueda')?.value || '');
    mostrarToast('toast-reagendar', '✅ Cita reagendada correctamente.');
  }

  /* ─── Calendario de reagendar ────────────────────────────────────────────────── */
  function rRenderCalendario() {
    const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const label = document.getElementById('r-cal-mes-label');
    if (label) label.textContent = `${meses[rMes]} ${rAnio}`;

    const hoy = new Date();
    const primerDia  = new Date(rAnio, rMes, 1).getDay();
    const diasEnMes  = new Date(rAnio, rMes + 1, 0).getDate();
    const grid = document.getElementById('r-cal-grid');
    if (!grid) return;
    grid.innerHTML = '';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    grid.style.gap = '6px';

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
      const tieneDisp = DISP_R[diaSemana] && DISP_R[diaSemana].length > 0;

      const el = document.createElement('div');
      el.className = 'cal-cell';

      if (esPasado || !tieneDisp) {
        el.classList.add('disabled');
      } else {
        el.classList.add('disponible');
        if (rDia === d) el.classList.add('selected');
        el.onclick = () => rSeleccionarDia(d, diaSemana);
      }
      el.textContent = d;
      grid.appendChild(el);
    }
  }

  function rSeleccionarDia(dia, diaSemana) {
    rDia = dia;
    rDiaSemana = diaSemana;
    rHora = null;
    document.querySelectorAll('#r-cal-grid .cal-cell.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('#r-cal-grid .cal-cell.disponible').forEach(c => {
      if (parseInt(c.textContent) === dia) c.classList.add('selected');
    });
    rRenderHoras(diaSemana);
  }

  function rRenderHoras(diaSemana) {
    const contenedor = document.getElementById('r-horas-lista');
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

      if (disponible) {
        btn.innerHTML = `<span class="hora-icon">○</span> ${hora}`;
        btn.onclick = () => rSeleccionarHora(hora, btn);
      } else {
        btn.innerHTML = `<span class="hora-icon">✗</span> ${hora}`;
      }
      contenedor.appendChild(btn);
    });
  }

  function rSeleccionarHora(hora, btnEl) {
    rHora = hora;
    document.querySelectorAll('#r-horas-lista .hora-btn.activa').forEach(b => {
      b.classList.remove('activa');
      b.innerHTML = b.innerHTML.replace('✔', '○');
    });
    btnEl.classList.add('activa');
    btnEl.innerHTML = `<span class="hora-icon">✔</span> ${hora}`;
  }

  function rMesAnterior() {
    const hoy = new Date();
    if (rAnio === hoy.getFullYear() && rMes === hoy.getMonth()) return;
    rMes--;
    if (rMes < 0) { rMes = 11; rAnio--; }
    rDia = null; rHora = null;
    rRenderCalendario(); rRenderHoras();
  }
  function rMesSiguiente() {
    rMes++;
    if (rMes > 11) { rMes = 0; rAnio++; }
    rDia = null; rHora = null;
    rRenderCalendario(); rRenderHoras();
  }

  /* ═══════════════════════════════════════════════════════════════════════════════
     VISTA: PERFIL DEL ALUMNO
  ═══════════════════════════════════════════════════════════════════════════════ */
  let perfilOriginal = {};

  function toggleEditarPerfil() {
    perfilModoEdicion = !perfilModoEdicion;
    const campos = document.querySelectorAll('#vista-perfil-alumno input, #vista-perfil-alumno select');
    const btnGuardar   = document.getElementById('btn-guardar-perfil');
    const btnCancelar  = document.getElementById('btn-cancelar-edicion');
    const btnEditar    = document.querySelector('.perfil-editar-btn');

    if (perfilModoEdicion) {
      // Guardar copia original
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
    const campos = document.querySelectorAll('#vista-perfil-alumno input, #vista-perfil-alumno select');
    campos.forEach(c => { if (perfilOriginal[c.id] !== undefined) c.value = perfilOriginal[c.id]; c.disabled = true; });
    perfilModoEdicion = false;
    document.getElementById('btn-guardar-perfil').classList.remove('visible');
    document.getElementById('btn-cancelar-edicion').classList.remove('visible');
    const btnEditar = document.querySelector('.perfil-editar-btn');
    if (btnEditar) btnEditar.style.display = '';
  }

  function guardarPerfil() {
    // Desactivar campos
    document.querySelectorAll('#vista-perfil-alumno input, #vista-perfil-alumno select')
      .forEach(c => c.disabled = true);
    perfilModoEdicion = false;
    document.getElementById('btn-guardar-perfil').classList.remove('visible');
    document.getElementById('btn-cancelar-edicion').classList.remove('visible');
    const btnEditar = document.querySelector('.perfil-editar-btn');
    if (btnEditar) btnEditar.style.display = '';
    mostrarToast('toast-perfil-ok', '✅ Perfil actualizado correctamente.');
  }

  /* ═══════════════════════════════════════════════════════════════════════════════
     VISTA: EVALUACIÓN DE TUTORES
  ═══════════════════════════════════════════════════════════════════════════════ */
  function renderEvalLista() {
    const lista = document.getElementById('eval-tutor-lista');
    if (!lista) return;

    lista.innerHTML = EVAL_DATA.map((t, i) => `
      <div class="eval-tutor-item ${i === evalActual ? 'activo' : ''}" onclick="SB.seleccionarEvalTutor(${i})" id="eval-item-${i}">
        <div class="eval-tutor-avatar" style="background:${t.color}">${t.avatarInicial}</div>
        <div class="eval-tutor-info">
          <div class="eval-tutor-nombre">${t.nombre}</div>
          <div class="eval-tutor-cod">${t.cod}  •  ${t.fecha}</div>
        </div>
        <span class="eval-badge ${t.estado}">${t.estado === 'en-progreso' ? 'EN PROGRESO' : 'COMPLETADO'}</span>
      </div>
    `).join('');
  }

  function seleccionarEvalTutor(idx) {
    evalActual = idx;
    const t = EVAL_DATA[idx];

    // Actualizar activo en lista
    document.querySelectorAll('.eval-tutor-item').forEach((el, i) => {
      el.classList.toggle('activo', i === idx);
    });

    // Info del formulario
    const av = document.getElementById('eval-form-avatar');
    if (av) { av.textContent = t.avatarInicial; av.style.background = t.color; }
    const nm = document.getElementById('eval-form-nombre');
    if (nm) nm.textContent = t.nombre;
    const mt = document.getElementById('eval-form-materia');
    if (mt) mt.textContent = t.materia;

    // Restaurar estrellas y comentario guardados (si existen)
    const saved = evalRatings[t.id] || {};
    ['general','claridad','puntualidad','dominio','disponibilidad'].forEach(k => {
      renderEstrellas(k, saved[k] || 0);
    });
    const com = document.getElementById('eval-comentario');
    if (com) com.value = saved.comentario || '';
  }

  function verTodosEval() { /* ya están todos visibles */ }

  function renderEstrellas(criterio, valor) {
    const wrap = document.getElementById(`estrellas-${criterio}`);
    if (!wrap) return;
    wrap.querySelectorAll('.estrella').forEach(btn => {
      const v = parseInt(btn.getAttribute('data-val'));
      btn.classList.toggle('llena', v <= valor);
      btn.classList.toggle('vacia', v > valor);
    });
  }

  function setEstrella(criterio, valor) {
    if (!evalRatings[EVAL_DATA[evalActual].id]) evalRatings[EVAL_DATA[evalActual].id] = {};
    evalRatings[EVAL_DATA[evalActual].id][criterio] = valor;
    renderEstrellas(criterio, valor);
  }

  function omitirEval() {
    // Avanzar al siguiente tutor pendiente
    const siguiente = EVAL_DATA.findIndex((t, i) => i > evalActual && t.estado !== 'completado');
    if (siguiente > -1) seleccionarEvalTutor(siguiente);
  }

  function enviarEval() {
    const t = EVAL_DATA[evalActual];
    const comentario = document.getElementById('eval-comentario')?.value || '';
    if (!evalRatings[t.id]) evalRatings[t.id] = {};
    evalRatings[t.id].comentario = comentario;

    // Marcar como completado
    t.estado = 'completado';
    renderEvalLista();
    actualizarProgreso();
    document.getElementById('modal-eval-ok').classList.add('visible');
  }

  function cerrarModalEvalOk() {
    document.getElementById('modal-eval-ok').classList.remove('visible');
  }

  function actualizarProgreso() {
    const completados = EVAL_DATA.filter(t => t.estado === 'completado').length;
    const total = EVAL_DATA.length;
    const pct = Math.round((completados / total) * 100);
    const bar = document.getElementById('eval-progreso-bar');
    const txt = document.getElementById('eval-progreso-txt');
    if (bar) bar.style.width = pct + '%';
    if (txt) txt.textContent = `${pct}%   ${completados}/${total}`;
  }

  /* ─── Utilidades ─────────────────────────────────────────────────────────────── */
  function mostrarToast(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 3200);
  }

  /* ─── API pública ────────────────────────────────────────────────────────────── */
  window.SB = {
    abrir, cerrar, navegar,
    filtrarCitas,
    abrirModalCancelar, cerrarModalCancelar, confirmarEliminarCita,
    abrirModalReagendar, cerrarModalReagendar, confirmarReagendar,
    rMesAnterior, rMesSiguiente, setEstrella,
    toggleEditarPerfil, cancelarEdicion, guardarPerfil,
    seleccionarEvalTutor, verTodosEval, omitirEval, enviarEval,
    cerrarModalEvalOk,
  };

  /* ─── Auto-init al cargar el DOM ─────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();