// ══════════════════════════════════════════════
// data/persons.js
// Lista fija de personas del equipo - Región Norte
// Para agregar o quitar personas, edita este archivo
//
// Campo "inicio" (opcional): fecha desde la que la persona
// empieza a contar. Los días hábiles anteriores se cuentan
// como ausentes automáticamente en el promedio mensual.
// Formato: 'YYYY-MM-DD'
// ══════════════════════════════════════════════

const PERSONS = [
  // ── JEFES ──
  { cc: '7168864',    nombre: 'WENCESLAO HERNAN CAJIGAS ROJAS',  cargo: 'Jefe' },
  { cc: '15372181',   nombre: 'ALEXANDER GALVIZ BUITRAGO',        cargo: 'Jefe' },
  { cc: '39584485',   nombre: 'DIANA MARCELA PRADA PENA',         cargo: 'Jefe' },
  { cc: '1035424968', nombre: 'JORGE ANDRES JARAMILLO',            cargo: 'Jefe' },
  { cc: '1095818830', nombre: 'SILVIA JULIANA JIMENEZ DUARTE',     cargo: 'Jefe' },

  // ── SUPERVISORES ──
  { cc: '32180770',   nombre: 'MARIA ALEXANDRA ZAPATA FERNANDEZ', cargo: 'Supervisor' },
  { cc: '32358670',   nombre: 'OMAIRA LUZ POLO VIDAL',             cargo: 'Supervisor' },
  { cc: '41952160',   nombre: 'MARIA DEL ROSARIO PINO GUERRERO',  cargo: 'Supervisor' },
  { cc: '71385266',   nombre: 'JULIAN BETANCUR LOPEZ',              cargo: 'Supervisor' },
  { cc: '71766474',   nombre: 'LIBARDO JOSE ALVAREZ DIAZ',          cargo: 'Supervisor' },
  { cc: '71778235',   nombre: 'HARRY ARMANDO CASTANEDA PEREZ',     cargo: 'Supervisor' },
  { cc: '1040039598', nombre: 'MARIANA ARBOLEDA RINCON',            cargo: 'Supervisor' },
  { cc: '1053792615', nombre: 'DANIEL BETANCUR PELAEZ',             cargo: 'Supervisor' },
  { cc: '1088276958', nombre: 'VICTORIA EUGENIA HINCAPIE CUBIDES', cargo: 'Supervisor' },
  { cc: '15879925',   nombre: 'SAMUEL TRIGOS CHINCHILLA',           cargo: 'Supervisor' },
  { cc: '1020455030', nombre: 'ESTEBAN GOMEZ ARROYAVE',              cargo: 'Supervisor', inicio: '2026-03-02' },

  // ── GERENTE ──
  { cc: '32228053',   nombre: 'DIANA ORTEGA',                       cargo: 'Gerente' },
];