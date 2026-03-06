// ══════════════════════════════════════════════
// js/app.js
// Punto de entrada — inicialización de la app
// Se ejecuta cuando carga la página
// ══════════════════════════════════════════════


/**
 * Inicialización principal
 */
function init() {
  // Mostrar la fecha de hoy en el badge del header
  const today = new Date();
  const pad   = n => String(n).padStart(2, '0');
  document.getElementById('todayBadge').textContent =
    `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`;

  // Pre-llenar la fecha del reporte con hoy
  document.getElementById('repDate').value =
    `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  // Construir grid de ausencias
  buildAbsGrid();

  // Activar drag & drop en las zonas de carga
  initFileDropZones();
}

// Arrancar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
