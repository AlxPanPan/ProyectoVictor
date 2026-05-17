/**
 * sidebar-admin.js — Sidebar del rol Administrador.
 * Compatible con sidebar.js (usa window.SB_CONFIG + window.SB).
 * Debe cargarse ANTES que sidebar.js en el HTML.
 */

// 1. Declarar la configuración que sidebar.js leerá al inicializarse
window.SB_CONFIG = {
  rol: 'admin',
  logoSrc: 'assets/img/a.png',
  items: [
    { id: 'inicio',   icon: '🏠', label: 'Inicio'   },
    { id: 'alumnos',  icon: '🎓', label: 'Alumnos'  },
    { id: 'tutores',  icon: '👨‍🏫', label: 'Tutores'  },
    { id: 'materias', icon: '📚', label: 'Materias' },
    { id: 'perfil',   icon: '👤', label: 'Perfil'   },
    { id: 'salir',    icon: '🚪', label: 'Salir', divider: true },
  ],
};

// 2. Sobrescribir SB.navegar para ejecutar las acciones del Admin
//    Se hace en DOMContentLoaded para asegurar que sidebar.js ya corrió.
document.addEventListener('DOMContentLoaded', () => {
  if (!window.SB) {
    console.error('sidebar-admin.js: window.SB no está definido. Verifica que sidebar.js se cargó correctamente.');
    return;
  }

  // Guardar la función original por si se necesita
  const _navegarOriginal = window.SB.navegar;

  window.SB.navegar = function (id) {
    // Cerrar sidebar visualmente (reutiliza la lógica original)
    _navegarOriginal.call(window.SB, id);

    // Ejecutar la acción del Admin según el id
    switch (id) {
      case 'inicio':   Admin.navInicio();   break;
      case 'alumnos':  Admin.navAlumnos();  break;
      case 'tutores':  Admin.navTutores();  break;
      case 'materias': Admin.navMaterias(); break;
      case 'perfil':   Admin.navPerfil();   break;
      case 'salir':    Admin.navSalir();    break;
    }
  };
});