// ══════════════════════════════════════════════
// js/utils.js
// Funciones de utilidad compartidas por toda la app
// ══════════════════════════════════════════════


/**
 * Muestra un mensaje en la barra de estado
 * @param {string} msg - Texto a mostrar
 */
function status(msg) {
  const bar = document.getElementById('statusBar');
  bar.textContent = msg;
  bar.classList.add('v');
  clearTimeout(window._statusTimer);
  window._statusTimer = setTimeout(() => bar.classList.remove('v'), 7000);
}


/**
 * Avanza el indicador de pasos (1 al 4)
 * @param {number} n - Número del paso activo
 */
function setStep(n) {
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById('s' + i);
    el.classList.remove('active', 'done');
    if (i < n)        el.classList.add('done');
    else if (i === n) el.classList.add('active');
  }
}


/**
 * Formatea una fecha "YYYY-MM-DD" a "DD/MM/YYYY"
 * @param {string} dateVal - Fecha en formato ISO
 * @returns {string}
 */
function formatDate(dateVal) {
  if (!dateVal) return 'hoy';
  const [y, m, d] = dateVal.split('-');
  return `${d}/${m}/${y}`;
}


/**
 * Normaliza un valor de fecha a "D/M/YYYY" para comparar
 * Maneja formatos: "1/5/2025", "01/05/2025", "2025-05-01",
 *                  "1/5/2025 8:30", "2025-05-01T08:30:00"
 */
function normalizeDateValue(val) {
  if (!val) return '';
  const s = String(val).trim();

  // Formato ISO: 2025-05-01 o 2025-05-01T...
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${parseInt(d)}/${parseInt(m)}/${y}`;
  }

  // Formato DD/MM/YYYY (con o sin ceros, con o sin hora)
  const dmyMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    return `${parseInt(d)}/${parseInt(m)}/${y}`;
  }

  return s;
}


/**
 * Filtra filas de un array por fecha
 * Soporta varios formatos de columna y de fecha
 * @param {Array}  rows     - Filas del Excel
 * @param {string} dateVal  - Fecha ISO "YYYY-MM-DD"
 * @param {Array}  colNames - Nombres posibles de la columna de fecha
 * @returns {Array}
 */
function filterByDate(rows, dateVal, colNames) {
  if (!rows || rows.length === 0) return [];
  if (!dateVal) return rows;

  const [y, m, d] = dateVal.split('-');
  // Formato objetivo normalizado: "D/M/YYYY" (sin ceros a la izquierda)
  const target = `${parseInt(d)}/${parseInt(m)}/${y}`;

  // Encuentra la columna de fecha que existe en los datos
  const col = colNames.find(c => rows[0] && rows[0][c] !== undefined);

  if (!col) {
    // ✅ FIX: Si no encuentra la columna, mostrar advertencia y devolver vacío
    // en lugar de devolver todo (evita datos falsos en el reporte)
    console.warn('⚠️ filterByDate: No se encontró columna de fecha. Columnas disponibles:', Object.keys(rows[0] || {}));
    status(`⚠️ No se encontró columna de fecha. Columnas disponibles: ${Object.keys(rows[0] || {}).join(', ')}`);
    return [];
  }

  const filtered = rows.filter(row => {
    const normalized = normalizeDateValue(row[col]);
    return normalized === target;
  });

  console.log(`filterByDate [${col}] → buscando "${target}" → ${filtered.length}/${rows.length} filas`);

  // ✅ FIX: Si el filtro no encontró nada, devolver vacío con aviso
  // (ya no se devuelve todo para evitar reportes con datos incorrectos)
  if (filtered.length === 0) {
    // Mostrar muestra de valores para ayudar a diagnosticar
    const sample = [...new Set(rows.slice(0, 5).map(r => String(r[col] || '')))].join(' | ');
    console.warn(`⚠️ Sin filas para ${target}. Muestra de valores en "${col}": ${sample}`);
    status(`⚠️ Sin datos para la fecha ${formatDate(dateVal)}. Verifica que el archivo tenga datos de ese día.`);
  }

  return filtered;
}


/**
 * Copia texto al portapapeles y muestra confirmación
 * @param {string} elementId - ID del elemento cuyo texto copiar
 */
function copyToClipboard(elementId) {
  const text = document.getElementById(elementId).textContent;
  navigator.clipboard.writeText(text).then(() => {
    status('✅ Mensaje copiado al portapapeles.');
  }).catch(() => {
    // Fallback para navegadores sin clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    status('✅ Mensaje copiado al portapapeles.');
  });
}


// Alias cortos usados en el HTML
function copyMsg(type) {
  copyToClipboard(type === 'reu' ? 'msgREU' : 'msgVIS');
}