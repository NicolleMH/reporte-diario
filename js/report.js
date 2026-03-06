// ══════════════════════════════════════════════
// js/report.js
// Lógica principal de generación del reporte
// Procesa REU + VIS y construye la tabla
// ══════════════════════════════════════════════


/**
 * Función principal — genera el reporte completo
 * Se llama al hacer clic en "Generar Reporte del Día"
 */
function generate() {
  setStep(3);
  status('Procesando datos…');

  // Leer configuración del usuario
  const dateVal  = document.getElementById('repDate').value;
  const metaJefe = parseInt(document.getElementById('metaJefe').value) || 10;
  const metaSup  = parseInt(document.getElementById('metaSup').value)  || 25;
  const absences = getAbsences();

  // ── Procesar REU ──
  // Filtrar encuestas por fecha y extraer los DNI que marcaron reunión
  const reuRows = filterByDate(dataREU, dateVal, [
    'FECHA-HORA INICIO VISITA',
    'FECHA INICIO ENCUESTA',
    'FECHA-HORA RESPUESTA',
    'FECHA',
    'Fecha',
    'fecha',
  ]);

  const reuSet = new Set(
    reuRows
      .map(r => String(r['DNI USUARIO'] || r['DNI'] || r['CEDULA'] || r['Cedula'] || r['cedula'] || '').trim())
      .filter(Boolean)
  );

  // ── Procesar VIS ──
  // Filtrar visitas por fecha y contar por cédula
  const visRows = filterByDate(dataVIS, dateVal, [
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

  // ── Construir tabla ──
  const tbody  = document.getElementById('repBody');
  tbody.innerHTML = '';

  const noReu  = []; // personas sin reunión
  const lowVis = []; // personas bajo meta de visitas
  let totReu   = 0;
  let totVis   = 0;

  PERSONS.forEach((person, index) => {
    const absent = absences[person.cc];
    const reu    = reuSet.has(person.cc) ? 1 : 0;
    const vis    = visCounts[person.cc]  || 0;
    const isJefe = ['Jefe', 'Gerente'].includes(person.cargo);
    const meta   = isJefe ? metaJefe : metaSup;

    // Construir badges según el estado
    const { rBdg, vBdg, eBdg } = buildBadges({ absent, reu, vis, meta });

    // Acumular alertas (solo para activos)
    if (!absent) {
      if (reu === 0)  noReu.push(person.nombre);
      if (vis < meta) lowVis.push({ nombre: person.nombre, vis, meta });
      totReu += reu;
      totVis += vis;
    }

    // Agregar fila a la tabla
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="tc">${index + 1}</td>
      <td class="tc">${person.cc}</td>
      <td class="tn">${person.nombre}</td>
      <td class="tg">${person.cargo}</td>
      <td>${rBdg}</td>
      <td>${vBdg}</td>
      <td class="tc">${absent ? '—' : meta}</td>
      <td>${eBdg}</td>
    `;
    tbody.appendChild(tr);
  });

  // Fila de totales
  appendTotalsRow(tbody, totReu, totVis);

  // Actualizar encabezado de fecha
  document.getElementById('repDateLbl').textContent = formatDate(dateVal) || 'Todos los días';
  document.getElementById('legJefe').textContent = `Meta Jefe: ${metaJefe} vis`;
  document.getElementById('legSup').textContent  = `Meta Supervisor: ${metaSup} vis`;

  // Tarjetas resumen
  const active = PERSONS.length - Object.keys(absences).length;
  renderSummaryCards({ noReu, lowVis, totVis, active });

  // Mensajes de WhatsApp
  buildMessages(noReu, lowVis, dateVal, absences);

  // Mostrar resultado y avanzar paso
  document.getElementById('repOut').classList.add('v');
  setStep(4);
  status('✅ Reporte generado correctamente.');
  setTimeout(() => document.getElementById('repOut').scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
}


/**
 * Genera los badges HTML para REU, VIS y Estado
 */
function buildBadges({ absent, reu, vis, meta }) {
  if (absent) {
    return {
      rBdg: `<span class="bdg bdg-abs">${absent}</span>`,
      vBdg: `<span class="bdg bdg-neu">—</span>`,
      eBdg: `<span style="color:var(--yellow);font-size:12px">📋 ${absent}</span>`,
    };
  }

  const rBdg = reu === 1
    ? `<span class="bdg bdg-ok">✓ 1</span>`
    : `<span class="bdg bdg-fail">✗ 0</span>`;

  const vBdg = vis >= meta
    ? `<span class="bdg bdg-grn">▲ ${vis}</span>`
    : `<span class="bdg bdg-red">▼ ${vis}</span>`;

  const eBdg = reu === 1 && vis >= meta
    ? `<span style="color:var(--green);font-size:12px">✓ OK</span>`
    : `<span style="color:var(--red);font-size:12px">⚠ Revisar</span>`;

  return { rBdg, vBdg, eBdg };
}


/**
 * Agrega la fila de totales al final de la tabla
 */
function appendTotalsRow(tbody, totReu, totVis) {
  const tr = document.createElement('tr');
  tr.className = 'tot-row';
  tr.innerHTML = `
    <td colspan="4" style="color:var(--muted)">TOTAL</td>
    <td style="color:var(--claro-red)">${totReu}</td>
    <td style="color:var(--claro-orange)">${totVis}</td>
    <td colspan="2"></td>
  `;
  tbody.appendChild(tr);
}


/**
 * Renderiza las tarjetas de resumen superiores
 */
function renderSummaryCards({ noReu, lowVis, totVis, active }) {
  document.getElementById('sumCards').innerHTML = `
    <div class="sumcard ${noReu.length  === 0 ? 'ok' : 'warn'}">
      <div class="val">${noReu.length}</div>
      <div class="lbl">Sin reunión (REU=0)</div>
    </div>
    <div class="sumcard ${lowVis.length === 0 ? 'ok' : 'warn'}">
      <div class="val">${lowVis.length}</div>
      <div class="lbl">Visitas bajo meta</div>
    </div>
    <div class="sumcard info">
      <div class="val">${totVis}</div>
      <div class="lbl">Total visitas del día</div>
    </div>
    <div class="sumcard">
      <div class="val" style="color:var(--cyan)">${active}</div>
      <div class="lbl">Activos hoy</div>
    </div>
  `;
}


/**
 * Descarga la tabla como imagen PNG para WhatsApp
 */
async function downloadImg() {
  status('Generando imagen…');
  try {
    const canvas = await html2canvas(document.getElementById('captureZone'), {
      backgroundColor: '#FFFFFF', // ✅ FIX: tema claro (antes era #0c0e14 oscuro)
      scale: 2,
      useCORS: true,
      logging: false,
    });

    const link = document.createElement('a');
    link.download = `reporte_${document.getElementById('repDate').value || 'hoy'}.png`;
    link.href     = canvas.toDataURL('image/png');
    link.click();

    status('✅ Imagen descargada. Lista para enviar por WhatsApp.');
  } catch (err) {
    status('❌ Error generando imagen: ' + err.message);
  }
}