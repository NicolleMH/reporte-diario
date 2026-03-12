// ══════════════════════════════════════════════
// js/messages.js
// Generación de mensajes para WhatsApp
// REU: quiénes no marcaron reunión
// VIS: quiénes están bajo la meta de visitas
// Nota: personas en EXCLUDE_FROM_MESSAGES no aparecen aquí
// ══════════════════════════════════════════════


/**
 * Construye y muestra los dos mensajes de WhatsApp
 */
function buildMessages(noReu, lowVis, dateVal, absences) {
  const dateStr = formatDate(dateVal);
  // Ausentes excluyendo a las personas sin mensajes (ej: Diana)
  const absList = PERSONS.filter(p => absences[p.cc] && !EXCLUDE_FROM_MESSAGES.has(p.cc));

  document.getElementById('msgREU').textContent = buildReuMessage(noReu, absList, dateStr);
  document.getElementById('msgVIS').textContent = buildVisMessage(lowVis, absList, dateStr);
}


/**
 * Mensaje REU — quiénes no marcaron reunión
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
 * Mensaje VIS — promedio mensual bajo la meta
 */
function buildVisMessage(lowVis, absList, dateStr) {
  if (lowVis.length === 0) {
    return `📊 Visitas ${dateStr}\n\n✅ Todos están sobre la meta. ¡Bien hecho!`;
  }

  let msg = `Visitas promedio marcación bajo.\n`;
  msg += lowVis.map(p => `* ${p.nombre} (${p.promedio.toFixed(1)}).`).join('\n');

  if (absList.length > 0) {
    msg += `\n\nIncapacidad / Novedad.\n`;
    msg += absList.map(p => `* ${p.nombre}.`).join('\n');
  }

  return msg;
}