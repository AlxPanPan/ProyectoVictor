const categorias = ['Todas las materias','Cálculo Diferencial','Estructuras de Datos','Finanzas Corporativas','Física I','Literatura Universal','Mecánica Cuántica','Microeconomía','Programación I','Química General','Química Orgánica','Redacción Académica','Álgebra Lineal'];

const materias = [
  { nombre:'Calculo Integral', estado:'Disponible', cat:'Cálculo Diferencial' },
  { nombre:'Cálculo diferencial', estado:'Disponible', cat:'Cálculo Diferencial' },
  { nombre:'POO', estado:'Disponible', cat:'Estructuras de Datos' },
  { nombre:'Estática', estado:'Disponible', cat:'Física I' },
  { nombre:'Bases de datos', estado:'Disponible', cat:'Estructuras de Datos' },
  { nombre:'Algoritmos', estado:'Disponible', cat:'Estructuras de Datos' },
  { nombre:'Matematicas superiores', estado:'Disponible', cat:'Álgebra Lineal' },
  { nombre:'Estadística', estado:'Disponible', cat:'Finanzas Corporativas' },
  { nombre:'Ecuaciones Diferenciales', estado:'Disponible', cat:'Cálculo Diferencial' },
];

let catActiva = 'Todas las materias';

const chipsEl = document.getElementById('chips');
categorias.forEach(c => {
  const btn = document.createElement('button');
  btn.className = 'chip' + (c === catActiva ? ' activa' : '');
  btn.textContent = c;
  btn.onclick = () => {
    catActiva = c;
    chipsEl.querySelectorAll('.chip').forEach((b, i) => {
      b.className = 'chip' + (categorias[i] === catActiva ? ' activa' : '');
    });
    filtrar();
  };
  chipsEl.appendChild(btn);
});

function filtrar() {
  const q = document.getElementById('busqueda').value.toLowerCase();
  const res = materias.filter(m =>
    m.nombre.toLowerCase().includes(q) &&
    (catActiva === 'Todas las materias' || m.cat === catActiva)
  );
  document.getElementById('contador').textContent = res.length + ' materias disponibles';
  document.getElementById('grid').innerHTML = res.map(m => `
    <div class="card">
      <h3>${m.nombre}</h3>
      <p class="estado">${m.estado}</p>
      <button class="btn-ver" onclick="abrirCalendario('${m.nombre}')">Ver materia</button>
    </div>
  `).join('');
}

filtrar();

/* ══════════════════════ CALENDARIO ══════════════════════ */

const HORARIOS = ['10:30 AM','12:30 PM','01:30 PM','02:30 PM','03:30 PM','04:30 PM'];
const MESES    = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

let calYear  = 0;
let calMonth = 0;
let calDias  = [];
let calHora  = null;

function abrirCalendario(nombre) {
  const hoy = new Date();
  calYear  = hoy.getFullYear();
  calMonth = hoy.getMonth();
  calDias  = [];
  calHora  = null;
  document.getElementById('modal-materia-nombre').textContent = nombre;
  renderCalendario();
  document.getElementById('modal-calendario').style.display = 'flex';
}

function cerrarCalendario() {
  document.getElementById('modal-calendario').style.display = 'none';
}

function cambiarMes(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth <  0) { calMonth = 11; calYear--; }
  calDias = [];
  renderCalendario();
}

function renderCalendario() {
  document.getElementById('cal-mes-label').textContent = MESES[calMonth] + ' ' + calYear;

  const hoy       = new Date();
  const primerDia = new Date(calYear, calMonth, 1).getDay();
  const diasEnMes = new Date(calYear, calMonth + 1, 0).getDate();
  const grid      = document.getElementById('cal-grid');

  let html = '';
  for (let i = 0; i < primerDia; i++) {
    html += '<span class="cal-dia vacio"></span>';
  }
  for (let d = 1; d <= diasEnMes; d++) {
    const fecha  = new Date(calYear, calMonth, d);
    const pasado = fecha < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const sel    = calDias.includes(d);
    const clases = 'cal-dia' + (pasado ? ' pasado' : '') + (sel ? ' sel' : '');
    const click  = pasado ? '' : `onclick="toggleDia(${d})"`;
    html += `<span class="${clases}" ${click}>${d}</span>`;
  }
  grid.innerHTML = html;

  document.getElementById('modal-horarios').innerHTML = HORARIOS.map(h => {
    const activo = calHora === h;
    return `<button class="hora-btn ${activo ? 'hora-activa' : ''}" onclick="toggleHora('${h}')">
      <span>${activo ? '✓' : '○'}</span> ${h}
    </button>`;
  }).join('');
}

function toggleDia(d) {
  const idx = calDias.indexOf(d);
  if (idx === -1) calDias.push(d);
  else calDias.splice(idx, 1);
  renderCalendario();
}

function toggleHora(h) {
  calHora = calHora === h ? null : h;
  renderCalendario();
}

function registrarme() {
  if (calDias.length === 0 || !calHora) {
    const toast = document.getElementById('toast-error');
    toast.classList.add('visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('visible'), 3000);
    return;
  }
  cerrarCalendario();
  document.getElementById('modal-exito').style.display = 'flex';
}