/* ══════════════════════════════════════════════════════════════════════════════
   dashboard.js  —  Lógica del panel Administrador (compartido con Coordi)
   Requiere: sidebar.js  +  sidebar-admin.js  (o sidebar-coordi.js)
══════════════════════════════════════════════════════════════════════════════ */

// ── Datos simulados ─────────────────────────────────────────────────────────────
let adminAlumnos = [
  { id:1, nombre:'Angela Huerta',   email:'angela.huerta@iest.edu.mx',   idIest:'20741', carrera:'Ing. en Sistemas y Negocios Digitales', semestre:'4', plan:'2020', estatus:'Activo',   avatar:'AH', color:'#bdc3c7', creado: new Date('2023-01-15') },
  { id:2, nombre:'Jorge Ramirez',   email:'jorge.ramirez@iest.edu.mx',   idIest:'21469', carrera:'Ing. en Sistemas y Negocios Digitales', semestre:'6', plan:'2020', estatus:'Activo',   avatar:'JR', color:'#2980b9', creado: new Date('2023-03-10') },
  { id:3, nombre:'Andrea Lara',     email:'andrea.lara@iest.edu.mx',     idIest:'20627', carrera:'Ing. en Sistemas y Negocios Digitales', semestre:'5', plan:'2020', estatus:'Activo',   avatar:'AL', color:'#8e44ad', creado: new Date('2023-02-20') },
  { id:4, nombre:'Carlos Mendez',   email:'carlos.mendez@iest.edu.mx',   idIest:'21100', carrera:'Ingeniería Industrial',                 semestre:'3', plan:'2021', estatus:'Inactivo', avatar:'CM', color:'#27ae60', creado: new Date('2022-08-01') },
  { id:5, nombre:'Sofia Torres',    email:'sofia.torres@iest.edu.mx',    idIest:'20988', carrera:'Ingeniería Biomédica',                  semestre:'7', plan:'2019', estatus:'Activo',   avatar:'ST', color:'#e67e22', creado: new Date('2021-09-05') },
  { id:6, nombre:'Luis Garza',      email:'luis.garza@iest.edu.mx',      idIest:'22001', carrera:'Ingeniería en Sistemas y Negocios Digitales', semestre:'2', plan:'2022', estatus:'Activo', avatar:'LG', color:'#c0392b', creado: new Date('2024-01-08') },
];

let adminTutores = [
  { id:1, nombre:'Mtro. Alexandro Barrón',  email:'alexandro@iest.edu.mx',  idIest:'T-001', area:'División Ciencias Exactas',    avatar:'AB', color:'#2980b9', creado: new Date('2022-01-10') },
  { id:2, nombre:'Mtro. Victor Asa',        email:'victor@iest.edu.mx',     idIest:'T-002', area:'División Ingeniería',           avatar:'VA', color:'#27ae60', creado: new Date('2022-03-15') },
  { id:3, nombre:'Mtro. Sergio Pac',        email:'sergio@iest.edu.mx',     idIest:'T-003', area:'División Ciencias de la Salud', avatar:'SP', color:'#e67e22', creado: new Date('2022-06-20') },
  { id:4, nombre:'Mtra. Claudia Perez',     email:'claudia.perez@iest.edu.mx', idIest:'T-004', area:'División Ciencias de la Salud', avatar:'CP', color:'#8e44ad', creado: new Date('2023-01-05') },
  { id:5, nombre:'Dr. Mario Fuentes',       email:'mario.fuentes@iest.edu.mx', idIest:'T-005', area:'División Humanidades',       avatar:'MF', color:'#c0392b', creado: new Date('2023-04-18') },
];

let adminMaterias = [
  { id:1, nombre:'Antropología Fundamental', codigo:'HUM-1001', creditos:6, bloque:'BÁSICO',       creado: new Date('2021-11-30') },
  { id:2, nombre:'Cálculo Integral',         codigo:'MAT-2002', creditos:8, bloque:'BÁSICO',       creado: new Date('2021-12-24') },
  { id:3, nombre:'Inglés V',                 codigo:'ING-3005', creditos:4, bloque:'INTERMEDIO',   creado: new Date('2022-10-24') },
  { id:4, nombre:'Estructura de Datos',      codigo:'SIS-2201', creditos:7, bloque:'PROFESIONAL',  creado: new Date('2022-11-24') },
  { id:5, nombre:'Bases de Datos',           codigo:'SIS-2403', creditos:7, bloque:'PROFESIONAL',  creado: new Date('2022-11-24') },
  { id:6, nombre:'Calidad de Software',      codigo:'SIS-4402', creditos:6, bloque:'PROFESIONAL',  creado: new Date('2022-11-24') },
];

let adminData = {
  nombre: 'Roberto Sánchez', email: 'roberto.sanchez@iest.edu.mx',
  id: 'ADM-001', telefono: '8331234567', departamento: 'Coordinación Académica',
  avatar: 'RS', color: '#E85D04',
};

// ── Vistas disponibles ─────────────────────────────────────────────────────────
const ADMIN_VISTAS = ['vista-admin-alumnos','vista-admin-tutores','vista-admin-materias','vista-admin-perfil'];

// ── Namespace Admin (referenciado por sidebar-admin.js) ────────────────────────
const Admin = {

  // ── Navegación ───────────────────────────────────────────────────────────────
  navInicio()  { _adminMostrar('main'); },
  navAlumnos() { _adminMostrar('vista-admin-alumnos');  _renderAlumnos(); },
  navTutores() { _adminMostrar('vista-admin-tutores');  _renderTutores(); },
  navMaterias(){ _adminMostrar('vista-admin-materias'); _renderMaterias(); },
  navPerfil()  { _adminMostrar('vista-admin-perfil');   _renderPerfilAdmin(); },
};

function _adminMostrar(id) {
  document.querySelector('main').style.display = (id === 'main') ? 'flex' : 'none';
  ADMIN_VISTAS.forEach(v => {
    document.getElementById(v).style.display = (v === id) ? 'block' : 'none';
  });
  // Ocultar siempre el perfil de alumno inyectado por sidebar.js
  const perfilAlumno = document.getElementById('vista-perfil-alumno');
  if (perfilAlumno) perfilAlumno.style.display = 'none';
}

// ══════════════════════════════════════════════════════════════════════════════
// VISTA: ALUMNOS
// ══════════════════════════════════════════════════════════════════════════════
let alumnosBusq = '', alumnosOrden = 'fecha-desc';

function _renderAlumnos() {
  let lista = [...adminAlumnos];

  // Filtro búsqueda
  if (alumnosBusq) lista = lista.filter(a =>
    a.nombre.toLowerCase().includes(alumnosBusq) ||
    a.idIest.toLowerCase().includes(alumnosBusq)
  );

  // Orden
  lista.sort((a, b) => alumnosOrden === 'fecha-desc'
    ? b.creado - a.creado
    : alumnosOrden === 'fecha-asc'
    ? a.creado - b.creado
    : a.nombre.localeCompare(b.nombre)
  );

  document.getElementById('admin-alumnos-total').textContent = `Total: ${adminAlumnos.length} Alumnos`;
  document.getElementById('admin-alumnos-lista').innerHTML = lista.map(a => `
    <tr class="ad-row">
      <td><div class="ad-av" style="background:${a.color}">${a.avatar}</div></td>
      <td class="ad-nombre">${a.nombre}</td>
      <td class="ad-sub">${a.email}</td>
      <td class="ad-sub">${a.idIest}</td>
      <td class="ad-sub ad-carrera">${a.carrera}</td>
      <td>
        <div class="ad-acciones">
          <button class="ad-btn-edit" onclick="editarAlumno(${a.id})" title="Editar">✏️</button>
          <button class="ad-btn-del"  onclick="eliminarAlumno(${a.id})" title="Eliminar">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}

function buscarAlumno(q) { alumnosBusq = q.toLowerCase(); _renderAlumnos(); }

function ordenarAlumnos() {
  const ciclo = { 'fecha-desc':'fecha-asc', 'fecha-asc':'az', 'az':'fecha-desc' };
  const label  = { 'fecha-desc':'Fecha ↓', 'fecha-asc':'Fecha ↑', 'az':'A–Z' };
  alumnosOrden = ciclo[alumnosOrden];
  document.getElementById('btn-orden-alumnos').textContent = `Ordenar: ${label[alumnosOrden]} ⌄`;
  _renderAlumnos();
}

function filtrarAlumnos() {
  // Placeholder — podrías abrir un panel de filtros avanzados
  alert('Panel de filtros: próximamente.');
}

// Agregar alumno
function abrirModalAlumno() {
  document.getElementById('modal-add-alumno').style.display = 'flex';
  document.getElementById('form-add-alumno').reset();
}
function cerrarModalAlumno() { document.getElementById('modal-add-alumno').style.display = 'none'; }

function guardarNuevoAlumno() {
  const nombres   = document.getElementById('an-nombres').value.trim();
  const apellidos = document.getElementById('an-apellidos').value.trim();
  const email     = document.getElementById('an-email').value.trim();
  const idIest    = document.getElementById('an-id').value.trim();
  const carrera   = document.getElementById('an-carrera').value.trim();
  const semestre  = document.getElementById('an-semestre').value.trim();
  const plan      = document.getElementById('an-plan').value.trim();
  const estatus   = document.getElementById('an-estatus').value.trim() || 'Activo';

  if (!nombres || !email || !idIest) {
    _adminToast('Por favor completa los campos obligatorios.', 'error'); return;
  }

  const initials = (nombres[0]||'') + (apellidos[0]||'');
  const colors = ['#2980b9','#8e44ad','#27ae60','#e67e22','#c0392b','#16a085'];
  adminAlumnos.unshift({
    id: Date.now(), nombre: `${nombres} ${apellidos}`, email, idIest,
    carrera: carrera || 'Sin especificar', semestre, plan, estatus,
    avatar: initials.toUpperCase(), color: colors[Math.floor(Math.random()*colors.length)],
    creado: new Date(),
  });

  cerrarModalAlumno();
  _renderAlumnos();
  _adminModalOk('modal-ok-alumno');
}

// Editar alumno
function editarAlumno(id) {
  const a = adminAlumnos.find(x => x.id === id);
  if (!a) return;
  const partes = a.nombre.split(' ');
  document.getElementById('an-nombres').value   = partes[0] || '';
  document.getElementById('an-apellidos').value = partes.slice(1).join(' ');
  document.getElementById('an-email').value     = a.email;
  document.getElementById('an-id').value        = a.idIest;
  document.getElementById('an-carrera').value   = a.carrera;
  document.getElementById('an-semestre').value  = a.semestre;
  document.getElementById('an-plan').value      = a.plan;
  document.getElementById('an-estatus').value   = a.estatus;

  // Cambiar el botón Guardar para que actualice en vez de crear
  const btn = document.getElementById('btn-guardar-alumno');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    a.nombre   = `${document.getElementById('an-nombres').value} ${document.getElementById('an-apellidos').value}`.trim();
    a.email    = document.getElementById('an-email').value;
    a.idIest   = document.getElementById('an-id').value;
    a.carrera  = document.getElementById('an-carrera').value;
    a.semestre = document.getElementById('an-semestre').value;
    a.plan     = document.getElementById('an-plan').value;
    a.estatus  = document.getElementById('an-estatus').value;
    cerrarModalAlumno();
    btn.textContent = 'Guardar'; btn.onclick = guardarNuevoAlumno;
    _renderAlumnos();
    _adminModalOk('modal-ok-alumno', 'Alumno actualizado exitosamente');
  };
  document.getElementById('modal-add-alumno').style.display = 'flex';
}

// Eliminar alumno
function eliminarAlumno(id) {
  _adminConfirmar('¿Eliminar este alumno?', () => {
    adminAlumnos = adminAlumnos.filter(a => a.id !== id);
    _renderAlumnos();
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// VISTA: TUTORES
// ══════════════════════════════════════════════════════════════════════════════
let tutoresBusq = '', tutoresOrden = 'fecha-desc';

function _renderTutores() {
  let lista = [...adminTutores];
  if (tutoresBusq) lista = lista.filter(t =>
    t.nombre.toLowerCase().includes(tutoresBusq) ||
    t.idIest.toLowerCase().includes(tutoresBusq)
  );
  lista.sort((a, b) => tutoresOrden === 'fecha-desc'
    ? b.creado - a.creado
    : tutoresOrden === 'fecha-asc'
    ? a.creado - b.creado
    : a.nombre.localeCompare(b.nombre)
  );
  document.getElementById('admin-tutores-total').textContent = `Total: ${adminTutores.length} Tutores`;
  document.getElementById('admin-tutores-lista').innerHTML = lista.map(t => `
    <tr class="ad-row">
      <td><div class="ad-av" style="background:${t.color}">${t.avatar}</div></td>
      <td class="ad-nombre">${t.nombre}</td>
      <td class="ad-sub">${t.email}</td>
      <td class="ad-sub">${t.idIest}</td>
      <td class="ad-sub">${t.area}</td>
      <td>
        <div class="ad-acciones">
          <button class="ad-btn-edit" onclick="editarTutor(${t.id})" title="Editar">✏️</button>
          <button class="ad-btn-del"  onclick="eliminarTutor(${t.id})" title="Eliminar">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}

function buscarTutor(q)  { tutoresBusq = q.toLowerCase(); _renderTutores(); }

function ordenarTutores() {
  const ciclo = { 'fecha-desc':'fecha-asc', 'fecha-asc':'az', 'az':'fecha-desc' };
  const label  = { 'fecha-desc':'Fecha ↓', 'fecha-asc':'Fecha ↑', 'az':'A–Z' };
  tutoresOrden = ciclo[tutoresOrden];
  document.getElementById('btn-orden-tutores').textContent = `Ordenar: ${label[tutoresOrden]} ⌄`;
  _renderTutores();
}

function filtrarTutores() { alert('Panel de filtros: próximamente.'); }

function abrirModalTutor() {
  document.getElementById('modal-add-tutor').style.display = 'flex';
  document.getElementById('form-add-tutor').reset();
  const btn = document.getElementById('btn-guardar-tutor');
  btn.textContent = 'Guardar'; btn.onclick = guardarNuevoTutor;
}
function cerrarModalTutor() { document.getElementById('modal-add-tutor').style.display = 'none'; }

function guardarNuevoTutor() {
  const nombres   = document.getElementById('tn-nombres').value.trim();
  const apellidos = document.getElementById('tn-apellidos').value.trim();
  const email     = document.getElementById('tn-email').value.trim();
  const idIest    = document.getElementById('tn-id').value.trim();
  const area      = document.getElementById('tn-area').value.trim();
  if (!nombres || !email || !idIest) { _adminToast('Completa los campos obligatorios.','error'); return; }
  const colors = ['#2980b9','#8e44ad','#27ae60','#e67e22','#c0392b','#16a085'];
  adminTutores.unshift({
    id: Date.now(), nombre: `${nombres} ${apellidos}`.trim(), email, idIest,
    area: area || 'Sin especificar',
    avatar: ((nombres[0]||'')+(apellidos[0]||'')).toUpperCase(),
    color: colors[Math.floor(Math.random()*colors.length)], creado: new Date(),
  });
  cerrarModalTutor(); _renderTutores(); _adminModalOk('modal-ok-tutor');
}

function editarTutor(id) {
  const t = adminTutores.find(x => x.id === id); if (!t) return;
  const partes = t.nombre.split(' ');
  document.getElementById('tn-nombres').value   = partes[0] || '';
  document.getElementById('tn-apellidos').value = partes.slice(1).join(' ');
  document.getElementById('tn-email').value     = t.email;
  document.getElementById('tn-id').value        = t.idIest;
  document.getElementById('tn-area').value      = t.area;
  const btn = document.getElementById('btn-guardar-tutor');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    t.nombre = `${document.getElementById('tn-nombres').value} ${document.getElementById('tn-apellidos').value}`.trim();
    t.email  = document.getElementById('tn-email').value;
    t.idIest = document.getElementById('tn-id').value;
    t.area   = document.getElementById('tn-area').value;
    cerrarModalTutor(); btn.textContent='Guardar'; btn.onclick=guardarNuevoTutor;
    _renderTutores(); _adminModalOk('modal-ok-tutor', 'Tutor actualizado exitosamente');
  };
  document.getElementById('modal-add-tutor').style.display = 'flex';
}

function eliminarTutor(id) {
  _adminConfirmar('¿Eliminar este tutor?', () => {
    adminTutores = adminTutores.filter(t => t.id !== id); _renderTutores();
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// VISTA: MATERIAS
// ══════════════════════════════════════════════════════════════════════════════
let materiasBusq = '', materiasOrden = 'fecha-desc';

function _renderMaterias() {
  let lista = [...adminMaterias];
  if (materiasBusq) lista = lista.filter(m =>
    m.nombre.toLowerCase().includes(materiasBusq) ||
    m.codigo.toLowerCase().includes(materiasBusq)
  );
  lista.sort((a, b) => materiasOrden === 'fecha-desc'
    ? b.creado - a.creado : materiasOrden === 'fecha-asc'
    ? a.creado - b.creado : a.nombre.localeCompare(b.nombre)
  );
  document.getElementById('admin-materias-total').textContent = `Total: ${adminMaterias.length} Materias`;
  document.getElementById('admin-materias-lista').innerHTML = lista.map(m => `
    <tr class="ad-row">
      <td class="ad-nombre">${m.nombre}</td>
      <td class="ad-sub">${m.codigo}</td>
      <td class="ad-sub">${m.creditos}</td>
      <td class="ad-sub">${m.bloque}</td>
      <td>
        <div class="ad-acciones">
          <button class="ad-btn-edit" onclick="editarMateria(${m.id})" title="Editar">✏️</button>
          <button class="ad-btn-del"  onclick="eliminarMateria(${m.id})" title="Eliminar">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}

function buscarMateria(q) { materiasBusq = q.toLowerCase(); _renderMaterias(); }

function ordenarMaterias() {
  const ciclo = { 'fecha-desc':'fecha-asc', 'fecha-asc':'az', 'az':'fecha-desc' };
  const label  = { 'fecha-desc':'Fecha ↓', 'fecha-asc':'Fecha ↑', 'az':'A–Z' };
  materiasOrden = ciclo[materiasOrden];
  document.getElementById('btn-orden-materias').textContent = `Ordenar: ${label[materiasOrden]} ⌄`;
  _renderMaterias();
}

function filtrarMaterias() { alert('Panel de filtros: próximamente.'); }

function abrirModalMateria() {
  document.getElementById('modal-add-materia').style.display = 'flex';
  document.getElementById('form-add-materia').reset();
  const btn = document.getElementById('btn-guardar-materia');
  btn.textContent = 'Guardar'; btn.onclick = guardarNuevaMateria;
}
function cerrarModalMateria() { document.getElementById('modal-add-materia').style.display = 'none'; }

function guardarNuevaMateria() {
  const nombre   = document.getElementById('mn-nombre').value.trim();
  const codigo   = document.getElementById('mn-codigo').value.trim();
  const creditos = document.getElementById('mn-creditos').value.trim();
  const bloque   = document.getElementById('mn-bloque').value.trim();
  if (!nombre) { _adminToast('El nombre de la materia es obligatorio.','error'); return; }
  adminMaterias.unshift({
    id: Date.now(), nombre, codigo: codigo||'—', creditos: creditos||'—',
    bloque: bloque||'—', creado: new Date(),
  });
  cerrarModalMateria(); _renderMaterias(); _adminModalOk('modal-ok-materia');
}

function editarMateria(id) {
  const m = adminMaterias.find(x => x.id === id); if (!m) return;
  document.getElementById('mn-nombre').value   = m.nombre;
  document.getElementById('mn-codigo').value   = m.codigo;
  document.getElementById('mn-creditos').value = m.creditos;
  document.getElementById('mn-bloque').value   = m.bloque;
  const btn = document.getElementById('btn-guardar-materia');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    m.nombre   = document.getElementById('mn-nombre').value.trim();
    m.codigo   = document.getElementById('mn-codigo').value.trim();
    m.creditos = document.getElementById('mn-creditos').value.trim();
    m.bloque   = document.getElementById('mn-bloque').value.trim();
    cerrarModalMateria(); btn.textContent='Guardar'; btn.onclick=guardarNuevaMateria;
    _renderMaterias(); _adminModalOk('modal-ok-materia','Materia actualizada exitosamente');
  };
  document.getElementById('modal-add-materia').style.display = 'flex';
}

function eliminarMateria(id) {
  _adminConfirmar('¿Eliminar esta materia?', () => {
    adminMaterias = adminMaterias.filter(m => m.id !== id); _renderMaterias();
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// VISTA: PERFIL ADMIN
// ══════════════════════════════════════════════════════════════════════════════
function _renderPerfilAdmin() {
  document.getElementById('vista-admin-perfil').innerHTML = `
    <div class="pa-wrap">
      <div class="pa-banner">
        <div class="pa-avatar-grande" style="background:${adminData.color}">${adminData.avatar}</div>
        <p class="pa-rol-label">Administrador</p>
        <button class="btn-editar-perfil" onclick="_adminActivarEdicion()">Editar Perfil</button>
      </div>
      <div class="pa-form-grid" id="pa-form-admin">
        ${_adminCampo('Nombre completo','adm-nombre',adminData.nombre)}
        ${_adminCampo('Correo','adm-email',adminData.email)}
        ${_adminCampo('ID Admin','adm-id',adminData.id)}
        ${_adminCampo('Teléfono','adm-tel',adminData.telefono)}
        ${_adminCampo('Departamento','adm-dept',adminData.departamento)}
      </div>
      <div id="adm-guardar-wrap" style="display:none;justify-content:center;margin-top:20px;">
        <button class="btn-guardar-perfil" onclick="_adminGuardarPerfil()">Guardar cambios</button>
      </div>
    </div>`;
}

function _adminCampo(label, id, val) {
  return `<div class="pa-campo-form">
    <label class="pa-campo-label">${label}</label>
    <input class="pa-campo-input" id="${id}" value="${val}" readonly />
  </div>`;
}

function _adminActivarEdicion() {
  document.querySelectorAll('#vista-admin-perfil .pa-campo-input').forEach(i => {
    i.removeAttribute('readonly'); i.classList.add('editable');
  });
  document.getElementById('adm-guardar-wrap').style.display = 'flex';
}

function _adminGuardarPerfil() {
  adminData.nombre       = document.getElementById('adm-nombre').value;
  adminData.email        = document.getElementById('adm-email').value;
  adminData.id           = document.getElementById('adm-id').value;
  adminData.telefono     = document.getElementById('adm-tel').value;
  adminData.departamento = document.getElementById('adm-dept').value;
  document.querySelectorAll('#vista-admin-perfil .pa-campo-input').forEach(i => {
    i.setAttribute('readonly', true); i.classList.remove('editable');
  });
  document.getElementById('adm-guardar-wrap').style.display = 'none';
  _adminModalOk('modal-ok-perfil-admin', 'Perfil actualizado exitosamente');
}

// ══════════════════════════════════════════════════════════════════════════════
// UTILIDADES COMPARTIDAS
// ══════════════════════════════════════════════════════════════════════════════
let _confirmarCallback = null;

function _adminConfirmar(msg, cb) {
  _confirmarCallback = cb;
  document.getElementById('admin-confirm-msg').textContent = msg;
  document.getElementById('modal-admin-confirm').style.display = 'flex';
}
function _adminConfirmarSi()  {
  document.getElementById('modal-admin-confirm').style.display = 'none';
  if (_confirmarCallback) { _confirmarCallback(); _confirmarCallback = null; }
}
function _adminConfirmarNo()  { document.getElementById('modal-admin-confirm').style.display = 'none'; _confirmarCallback = null; }

function _adminModalOk(id, msg) {
  const el = document.getElementById(id);
  if (msg) { const t = el.querySelector('.admin-ok-msg'); if (t) t.textContent = msg; }
  el.style.display = 'flex';
}
function cerrarAdminOk(id) { document.getElementById(id).style.display = 'none'; }

function _adminToast(msg, tipo = 'error') {
  const t = document.getElementById('admin-toast');
  t.textContent = msg; t.className = 'toast-msg toast-' + tipo + ' visible';
  setTimeout(() => t.classList.remove('visible'), 3500);
}
// ══════════════════════════════════════════════════════════════════════════════
// ROL: COORDINADOR
// ══════════════════════════════════════════════════════════════════════════════

// Datos de coordinador (reutiliza adminAlumnos, adminTutores, adminMaterias)
let coordiData = {
  nombre: 'Laura González', email: 'laura.gonzalez@iest.edu.mx',
  id: 'CRD-001', telefono: '8339876543', departamento: 'Coordinación Académica',
  avatar: 'LG', color: '#E85D04',
};

// Datos simulados de asesorías para coordi
let coordiAsesorias = [
  { id:1, tutor:'Mtro. Alexandro Barrón', email:'alexandro.barron@iest.edu.mx', fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'completado',  avatar:'AB', color:'#2980b9' },
  { id:2, tutor:'Mtro. Victor Asa',       email:'victor.asa@iest.edu.mx',       fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'cancelado',   avatar:'VA', color:'#27ae60' },
  { id:3, tutor:'Mtro. Sergio Pac',       email:'sergio.pac@iest.edu.mx',       fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'en-progreso', avatar:'SP', color:'#e67e22' },
  { id:4, tutor:'Mtra. Claudia Perez',    email:'claudia.perez@iest.edu.mx',    fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'completado',  avatar:'CP', color:'#8e44ad' },
  { id:5, tutor:'Dr. Mario Fuentes',      email:'mario.fuentes@iest.edu.mx',    fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'cancelado',   avatar:'MF', color:'#c0392b' },
  { id:6, tutor:'Mtro. Alexandro Barrón', email:'alexandro.barron@iest.edu.mx', fecha:'Nov 17, 10:00 AM', materia:'Matemáticas', estado:'en-progreso', avatar:'AB', color:'#2980b9' },
];

const COORDI_VISTAS = ['vista-coordi-alumnos','vista-coordi-tutores','vista-coordi-materias','vista-coordi-perfil','vista-coordi-asesorias'];

let coordiAlumnos = [...adminAlumnos.map(a => ({...a}))];
let coordiTutores = [...adminTutores.map(t => ({...t}))];
let coordiMaterias = [...adminMaterias.map(m => ({...m}))];

const Coordi = {
  navInicio()    { _coordiMostrar('main'); },
  navAlumnos()   { _coordiMostrar('vista-coordi-alumnos');   _renderCoordiAlumnos(); },
  navTutores()   { _coordiMostrar('vista-coordi-tutores');   _renderCoordiTutores(); },
  navMaterias()  { _coordiMostrar('vista-coordi-materias');  _renderCoordiMaterias(); },
  navPerfil()    { _coordiMostrar('vista-coordi-perfil');    _renderPerfilCoordi(); },
  navAsesorias() { _coordiMostrar('vista-coordi-asesorias'); _renderCoordiAsesorias(); },
  navSalir()     { window.location.href = 'login.html'; },
};

function _coordiMostrar(id) {
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.style.display = (id === 'main') ? 'flex' : 'none';
  COORDI_VISTAS.forEach(v => {
    const el = document.getElementById(v);
    if (el) el.style.display = (v === id) ? 'block' : 'none';
  });
  const perfilAlumno = document.getElementById('vista-perfil-alumno');
  if (perfilAlumno) perfilAlumno.style.display = 'none';
}

// ── Alumnos Coordi ────────────────────────────────────────────────────────────
let coordiAlumnosBusq = '', coordiAlumnosOrden = 'fecha-desc';

function _renderCoordiAlumnos() {
  let lista = [...coordiAlumnos];
  if (coordiAlumnosBusq) lista = lista.filter(a =>
    a.nombre.toLowerCase().includes(coordiAlumnosBusq) || a.idIest.toLowerCase().includes(coordiAlumnosBusq)
  );
  lista.sort((a, b) => coordiAlumnosOrden === 'fecha-desc' ? b.creado - a.creado
    : coordiAlumnosOrden === 'fecha-asc' ? a.creado - b.creado : a.nombre.localeCompare(b.nombre));
  document.getElementById('coordi-alumnos-total').textContent = `Total: ${coordiAlumnos.length} Alumnos`;
  document.getElementById('coordi-alumnos-lista').innerHTML = lista.map(a => `
    <tr class="ad-row">
      <td><div class="ad-av" style="background:${a.color}">${a.avatar}</div></td>
      <td class="ad-nombre">${a.nombre}</td>
      <td class="ad-sub">${a.email}</td>
      <td class="ad-sub">${a.idIest}</td>
      <td class="ad-sub ad-carrera">${a.carrera}</td>
      <td><div class="ad-acciones">
        <button class="ad-btn-edit" onclick="coordiEditarAlumno(${a.id})" title="Editar">✏️</button>
        <button class="ad-btn-del"  onclick="coordiEliminarAlumno(${a.id})" title="Eliminar">🗑️</button>
      </div></td>
    </tr>`).join('');
}

function coordiBuscarAlumno(q)  { coordiAlumnosBusq = q.toLowerCase(); _renderCoordiAlumnos(); }
function coordiOrdenarAlumnos() {
  const ciclo = { 'fecha-desc':'fecha-asc','fecha-asc':'az','az':'fecha-desc' };
  const label  = { 'fecha-desc':'Fecha ↓','fecha-asc':'Fecha ↑','az':'A–Z' };
  coordiAlumnosOrden = ciclo[coordiAlumnosOrden];
  document.getElementById('btn-coordi-orden-alumnos').textContent = `Ordenar: ${label[coordiAlumnosOrden]} ⌄`;
  _renderCoordiAlumnos();
}
function coordiAbrirModalAlumno() {
  document.getElementById('modal-coordi-add-alumno').style.display = 'flex';
  document.getElementById('form-coordi-add-alumno').reset();
}
function coordiCerrarModalAlumno() { document.getElementById('modal-coordi-add-alumno').style.display = 'none'; }
function coordiGuardarAlumno() {
  const nombres   = document.getElementById('can-nombres').value.trim();
  const apellidos = document.getElementById('can-apellidos').value.trim();
  const email     = document.getElementById('can-email').value.trim();
  const idIest    = document.getElementById('can-id').value.trim();
  const carrera   = document.getElementById('can-carrera').value.trim();
  const semestre  = document.getElementById('can-semestre').value.trim();
  const plan      = document.getElementById('can-plan').value.trim();
  const estatus   = document.getElementById('can-estatus').value.trim() || 'Activo';
  if (!nombres || !email || !idIest) { _coordiToast('Completa los campos obligatorios.', 'error'); return; }
  const colors = ['#2980b9','#8e44ad','#27ae60','#e67e22','#c0392b'];
  coordiAlumnos.unshift({ id:Date.now(), nombre:`${nombres} ${apellidos}`, email, idIest,
    carrera:carrera||'Sin especificar', semestre, plan, estatus,
    avatar:(nombres[0]+(apellidos[0]||'')).toUpperCase(),
    color:colors[Math.floor(Math.random()*colors.length)], creado:new Date() });
  coordiCerrarModalAlumno(); _renderCoordiAlumnos();
  _coordiModalOk('modal-coordi-ok-alumno');
}
function coordiEditarAlumno(id) {
  const a = coordiAlumnos.find(x => x.id === id); if (!a) return;
  const [n,...ap] = a.nombre.split(' ');
  document.getElementById('can-nombres').value   = n;
  document.getElementById('can-apellidos').value = ap.join(' ');
  document.getElementById('can-email').value     = a.email;
  document.getElementById('can-id').value        = a.idIest;
  document.getElementById('can-carrera').value   = a.carrera;
  document.getElementById('can-semestre').value  = a.semestre;
  document.getElementById('can-plan').value      = a.plan;
  document.getElementById('can-estatus').value   = a.estatus;
  const btn = document.getElementById('btn-coordi-guardar-alumno');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    a.nombre = `${document.getElementById('can-nombres').value.trim()} ${document.getElementById('can-apellidos').value.trim()}`;
    a.email = document.getElementById('can-email').value.trim();
    a.idIest = document.getElementById('can-id').value.trim();
    a.carrera = document.getElementById('can-carrera').value.trim();
    a.semestre = document.getElementById('can-semestre').value.trim();
    a.plan = document.getElementById('can-plan').value.trim();
    a.estatus = document.getElementById('can-estatus').value.trim();
    coordiCerrarModalAlumno(); btn.textContent='Guardar'; btn.onclick=coordiGuardarAlumno;
    _renderCoordiAlumnos(); _coordiModalOk('modal-coordi-ok-alumno','Alumno actualizado exitosamente');
  };
  document.getElementById('modal-coordi-add-alumno').style.display = 'flex';
}
function coordiEliminarAlumno(id) {
  _coordiConfirmar('¿Eliminar este alumno?', () => {
    coordiAlumnos = coordiAlumnos.filter(a => a.id !== id); _renderCoordiAlumnos();
  });
}

// ── Tutores Coordi ────────────────────────────────────────────────────────────
let coordiTutoresBusq = '', coordiTutoresOrden = 'fecha-desc';

function _renderCoordiTutores() {
  let lista = [...coordiTutores];
  if (coordiTutoresBusq) lista = lista.filter(t =>
    t.nombre.toLowerCase().includes(coordiTutoresBusq) || t.idIest.toLowerCase().includes(coordiTutoresBusq));
  lista.sort((a, b) => coordiTutoresOrden === 'fecha-desc' ? b.creado - a.creado
    : coordiTutoresOrden === 'fecha-asc' ? a.creado - b.creado : a.nombre.localeCompare(b.nombre));
  document.getElementById('coordi-tutores-total').textContent = `Total: ${coordiTutores.length} Tutores`;
  document.getElementById('coordi-tutores-lista').innerHTML = lista.map(t => `
    <tr class="ad-row">
      <td><div class="ad-av" style="background:${t.color}">${t.avatar}</div></td>
      <td class="ad-nombre">${t.nombre}</td>
      <td class="ad-sub">${t.email}</td>
      <td class="ad-sub">${t.idIest}</td>
      <td class="ad-sub">${t.area}</td>
      <td><div class="ad-acciones">
        <button class="ad-btn-edit" onclick="coordiEditarTutor(${t.id})" title="Editar">✏️</button>
        <button class="ad-btn-del"  onclick="coordiEliminarTutor(${t.id})" title="Eliminar">🗑️</button>
      </div></td>
    </tr>`).join('');
}

function coordiBuscarTutor(q)   { coordiTutoresBusq = q.toLowerCase(); _renderCoordiTutores(); }
function coordiOrdenarTutores() {
  const ciclo = { 'fecha-desc':'fecha-asc','fecha-asc':'az','az':'fecha-desc' };
  const label  = { 'fecha-desc':'Fecha ↓','fecha-asc':'Fecha ↑','az':'A–Z' };
  coordiTutoresOrden = ciclo[coordiTutoresOrden];
  document.getElementById('btn-coordi-orden-tutores').textContent = `Ordenar: ${label[coordiTutoresOrden]} ⌄`;
  _renderCoordiTutores();
}
function coordiAbrirModalTutor()  { document.getElementById('modal-coordi-add-tutor').style.display='flex'; document.getElementById('form-coordi-add-tutor').reset(); }
function coordiCerrarModalTutor() { document.getElementById('modal-coordi-add-tutor').style.display='none'; }
function coordiGuardarTutor() {
  const nombres   = document.getElementById('ctn-nombres').value.trim();
  const apellidos = document.getElementById('ctn-apellidos').value.trim();
  const email     = document.getElementById('ctn-email').value.trim();
  const idIest    = document.getElementById('ctn-id').value.trim();
  const area      = document.getElementById('ctn-area').value.trim();
  if (!nombres || !email || !idIest) { _coordiToast('Completa los campos obligatorios.','error'); return; }
  const colors = ['#2980b9','#8e44ad','#27ae60','#e67e22','#c0392b'];
  coordiTutores.unshift({ id:Date.now(), nombre:`${nombres} ${apellidos}`, email, idIest,
    area:area||'Sin especificar', avatar:(nombres[0]+(apellidos[0]||'')).toUpperCase(),
    color:colors[Math.floor(Math.random()*colors.length)], creado:new Date() });
  coordiCerrarModalTutor(); _renderCoordiTutores(); _coordiModalOk('modal-coordi-ok-tutor');
}
function coordiEditarTutor(id) {
  const t = coordiTutores.find(x => x.id === id); if (!t) return;
  const [n,...ap] = t.nombre.split(' ');
  document.getElementById('ctn-nombres').value   = n;
  document.getElementById('ctn-apellidos').value = ap.join(' ');
  document.getElementById('ctn-email').value     = t.email;
  document.getElementById('ctn-id').value        = t.idIest;
  document.getElementById('ctn-area').value      = t.area;
  const btn = document.getElementById('btn-coordi-guardar-tutor');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    t.nombre = `${document.getElementById('ctn-nombres').value.trim()} ${document.getElementById('ctn-apellidos').value.trim()}`;
    t.email  = document.getElementById('ctn-email').value.trim();
    t.idIest = document.getElementById('ctn-id').value.trim();
    t.area   = document.getElementById('ctn-area').value.trim();
    coordiCerrarModalTutor(); btn.textContent='Guardar'; btn.onclick=coordiGuardarTutor;
    _renderCoordiTutores(); _coordiModalOk('modal-coordi-ok-tutor','Tutor actualizado exitosamente');
  };
  document.getElementById('modal-coordi-add-tutor').style.display='flex';
}
function coordiEliminarTutor(id) {
  _coordiConfirmar('¿Eliminar este tutor?', () => {
    coordiTutores = coordiTutores.filter(t => t.id !== id); _renderCoordiTutores();
  });
}

// ── Materias Coordi ───────────────────────────────────────────────────────────
let coordiMateriasBusq = '', coordiMateriasOrden = 'fecha-desc';

function _renderCoordiMaterias() {
  let lista = [...coordiMaterias];
  if (coordiMateriasBusq) lista = lista.filter(m => m.nombre.toLowerCase().includes(coordiMateriasBusq));
  lista.sort((a, b) => coordiMateriasOrden === 'fecha-desc' ? b.creado - a.creado
    : coordiMateriasOrden === 'fecha-asc' ? a.creado - b.creado : a.nombre.localeCompare(b.nombre));
  document.getElementById('coordi-materias-total').textContent = `Total: ${coordiMaterias.length} Materias`;
  document.getElementById('coordi-materias-lista').innerHTML = lista.map(m => `
    <tr class="ad-row">
      <td class="ad-nombre">${m.nombre}</td>
      <td class="ad-sub">${m.codigo}</td>
      <td class="ad-sub">${m.creditos}</td>
      <td class="ad-sub">${m.bloque}</td>
      <td><div class="ad-acciones">
        <button class="ad-btn-edit" onclick="coordiEditarMateria(${m.id})" title="Editar">✏️</button>
        <button class="ad-btn-del"  onclick="coordiEliminarMateria(${m.id})" title="Eliminar">🗑️</button>
      </div></td>
    </tr>`).join('');
}

function coordiBuscarMateria(q)   { coordiMateriasBusq = q.toLowerCase(); _renderCoordiMaterias(); }
function coordiOrdenarMaterias()  {
  const ciclo = {'fecha-desc':'fecha-asc','fecha-asc':'az','az':'fecha-desc'};
  const label  = {'fecha-desc':'Fecha ↓','fecha-asc':'Fecha ↑','az':'A–Z'};
  coordiMateriasOrden = ciclo[coordiMateriasOrden];
  document.getElementById('btn-coordi-orden-materias').textContent = `Ordenar: ${label[coordiMateriasOrden]} ⌄`;
  _renderCoordiMaterias();
}
function coordiAbrirModalMateria()  { document.getElementById('modal-coordi-add-materia').style.display='flex'; document.getElementById('form-coordi-add-materia').reset(); const b=document.getElementById('btn-coordi-guardar-materia'); b.textContent='Guardar'; b.onclick=coordiGuardarMateria; }
function coordiCerrarModalMateria() { document.getElementById('modal-coordi-add-materia').style.display='none'; }
function coordiGuardarMateria() {
  const nombre = document.getElementById('cmn-nombre').value.trim();
  if (!nombre) { _coordiToast('El nombre es obligatorio.','error'); return; }
  coordiMaterias.unshift({ id:Date.now(), nombre, codigo:document.getElementById('cmn-codigo').value.trim()||'—',
    creditos:document.getElementById('cmn-creditos').value.trim()||'—',
    bloque:document.getElementById('cmn-bloque').value.trim()||'—', creado:new Date() });
  coordiCerrarModalMateria(); _renderCoordiMaterias(); _coordiModalOk('modal-coordi-ok-materia');
}
function coordiEditarMateria(id) {
  const m = coordiMaterias.find(x => x.id === id); if (!m) return;
  document.getElementById('cmn-nombre').value   = m.nombre;
  document.getElementById('cmn-codigo').value   = m.codigo;
  document.getElementById('cmn-creditos').value = m.creditos;
  document.getElementById('cmn-bloque').value   = m.bloque;
  const btn = document.getElementById('btn-coordi-guardar-materia');
  btn.textContent = 'Actualizar';
  btn.onclick = () => {
    m.nombre   = document.getElementById('cmn-nombre').value.trim();
    m.codigo   = document.getElementById('cmn-codigo').value.trim();
    m.creditos = document.getElementById('cmn-creditos').value.trim();
    m.bloque   = document.getElementById('cmn-bloque').value.trim();
    coordiCerrarModalMateria(); btn.textContent='Guardar'; btn.onclick=coordiGuardarMateria;
    _renderCoordiMaterias(); _coordiModalOk('modal-coordi-ok-materia','Materia actualizada exitosamente');
  };
  document.getElementById('modal-coordi-add-materia').style.display='flex';
}
function coordiEliminarMateria(id) {
  _coordiConfirmar('¿Eliminar esta materia?', () => {
    coordiMaterias = coordiMaterias.filter(m => m.id !== id); _renderCoordiMaterias();
  });
}

// ── Estado de Asesorías Coordi ────────────────────────────────────────────────
let coordiAsesoriasBusq = '', coordiAsesoriasOrden = 'fecha-desc';

function _renderCoordiAsesorias() {
  let lista = [...coordiAsesorias];
  if (coordiAsesoriasBusq) lista = lista.filter(a =>
    a.tutor.toLowerCase().includes(coordiAsesoriasBusq) || a.materia.toLowerCase().includes(coordiAsesoriasBusq));
  document.getElementById('coordi-asesorias-total').textContent = `Total: ${coordiAsesorias.length} Tutores`;
  const estadoLabel = { 'completado':'COMPLETADO', 'cancelado':'CANCELADO', 'en-progreso':'EN PROGRESO' };
  document.getElementById('coordi-asesorias-lista').innerHTML = lista.map(a => `
    <tr class="ad-row">
      <td><div class="ad-av" style="background:${a.color}">${a.avatar}</div></td>
      <td class="ad-nombre">${a.tutor}</td>
      <td class="ad-sub">${a.email}</td>
      <td class="ad-sub">${a.fecha}</td>
      <td class="ad-sub">${a.materia}</td>
      <td><span class="badge ${a.estado === 'en-progreso' ? 'progreso' : a.estado}">${estadoLabel[a.estado]}</span></td>
      <td><div class="ad-acciones">
        <button class="ad-btn-edit" title="Editar">✏️</button>
      </div></td>
    </tr>`).join('');
}

function coordiBuscarAsesoria(q) { coordiAsesoriasBusq = q.toLowerCase(); _renderCoordiAsesorias(); }
function coordiOrdenarAsesorias() {
  const ciclo = {'fecha-desc':'fecha-asc','fecha-asc':'az','az':'fecha-desc'};
  const label  = {'fecha-desc':'Fecha Creada','fecha-asc':'Fecha ↑','az':'A–Z'};
  coordiAsesoriasOrden = ciclo[coordiAsesoriasOrden];
  document.getElementById('btn-coordi-orden-asesorias').textContent = `Ordenar: ${label[coordiAsesoriasOrden]} ⌄`;
  _renderCoordiAsesorias();
}

// ── Perfil Coordi ─────────────────────────────────────────────────────────────
function _renderPerfilCoordi() {
  document.getElementById('vista-coordi-perfil').innerHTML = `
    <div class="pa-wrap">
      <div class="pa-banner">
        <div class="pa-avatar-grande" style="background:${coordiData.color}">${coordiData.avatar}</div>
        <p class="pa-rol-label">Coordinador</p>
        <button class="btn-editar-perfil" onclick="_coordiActivarEdicion()">Editar Perfil</button>
      </div>
      <div class="pa-form-grid" id="pa-form-coordi">
        ${_coordiCampo('Nombre completo','crd-nombre',coordiData.nombre)}
        ${_coordiCampo('Correo','crd-email',coordiData.email)}
        ${_coordiCampo('ID Coordinador','crd-id',coordiData.id)}
        ${_coordiCampo('Teléfono','crd-tel',coordiData.telefono)}
        ${_coordiCampo('Departamento','crd-dept',coordiData.departamento)}
      </div>
      <div id="crd-guardar-wrap" style="display:none;justify-content:center;margin-top:20px;">
        <button class="btn-guardar-perfil" onclick="_coordiGuardarPerfil()">Guardar cambios</button>
      </div>
    </div>`;
}
function _coordiCampo(label, id, val) {
  return `<div class="pa-campo-form"><label class="pa-campo-label">${label}</label>
    <input class="pa-campo-input" id="${id}" value="${val}" readonly/></div>`;
}
function _coordiActivarEdicion() {
  document.querySelectorAll('#vista-coordi-perfil .pa-campo-input').forEach(i => { i.removeAttribute('readonly'); i.classList.add('editable'); });
  document.getElementById('crd-guardar-wrap').style.display = 'flex';
}
function _coordiGuardarPerfil() {
  coordiData.nombre       = document.getElementById('crd-nombre').value;
  coordiData.email        = document.getElementById('crd-email').value;
  coordiData.id           = document.getElementById('crd-id').value;
  coordiData.telefono     = document.getElementById('crd-tel').value;
  coordiData.departamento = document.getElementById('crd-dept').value;
  document.querySelectorAll('#vista-coordi-perfil .pa-campo-input').forEach(i => { i.setAttribute('readonly',true); i.classList.remove('editable'); });
  document.getElementById('crd-guardar-wrap').style.display = 'none';
  _coordiModalOk('modal-coordi-ok-perfil','Perfil actualizado exitosamente');
}

// ── Utilidades Coordi ─────────────────────────────────────────────────────────
let _coordiConfirmarCallback = null;

function _coordiConfirmar(msg, cb) {
  _coordiConfirmarCallback = cb;
  document.getElementById('coordi-confirm-msg').textContent = msg;
  document.getElementById('modal-coordi-confirm').style.display = 'flex';
}
function _coordiConfirmarSi() {
  document.getElementById('modal-coordi-confirm').style.display = 'none';
  if (_coordiConfirmarCallback) { _coordiConfirmarCallback(); _coordiConfirmarCallback = null; }
}
function _coordiConfirmarNo() { document.getElementById('modal-coordi-confirm').style.display = 'none'; _coordiConfirmarCallback = null; }

function _coordiModalOk(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  if (msg) { const t = el.querySelector('.admin-ok-msg'); if (t) t.textContent = msg; }
  el.style.display = 'flex';
}
function cerrarCoordiOk(id) { document.getElementById(id).style.display = 'none'; }

function _coordiToast(msg, tipo = 'error') {
  const t = document.getElementById('coordi-toast');
  if (!t) return;
  t.textContent = msg; t.className = 'toast-msg toast-' + tipo + ' visible';
  setTimeout(() => t.classList.remove('visible'), 3500);
}