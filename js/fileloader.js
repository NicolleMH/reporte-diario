// ══════════════════════════════════════════════
// js/fileLoader.js
// Carga y lectura de archivos Excel (REU y VIS)
// Maneja drag & drop y selección manual
// ══════════════════════════════════════════════

// Datos cargados (accesibles globalmente)
let dataREU = null;
let dataVIS = null;


/**
 * Lee un archivo Excel y guarda sus filas en dataREU o dataVIS
 * @param {string} type - 'REU' o 'VIS'
 * @param {File}   file - Archivo seleccionado
 */
function loadFile(type, file) {
  // Validar que sea un archivo Excel
  const validExts = ['.xlsx', '.xls', '.xlsm', '.xlsb', '.ods', '.csv'];
  const fileName  = file.name.toLowerCase();
  const isValid   = validExts.some(ext => fileName.endsWith(ext));

  if (!isValid) {
    status(`❌ Archivo no válido. Se esperaba un Excel (.xlsx, .xls, .csv)`);
    return;
  }

  status(`Leyendo archivo ${type}…`);

  const reader = new FileReader();

  reader.onerror = () => {
    status(`❌ No se pudo leer el archivo ${type}. Intenta de nuevo.`);
  };

  reader.onload = (e) => {
    try {
      // ✅ FIX: Pasar el ArrayBuffer directamente con type:'array'
      // SheetJS acepta ArrayBuffer cuando se usa type:'array'
      const data = new Uint8Array(e.target.result);

      const workbook = XLSX.read(data, {
        type:      'array',
        cellDates: false,   // ✅ FIX: false evita errores de parsing en fechas
        raw:       false,   // Convertir todo a string para comparar fechas fácilmente
        dateNF:    'dd/mm/yyyy',
      });

      // Verificar que el workbook tiene hojas
      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        status(`❌ El archivo ${type} no tiene hojas. Verifica el archivo.`);
        return;
      }

      // Tomar la primera hoja
      const sheetName = workbook.SheetNames[0];
      const sheet     = workbook.Sheets[sheetName];

      // Convertir a array de objetos
      const rows = XLSX.utils.sheet_to_json(sheet, {
        defval: '',
        raw:    false,
      });

      if (rows.length === 0) {
        status(`⚠️ El archivo ${type} está vacío o no tiene datos en la primera hoja.`);
        return;
      }

      // Guardar según tipo
      if (type === 'REU') dataREU = rows;
      else                dataVIS = rows;

      // Actualizar UI
      markFileLoaded(type, file.name, rows.length);
      checkBothFilesLoaded();

    } catch (err) {
      console.error('Error loading file:', err);
      status(`❌ Error leyendo ${type}: ${err.message}. Verifica que el archivo no esté corrupto.`);
    }
  };

  reader.readAsArrayBuffer(file);
}


/**
 * Marca la tarjeta de carga como exitosa
 */
function markFileLoaded(type, fileName, rowCount) {
  const card = document.getElementById('drop' + type);
  const tag  = document.getElementById('tag'  + type);
  const name = document.getElementById('name' + type);

  card.classList.add('loaded');
  tag.textContent      = '✓ ' + type;
  name.textContent     = `✓ ${fileName} (${rowCount} filas)`;
  name.style.display   = 'block';

  status(`${type} cargado: ${rowCount} registros ✓`);
}


/**
 * Activa el botón generar cuando ambos archivos están listos
 */
function checkBothFilesLoaded() {
  if (dataREU && dataVIS) {
    document.getElementById('genBtn').disabled = false;
    setStep(2);
    status('✅ Los dos archivos están listos. Configura la fecha y genera el reporte.');
  }
}


/**
 * Configura drag & drop y el input file para REU y VIS
 */
function initFileDropZones() {
  ['REU', 'VIS'].forEach(type => {
    const zone  = document.getElementById('drop'  + type);
    const input = document.getElementById('input' + type);

    // Drag & drop
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag');
    });

    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag');
      const file = e.dataTransfer.files[0];
      if (file) loadFile(type, file);
    });

    // Selección manual — también al hacer clic en la tarjeta completa
    zone.addEventListener('click', (e) => {
      // Evitar doble trigger si se hizo clic directo en el input o el botón
      if (e.target === input) return;
      input.click();
    });

    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) loadFile(type, file);
      // Reset para permitir cargar el mismo archivo dos veces
      e.target.value = '';
    });
  });
}