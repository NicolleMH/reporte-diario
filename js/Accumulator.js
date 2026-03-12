// ══════════════════════════════════════════════
// js/accumulator.js
// Acumulador mensual de visitas y ausencias
// Persiste en localStorage por mes (ej: "acc_2026_03")
// ══════════════════════════════════════════════


/** Clave de localStorage según año y mes */
function accKey(dateVal) {
  if (!dateVal) return null;
  const [y, m] = dateVal.split('-');
  return `acc_${y}_${m}`;
}

/** Carga el acumulado del mes */
function loadAcc(dateVal) {
  const key = accKey(dateVal);
  if (!key) return {};
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

/** Guarda el acumulado en localStorage */
function saveAcc(dateVal, acc) {
  const key = accKey(dateVal);
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(acc));
}


/**
 * Días hábiles (lun–vie) entre dos fechas inclusive.
 * @param {string} from  'YYYY-MM-DD'
 * @param {string} to    'YYYY-MM-DD'
 */
function workdaysBetween(from, to) {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const start = new Date(fy, fm - 1, fd);
  const end   = new Date(ty, tm - 1, td);
  if (start > end) return 0;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const dow = cur.getDay();
    if (dow !== 0 && dow !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/**
 * Días hábiles desde el día 1 del mes de dateVal hasta dateVal inclusive.
 */
function workdaysUpTo(dateVal) {
  if (!dateVal) return 0;
  const [y, m] = dateVal.split('-');
  const firstDay = `${y}-${m}-01`;
  return workdaysBetween(firstDay, dateVal);
}

/**
 * Días hábiles anteriores al inicio de una persona dentro del mes de dateVal.
 * Ej: inicio='2026-03-03', dateVal='2026-03-11' → días del 1 al 2 de marzo = 2
 */
function preStartAbsences(person, dateVal) {
  if (!person.inicio) return 0;

  const [iy, im, id] = person.inicio.split('-').map(Number);
  const [dy, dm]     = dateVal.split('-').map(Number);

  // Si el inicio es de un mes anterior al reporte, no hay días previos en este mes
  if (iy < dy || (iy === dy && im < dm)) return 0;
  // Si el inicio es de un mes posterior, toda la persona es "nueva" aún
  if (iy > dy || (iy === dy && im > dm)) return workdaysUpTo(dateVal);

  // Inicio es en el mismo mes: contar días hábiles del 1ro hasta el día ANTES del inicio
  const [y, m] = dateVal.split('-');
  const firstDay  = `${y}-${m}-01`;

  // Día anterior al inicio
  const startDate  = new Date(iy, im - 1, id);
  startDate.setDate(startDate.getDate() - 1);
  const prevDay = startDate.toISOString().slice(0, 10);

  // Si el inicio es el día 1, no hay días previos
  if (prevDay < firstDay) return 0;

  return workdaysBetween(firstDay, prevDay);
}


/**
 * Registra el reporte del día en el acumulado.
 * Si el día ya estaba registrado, lo sobreescribe (permite corregir).
 */
function recordDay(dateVal, visCounts, absences) {
  const acc = loadAcc(dateVal);

  PERSONS.forEach(person => {
    if (!acc[person.cc]) {
      acc[person.cc] = { vis: 0, ausencias: 0, dias: {} };
    }

    const entry  = acc[person.cc];
    const wasAbs = entry.dias[dateVal] === 'ausente';
    const wasWrk = entry.dias[dateVal] === 'trabajo';
    const vis    = visCounts[person.cc] || 0;

    // Revertir efecto anterior del día si ya existía
    if (wasAbs) {
      entry.ausencias = Math.max(0, entry.ausencias - 1);
    }
    if (wasWrk) {
      const prevVis = entry.dias[dateVal + '_vis'] || 0;
      entry.vis = Math.max(0, entry.vis - prevVis);
    }

    // Registrar estado nuevo
    // Viaje = trabaja, sus visitas cuentan, NO suma día ausente
    const tipoAus   = absences[person.cc];
    const noTrabajo = isNonWorkingAbsence(tipoAus);

    if (noTrabajo) {
      entry.dias[dateVal]          = 'ausente';
      entry.dias[dateVal + '_vis'] = 0;
      entry.ausencias             += 1;
    } else {
      entry.dias[dateVal]          = 'trabajo';
      entry.dias[dateVal + '_vis'] = vis;
      entry.vis                   += vis;
    }
  });

  saveAcc(dateVal, acc);
  renderAccPanel(dateVal);
}


/**
 * Retorna el promedio mensual de visitas para una persona.
 *
 * Fórmula:
 *   días base    = días hábiles del mes hasta dateVal
 *   días previos = días hábiles antes del inicio de la persona (si tiene fecha inicio)
 *   días ausentes = marcados en el acumulador + días previos al inicio
 *   promedio     = vis_acumuladas / (días_base - días_ausentes)
 */
function getPromedio(dateVal, cc) {
  const acc     = loadAcc(dateVal);
  const entry   = acc[cc] || { vis: 0, ausencias: 0, dias: {} };
  const person  = PERSONS.find(p => p.cc === cc);
  const habiles = workdaysUpTo(dateVal);

  // Días antes del inicio de la persona en este mes (si aplica)
  const prevDias = person ? preStartAbsences(person, dateVal) : 0;

  const totalAusencias = entry.ausencias + prevDias;
  const diasTrabajados = Math.max(1, habiles - totalAusencias);
  const promedio       = entry.vis / diasTrabajados;

  return {
    vis:          entry.vis,
    ausencias:    totalAusencias,
    habiles,
    promedio,
  };
}


/**
 * Limpia el acumulado del mes
 */
function resetMonth(dateVal) {
  const key = accKey(dateVal);
  if (!key) return;
  const label = key.replace('acc_', '').replace('_', '/');
  if (confirm(`¿Seguro que quieres reiniciar el acumulado de ${label}? Se borrarán todos los datos guardados del mes.`)) {
    localStorage.removeItem(key);
    renderAccPanel(dateVal);
    status('🗑️ Acumulado del mes reiniciado.');
  }
}


/**
 * Renderiza el panel de acumulado en la UI
 */
function renderAccPanel(dateVal) {
  const panel = document.getElementById('accPanel');
  if (!panel) return;

  const acc     = loadAcc(dateVal);
  const habiles = workdaysUpTo(dateVal);

  // Días únicos registrados
  const allDias = new Set();
  Object.values(acc).forEach(e => {
    Object.keys(e.dias || {}).forEach(k => {
      if (!k.endsWith('_vis')) allDias.add(k);
    });
  });

  panel.innerHTML = `
    <div class="acc-info">
      <span>📅 Días hábiles del mes hasta hoy: <strong>${habiles}</strong></span>
      <span>📊 Días registrados en app: <strong>${allDias.size}</strong></span>
      <button class="acc-reset-btn" onclick="resetMonth(document.getElementById('repDateVIS').value)">
        🗑️ Reiniciar mes
      </button>
    </div>
  `;
}