// ══════════════════════════════════════════════
// js/app.js
// Punto de entrada — inicialización de la app
// ══════════════════════════════════════════════

function init() {
  const today = new Date();
  const pad   = n => String(n).padStart(2, '0');

  // Badge del header
  document.getElementById('todayBadge').textContent =
    `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`;

  // REU = hoy
  document.getElementById('repDateREU').value =
    `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  // VIS = ayer (retroceder 1 día, saltando fin de semana)
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  // Si ayer fue domingo, ir al viernes
  if (yesterday.getDay() === 0) yesterday.setDate(yesterday.getDate() - 2);
  // Si ayer fue sábado, ir al viernes
  if (yesterday.getDay() === 6) yesterday.setDate(yesterday.getDate() - 1);

  document.getElementById('repDateVIS').value =
    `${yesterday.getFullYear()}-${pad(yesterday.getMonth() + 1)}-${pad(yesterday.getDate())}`;

  buildAbsGrid();
  initFileDropZones();
}

document.addEventListener('DOMContentLoaded', init);