const materias = ['Todas las materias','Cálculo Diferencial','Estructuras de Datos','Finanzas Corporativas','Física I','Literatura Universal','Mecánica Cuántica','Microeconomía','Programación I','Química General','Química Orgánica','Redacción Académica','Álgebra Lineal'];

const tutores = [
  { nombre:'Dr. María González', titulo:'Doctora en Matemáticas', rating:4.9, estudiantes:156, materias:['MAT-101','MAT-201'], desc:'Especialista en Cálculo y Álgebra con 15 años de experiencia docente.', avatar:'MG', color:'#c0392b', cat:'Cálculo Diferencial',
    disponibilidad: { 1:[1,3,5], 2:[2,4], 3:[0,2,4], 4:[1,3], 5:[0,2,5], 6:[1,4] } },
  { nombre:'Ing. Carlos Ramírez', titulo:'Ingeniero en Sistemas', rating:4.8, estudiantes:203, materias:['CS-101','CS-201'], desc:'Desarrollador de software con experiencia en la industria tecnológica.', avatar:'CR', color:'#2980b9', cat:'Estructuras de Datos',
    disponibilidad: { 1:[0,2,4], 2:[1,3,5], 3:[2,4], 4:[0,3], 5:[1,2,4], 6:[0,3,5] } },
  { nombre:'Dra. Ana Martínez', titulo:'Doctora en Física', rating:4.7, estudiantes:128, materias:['FIS-101','FIS-301'], desc:'Investigadora en Física Cuántica. Me encanta hacer que la física sea accesible.', avatar:'AM', color:'#8e44ad', cat:'Física I',
    disponibilidad: { 1:[1,4], 2:[0,2,3,5], 3:[1,3], 4:[2,4,5], 5:[0,3], 6:[1,2,4] } },
  { nombre:'Lic. Roberto Silva', titulo:'Licenciado en Química', rating:4.6, estudiantes:142, materias:['QUI-101','QUI-201'], desc:'Químico con pasión por la enseñanza experimental.', avatar:'RS', color:'#27ae60', cat:'Química General',
    disponibilidad: { 1:[2,4], 2:[1,3], 3:[0,2,5], 4:[1,4], 5:[2,3], 6:[0,4,5] } },
  { nombre:'Mtra. Laura Fernández', titulo:'Maestra en Literatura', rating:4.9, estudiantes:189, materias:['LIT-101','LIT-105'], desc:'Experta en literatura latinoamericana y redacción académica.', avatar:'LF', color:'#e67e22', cat:'Literatura Universal',
    disponibilidad: { 1:[0,3,5], 2:[2,4], 3:[1,3,4], 4:[0,2], 5:[1,3,5], 6:[2,4] } },
  { nombre:'Dr. Jorge Mendoza', titulo:'Doctor en Economía', rating:4.7, estudiantes:167, materias:['ECO-101','ECO-301'], desc:'Economista especializado en finanzas corporativas y mercados internacionales.', avatar:'JM', color:'#16a085', cat:'Finanzas Corporativas',
    disponibilidad: { 1:[1,2,4], 2:[0,3,5], 3:[2,4], 4:[1,3], 5:[0,2,4], 6:[1,5] } },
];

const HORAS = ['10:30 AM','12:30 PM','01:30 PM','02:30 PM','03:30 PM','04:30 PM'];

// ─── Estado de la vista ───────────────────────────────────────────────────────
let vistaActual = 'lista'; // 'lista' | 'perfil'
let tutorSeleccionado = null;
let mesActual = new Date().getMonth();
let anioActual = new Date().getFullYear();
let diaSeleccionado = null;
let horaSeleccionada = null;

// ─── Chips de materias ────────────────────────────────────────────────────────
let materiaActiva = 'Todas las materias';
const chipsEl = document.getElementById('chips');

materias.forEach(m => {
  const btn = document.createElement('button');
  btn.className = 'chip' + (m === materiaActiva ? ' activa' : '');
  btn.textContent = m;
  btn.onclick = () => {
    materiaActiva = m;
    chipsEl.querySelectorAll('.chip').forEach((b, i) => {
      b.className = 'chip' + (materias[i] === materiaActiva ? ' activa' : '');
    });
    filtrar();
  };
  chipsEl.appendChild(btn);
});

// ─── Filtrar tutores ──────────────────────────────────────────────────────────
function filtrar() {
  const q = document.getElementById('busqueda').value.toLowerCase();
  const res = tutores.filter(t => {
    const coincide = t.nombre.toLowerCase().includes(q) ||
      t.titulo.toLowerCase().includes(q) ||
      t.materias.some(m => m.toLowerCase().includes(q));
    return coincide && (materiaActiva === 'Todas las materias' || t.cat === materiaActiva);
  });
  document.getElementById('contador').textContent = res.length + ' tutores encontrados';
  document.getElementById('grid').innerHTML = res.map((t, i) => {
    const idx = tutores.indexOf(t);
    return `
    <div class="card">
      <div class="card-top">
        <div class="avatar" style="background:${t.color}">${t.avatar}</div>
        <div class="card-info">
          <h3>${t.nombre}</h3>
          <p class="titulo">${t.titulo}</p>
          <div class="rating">⭐ <span class="num">${t.rating}</span><span class="est">(${t.estudiantes} estudiantes)</span></div>
        </div>
      </div>
      <div class="mats-row">📖 Materias (${t.materias.length})</div>
      <div class="chips-small">${t.materias.map(m => `<span class="chip-small">${m}</span>`).join('')}</div>
      <p class="desc">${t.desc}</p>
      <button class="btn-ver" onclick="abrirPerfil(${idx})">Ver Perfil y Horarios</button>
    </div>
  `}).join('');
}

// ─── Abrir vista de perfil ────────────────────────────────────────────────────
function abrirPerfil(idx) {
  tutorSeleccionado = tutores[idx];
  diaSeleccionado = null;
  horaSeleccionada = null;

  // Resetear al mes actual
  const hoy = new Date();
  mesActual = hoy.getMonth();
  anioActual = hoy.getFullYear();

  document.querySelector('main').style.display = 'none';
  document.getElementById('vista-perfil').style.display = 'flex';

  renderPerfil();
  renderCalendario();
  renderHoras();
}

// ─── Volver a lista ───────────────────────────────────────────────────────────
function volverLista() {
  document.querySelector('main').style.display = 'block';
  document.getElementById('vista-perfil').style.display = 'none';
  tutorSeleccionado = null;
}

// ─── Render datos del tutor ───────────────────────────────────────────────────
function renderPerfil() {
  const t = tutorSeleccionado;
  document.getElementById('perfil-avatar').textContent = t.avatar;
  document.getElementById('perfil-avatar').style.background = t.color;
  document.getElementById('perfil-nombre').textContent = t.nombre;
  document.getElementById('perfil-titulo').textContent = t.titulo;
  document.getElementById('perfil-rating').textContent = `⭐ ${t.rating} (${t.estudiantes} estudiantes)`;
  document.getElementById('perfil-materias').innerHTML = t.materias.map(m => `<span class="chip-small">${m}</span>`).join('');
  document.getElementById('perfil-desc').textContent = t.desc;
}

// ─── Render calendario ────────────────────────────────────────────────────────
function renderCalendario() {
  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('cal-mes-label').textContent = `${meses[mesActual]} ${anioActual}`;

  const hoy = new Date();
  const primerDia = new Date(anioActual, mesActual, 1).getDay(); // 0=Dom
  const diasEnMes = new Date(anioActual, mesActual + 1, 0).getDate();

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  // Encabezados
  ['So.','Mo.','Di.','Mi.','Do.','Fr.','Sa.'].forEach(d => {
    const el = document.createElement('div');
    el.className = 'cal-header';
    el.textContent = d;
    grid.appendChild(el);
  });

  // Celdas vacías antes del primer día
  for (let i = 0; i < primerDia; i++) {
    const el = document.createElement('div');
    el.className = 'cal-cell empty';
    grid.appendChild(el);
  }

  // Días del mes
  for (let d = 1; d <= diasEnMes; d++) {
    const fecha = new Date(anioActual, mesActual, d);
    const diaSemana = fecha.getDay(); // 0=Dom, 1=Lun...
    const esPasado = fecha < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const tieneDisp = tutorSeleccionado.disponibilidad[diaSemana] && tutorSeleccionado.disponibilidad[diaSemana].length > 0;
    const esSeleccionado = diaSeleccionado === d && mesActual === (diaSeleccionado !== null ? mesActual : -1);

    const el = document.createElement('div');
    el.className = 'cal-cell';

    if (esPasado || !tieneDisp) {
      el.classList.add('disabled');
    } else {
      el.classList.add('disponible');
      if (diaSeleccionado === d) el.classList.add('selected');
      el.onclick = () => seleccionarDia(d, diaSemana);
    }

    el.textContent = d;
    grid.appendChild(el);
  }
}

// ─── Seleccionar día ──────────────────────────────────────────────────────────
function seleccionarDia(dia, diaSemana) {
  diaSeleccionado = dia;
  horaSeleccionada = null;

  // Quitar "selected" anterior
  document.querySelectorAll('.cal-cell.selected').forEach(el => el.classList.remove('selected'));
  // Agregar al nuevo
  const celdas = document.querySelectorAll('.cal-cell.disponible');
  celdas.forEach(c => { if (parseInt(c.textContent) === dia) c.classList.add('selected'); });

  renderHoras(diaSemana);
  actualizarMensajePerfil();
}

// ─── Render horas disponibles ─────────────────────────────────────────────────
function renderHoras(diaSemana) {
  const contenedor = document.getElementById('horas-lista');
  contenedor.innerHTML = '';

  if (diaSeleccionado === null) {
    contenedor.innerHTML = '<p class="horas-hint">Selecciona un día para ver los horarios disponibles.</p>';
    return;
  }

  const indicesDisp = tutorSeleccionado.disponibilidad[diaSemana] || [];

  HORAS.forEach((hora, idx) => {
    const disponible = indicesDisp.includes(idx);
    const btn = document.createElement('button');
    btn.className = 'hora-btn' + (disponible ? ' disponible' : ' ocupada');
    btn.disabled = !disponible;

    if (disponible) {
      btn.innerHTML = `<span class="hora-icon">○</span> ${hora}`;
      btn.onclick = () => seleccionarHora(hora, btn);
    } else {
      btn.innerHTML = `<span class="hora-icon">✗</span> ${hora}`;
    }

    contenedor.appendChild(btn);
  });
}

// ─── Seleccionar hora ─────────────────────────────────────────────────────────
function seleccionarHora(hora, btnEl) {
  horaSeleccionada = hora;
  document.querySelectorAll('.hora-btn.activa').forEach(b => {
    b.classList.remove('activa');
    b.innerHTML = b.innerHTML.replace('✔', '○');
  });
  btnEl.classList.add('activa');
  btnEl.innerHTML = `<span class="hora-icon">✔</span> ${hora}`;
}

// ─── Actualizar texto del perfil lateral ─────────────────────────────────────
function actualizarMensajePerfil() {
  const el = document.getElementById('perfil-hint');
  if (diaSeleccionado) {
    const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    el.textContent = `Fecha seleccionada: ${diaSeleccionado} de ${meses[mesActual]} de ${anioActual}`;
  } else {
    el.textContent = 'Por favor, seleccione su fecha preferida.';
  }
}

// ─── Navegación de mes ────────────────────────────────────────────────────────
function mesAnterior() {
  const hoy = new Date();
  if (anioActual === hoy.getFullYear() && mesActual === hoy.getMonth()) return;
  mesActual--;
  if (mesActual < 0) { mesActual = 11; anioActual--; }
  diaSeleccionado = null;
  horaSeleccionada = null;
  renderCalendario();
  renderHoras();
  actualizarMensajePerfil();
}

function mesSiguiente() {
  mesActual++;
  if (mesActual > 11) { mesActual = 0; anioActual++; }
  diaSeleccionado = null;
  horaSeleccionada = null;
  renderCalendario();
  renderHoras();
  actualizarMensajePerfil();
}

// ─── Agendar asesoría ─────────────────────────────────────────────────────────
function agendarAsesoria() {
  if (!diaSeleccionado || !horaSeleccionada) {
    mostrarError('Por favor, elige una fecha y un horario antes de agendar.');
    return;
  }
  mostrarModalExito();
}

// ─── Modal de éxito ───────────────────────────────────────────────────────────
function mostrarModalExito() {
  document.getElementById('modal-exito').style.display = 'flex';
}

function cerrarModalExito() {
  document.getElementById('modal-exito').style.display = 'none';
}

function irACitas() {
  cerrarModalExito();
  // Aquí puedes redirigir a la sección de citas cuando exista
  alert('Aquí irías a la sección de Citas.');
}

function regresarInicio() {
  cerrarModalExito();
  volverLista();
}

// ─── Toast de error ───────────────────────────────────────────────────────────
function mostrarError(msg) {
  const toast = document.getElementById('toast-error');
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3500);
}

// ─── Init ─────────────────────────────────────────────────────────────────────
filtrar();
