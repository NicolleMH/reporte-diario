// ══════════════════════════════════════════════
// js/messages.js
// Generación de mensajes para WhatsApp
// REU: quiénes no marcaron reunión
// VIS: quiénes están bajo la meta de visitas
// ══════════════════════════════════════════════


/**
 * Construye y muestra los dos mensajes de WhatsApp
 * @param {string[]} noReu    - Nombres sin REU
 * @param {Array}    lowVis   - Personas bajo meta { nombre, vis, meta }
 * @param {string}   dateVal  - Fecha ISO
 * @param {Object}   absences - Mapa cc → tipo de ausencia
 */
function buildMessages(noReu, lowVis, dateVal, absences) {
  const dateStr   = formatDate(dateVal);
  const absList   = PERSONS.filter(p => absences[p.cc]);

  document.getElementById('msgREU').textContent = buildReuMessage(noReu, absList, dateStr);
  document.getElementById('msgVIS').textContent = buildVisMessage(lowVis, absList, dateStr);
}


/**
 * Mensaje de REU — quiénes no marcaron reunión
 */
function buildReuMessage(noReu, absList, dateStr) {
  let msg = `📌 Reunión ${dateStr}\n\n`;

  if (noReu.length === 0 && absList.length === 0) {
    msg += '✅ Todos marcaron reunión. ¡Excelente!';
    return msg;
  }

  if (noReu.length > 0) {
    msg += `Sin marcación de reunión:\n`;
    msg += noReu.map(nombre => `* ${nombre}.`).join('\n');
  }

  if (absList.length > 0) {
    if (noReu.length > 0) msg += '\n\n';
    msg += `Novedad:\n`;
    msg += absList.map(p => `* ${p.nombre}.`).join('\n');
  }

  return msg;
}


/**
 * Mensaje de VIS — visitas bajo la meta
 * Formato exacto que usa el equipo actualmente
 */
function buildVisMessage(lowVis, absList, dateStr) {
  if (lowVis.length === 0) {
    return `📊 Visitas ${dateStr}\n\n✅ Todos están sobre la meta. ¡Bien hecho!`;
  }

  let msg = `Visitas promedio marcación bajo.\n`;
  msg += lowVis.map(p => `* ${p.nombre}.`).join('\n');

  if (absList.length > 0) {
    msg += `\n\nIncapacidad / Novedad.\n`;
    msg += absList.map(p => `* ${p.nombre}.`).join('\n');
  }

  return msg;
}
