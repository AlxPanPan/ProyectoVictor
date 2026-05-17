/**
 * sidebar-coordi.js — Sidebar del rol Coordinador.
 * Compatible con sidebar.js (usa window.SB_CONFIG + window.SB).
 * Debe cargarse ANTES que sidebar.js en el HTML.
 */

window.SB_CONFIG = {
  rol: 'coordi',
  logoSrc: 'assets/img/a.png',
  items: [
    { id: 'inicio',     icon: '🏠', label: 'Inicio'              },
    { id: 'alumnos',    icon: '🎓', label: 'Alumnos'             },
    { id: 'tutores',    icon: '👨‍🏫', label: 'Tutores'             },
    { id: 'materias',   icon: '📚', label: 'Materias'            },
    { id: 'perfil',     icon: '👤', label: 'Perfil'              },
    { id: 'asesorias',  icon: '📋', label: 'Estado de asesorías' },
    { id: 'salir',      icon: '🚪', label: 'Salir', divider: true },
  ],
};

document.addEventListener('DOMContentLoaded', () => {
  if (!window.SB) {
    console.error('sidebar-coordi.js: window.SB no definido. Verifica que sidebar.js se cargó correctamente.');
    return;
  }

  const _navegarOriginal = window.SB.navegar;

  window.SB.navegar = function (id) {
    _navegarOriginal.call(window.SB, id);
    switch (id) {
      case 'inicio':    Coordi.navInicio();    break;
      case 'alumnos':   Coordi.navAlumnos();   break;
      case 'tutores':   Coordi.navTutores();   break;
      case 'materias':  Coordi.navMaterias();  break;
      case 'perfil':    Coordi.navPerfil();    break;
      case 'asesorias': Coordi.navAsesorias(); break;
      case 'salir':     Coordi.navSalir();     break;
    }
  };
});