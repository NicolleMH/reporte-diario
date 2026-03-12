// ══════════════════════════════════════════════
// js/absences.js
// Manejo del grid de ausencias / novedades
// ══════════════════════════════════════════════

const ABSENCE_TYPES = [
  'Incapacidad',
  'Viaje',
  'Día libre',
  'Vacaciones',
  'Otro',
];

/**
 * Tipos donde la persona SÍ trabaja y SUS VISITAS CUENTAN,
 * pero se excluye del reporte de REU y no suma como día ausente
 * en el promedio mensual.
 */
const WORKING_ABSENCES = new Set(['Viaje']);

/**
 * Construye el grid de checkboxes de ausencias
 */
function buildAbsGrid() {
  const grid = document.getElementById('absGrid');
  grid.innerHTML = '';

  PERSONS.forEach(person => {
    const item = document.createElement('div');
    item.className = 'abs-item';

    item.innerHTML = `
      <input type="checkbox" id="abs_${person.cc}">
      <span class="abs-name">
        ${person.nombre}
        <small>${person.cargo}</small>
      </span>
      <select class="abs-sel" id="abstype_${person.cc}">
        ${ABSENCE_TYPES.map(t => `<option>${t}</option>`).join('')}
      </select>
    `;

    grid.appendChild(item);
  });
}

/**
 * Retorna un objeto con las ausencias marcadas
 * { cc: 'tipo', ... }
 */
function getAbsences() {
  const absences = {};

  PERSONS.forEach(person => {
    const checkbox = document.getElementById('abs_' + person.cc);
    if (checkbox && checkbox.checked) {
      absences[person.cc] = document.getElementById('abstype_' + person.cc).value;
    }
  });

  return absences;
}

/**
 * ¿Esta ausencia significa que la persona NO trabajó ese día?
 * (Incapacidad, Día libre, Vacaciones → true)
 * (Viaje → false, sí trabajó)
 */
function isNonWorkingAbsence(tipoAusencia) {
  return !!tipoAusencia && !WORKING_ABSENCES.has(tipoAusencia);
}