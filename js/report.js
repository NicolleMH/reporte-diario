// ══════════════════════════════════════════════
// js/report.js
// Lógica principal de generación del reporte
// ══════════════════════════════════════════════

// CC de personas excluidas de mensajes WhatsApp (aparecen en tabla)
const EXCLUDE_FROM_MESSAGES = new Set(['32228053']); // Diana Ortega


/**
 * Función principal — genera el reporte completo
 */
function generate() {
  setStep(3);
  status('Procesando datos…');

  const dateREU  = document.getElementById('repDateREU').value;
  const dateVIS  = document.getElementById('repDateVIS').value;
  const metaJefe = parseInt(document.getElementById('metaJefe').value) || 10;
  const metaSup  = parseInt(document.getElementById('metaSup').value)  || 25;
  const absences = getAbsences();

  // ── Procesar REU ──
  const reuRows = filterByDate(dataREU, dateREU, [
    'FECHA-HORA INICIO VISITA',
    'FECHA INICIO ENCUESTA',
    'FECHA-HORA RESPUESTA',
    'FECHA',
    'Fecha',
    'fecha',
  ]);

  const reuCounts = {};
  reuRows.forEach(r => {
    const cc = String(r['DNI USUARIO'] || r['DNI'] || r['CEDULA'] || r['Cedula'] || r['cedula'] || '').trim();
    if (cc) reuCounts[cc] = (reuCounts[cc] || 0) + 1;
  });

  // ── Procesar VIS ──
  const visRows = filterByDate(dataVIS, dateVIS, [
    'FECHA',
    'Fecha',
    'fecha',
    'FECHA-HORA INICIO VISITA',
    'FECHA INICIO ENCUESTA',
  ]);

  const visCounts = {};
  visRows.forEach(row => {
    const cc = String(row['CEDULA'] || row['Cedula'] || row['cedula'] || row['DNI'] || '').trim();
    if (cc) visCounts[cc] = (visCounts[cc] || 0) + 1;
  });

  // ── Guardar día en acumulador (usa fecha REU como referencia del día) ──
  recordDay(dateVIS, visCounts, absences);

  // ── Construir tabla ──
  const tbody = document.getElementById('repBody');
  tbody.innerHTML = '';

  const noReu  = [];
  const lowVis = [];
  let totReu   = 0;
  let totVis   = 0;

  PERSONS.forEach((person, index) => {
    const tipoAus  = absences[person.cc];              // ej: 'Viaje', 'Incapacidad', undefined
    const isWorking = tipoAus && !isNonWorkingAbsence(tipoAus); // Viaje → true (trabaja)
    const isAbsent  = tipoAus && isNonWorkingAbsence(tipoAus);  // Incapacidad/libre → true

    const reu     = reuCounts[person.cc] || 0;
    const vis     = visCounts[person.cc] || 0;
    const isJefe  = ['Jefe', 'Gerente'].includes(person.cargo);
    const meta    = isJefe ? metaJefe : metaSup;
    const exclude = EXCLUDE_FROM_MESSAGES.has(person.cc);

    // Promedio mensual acumulado
    const { promedio } = getPromedio(dateVIS, person.cc);

    // Badges — exclude solo afecta mensajes, no colores de tabla
    const { rBdg, vBdg, eBdg } = buildBadges({ isAbsent, isWorking, tipoAus, reu, vis, meta, exclude: false });
    const promBdg = buildPromedioBadge({ isAbsent, exclude: false, promedio, meta });

    // Alertas para mensajes (solo activos y no excluidos)
    // Viaje: se excluye del mensaje REU pero SÍ puede aparecer en VIS si promedio bajo meta
    if (!exclude) {
      if (!isAbsent && !isWorking && reu === 0) noReu.push(person.nombre);
      if (!isAbsent && promedio < meta)         lowVis.push({ nombre: person.nombre, promedio, meta });
    }

    // Totales: contar visitas de todos los que trabajaron (incluye viaje)
    if (!isAbsent) {
      totReu += reu;
      totVis += vis;
    }

    // Fila
    const tr = document.createElement('tr');
    if (exclude) tr.classList.add('row-excluded');
    tr.innerHTML = `
      <td class="tc">${index + 1}</td>
      <td class="tc">${person.cc}</td>
      <td class="tn">${person.nombre}${exclude ? ' <span class="excl-tag">G</span>' : ''}</td>
      <td>${rBdg}</td>
      <td>${vBdg}</td>
      <td>${promBdg}</td>
      <td>${eBdg}</td>
    `;
    tbody.appendChild(tr);
  });

  appendTotalsRow(tbody, totReu, totVis);

  document.getElementById('repDateLbl').textContent = `REU: ${formatDate(dateREU)} · VIS: ${formatDate(dateVIS)}`;

  const active = PERSONS.filter(p => !isNonWorkingAbsence(absences[p.cc])).length;
  renderSummaryCards({ noReu, lowVis, totReu, totVis, active, dateVal: dateVIS });

  buildMessages(noReu, lowVis, dateREU, absences);
  renderAccPanel(dateVIS);

  document.getElementById('repOut').classList.add('v');
  setStep(4);
  status('✅ Reporte generado correctamente.');
  setTimeout(() => document.getElementById('repOut').scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
}


/**
 * Badges de REU, VIS y Estado
 * isAbsent  → no trabajó (Incapacidad, libre, vacaciones)
 * isWorking → trabajó pero con novedad (Viaje)
 */
function buildBadges({ isAbsent, isWorking, tipoAus, reu, vis, meta, exclude }) {
  // No trabajó: mostrar tipo de ausencia, sin colores de alerta
  if (isAbsent) {
    return {
      rBdg: `<span class="bdg bdg-abs">${tipoAus}</span>`,
      vBdg: `<span class="bdg bdg-neu">—</span>`,
      eBdg: `<span style="color:var(--yellow);font-size:12px">📋 ${tipoAus}</span>`,
    };
  }

  // Viaje: marca el tipo en REU, pero las visitas sí se evalúan
  const rBdg = isWorking
    ? `<span class="bdg bdg-abs">${tipoAus}</span>`
    : exclude
      ? `<span class="bdg bdg-neu">${reu}</span>`
      : reu === 0
        ? `<span class="bdg bdg-fail">✗ 0</span>`
        : reu === 1
          ? `<span class="bdg bdg-ok">✓ 1</span>`
          : `<span class="bdg bdg-ok bdg-double">✓✓ ${reu}</span>`;

  const vBdg = exclude
    ? `<span class="bdg bdg-neu">${vis}</span>`
    : vis >= meta
      ? `<span class="bdg bdg-grn">▲ ${vis}</span>`
      : `<span class="bdg bdg-red">▼ ${vis}</span>`;

  const eBdg = exclude
    ? `<span style="color:var(--muted);font-size:12px">— N/A</span>`
    : isWorking
      ? (vis >= meta
          ? `<span style="color:var(--green);font-size:12px">✓ Viaje OK</span>`
          : `<span style="color:var(--red);font-size:12px">⚠ Viaje bajo</span>`)
      : reu > 0 && vis >= meta
        ? `<span style="color:var(--green);font-size:12px">✓ OK</span>`
        : `<span style="color:var(--red);font-size:12px">⚠ Revisar</span>`;

  return { rBdg, vBdg, eBdg };
}


/** Badge del promedio mensual */
function buildPromedioBadge({ isAbsent, exclude, promedio, meta }) {
  if (isAbsent) return `<span class="bdg bdg-neu">—</span>`;
  if (exclude)  return `<span class="bdg bdg-neu" title="No aplica meta">${promedio.toFixed(1)}</span>`;
  return promedio >= meta
    ? `<span class="bdg bdg-grn">▲ ${promedio.toFixed(1)}</span>`
    : `<span class="bdg bdg-red">▼ ${promedio.toFixed(1)}</span>`;
}


/** Fila de totales */
function appendTotalsRow(tbody, totReu, totVis) {
  const tr = document.createElement('tr');
  tr.className = 'tot-row';
  tr.innerHTML = `
    <td colspan="3" style="color:var(--muted)">TOTAL</td>
    <td style="color:var(--claro-red)">${totReu}</td>
    <td style="color:var(--claro-orange)">${totVis}</td>
    <td colspan="2"></td>
  `;
  tbody.appendChild(tr);
}


/** Tarjetas de resumen */
function renderSummaryCards({ noReu, lowVis, totReu, totVis, active, dateVal }) {
  const habiles = workdaysUpTo(dateVal);
  document.getElementById('sumCards').innerHTML = `
    <div class="sumcard ${noReu.length  === 0 ? 'ok' : 'warn'}">
      <div class="val">${noReu.length}</div>
      <div class="lbl">Sin reunión (REU=0)</div>
    </div>
    <div class="sumcard ${lowVis.length === 0 ? 'ok' : 'warn'}">
      <div class="val">${lowVis.length}</div>
      <div class="lbl">Visitas bajo meta hoy</div>
    </div>
    <div class="sumcard info">
      <div class="val">${totReu}</div>
      <div class="lbl">Total REU realizadas</div>
    </div>
    <div class="sumcard info">
      <div class="val">${totVis}</div>
      <div class="lbl">Total visitas del día</div>
    </div>
    <div class="sumcard info">
      <div class="val" style="color:var(--cyan)">${habiles}</div>
      <div class="lbl">Días hábiles del mes</div>
    </div>
  `;
}


/** Descarga imagen PNG */
async function downloadImg() {
  status('Generando imagen…');
  try {
    const canvas = await html2canvas(document.getElementById('captureZone'), {
      backgroundColor: '#FFFFFF',
      scale: 2,
      useCORS: true,
      logging: false,
    });
    const link = document.createElement('a');
    link.download = `reporte_${document.getElementById('repDateREU').value || 'hoy'}.png`;
    link.href     = canvas.toDataURL('image/png');
    link.click();
    status('✅ Imagen descargada. Lista para enviar por WhatsApp.');
  } catch (err) {
    status('❌ Error generando imagen: ' + err.message);
  }
}