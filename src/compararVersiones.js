const { generarVentas } = require("./generador");
const { reporteV01, reporteV02SinOptimizar, reporteV10 } = require("./reporte");

function tiempo(fn) {
  const inicio = process.hrtime.bigint();
  fn();
  return Number(process.hrtime.bigint() - inicio) / 1e6;
}

const incluirLenta = process.argv.includes("--con-100k-lenta");
const filas = [];
for (const n of [10000, 100000]) {
  const ventas = generarVentas(n);
  const fila = { n };
  fila["v0.1 (4 secciones) ms"] = Number(tiempo(() => reporteV01(ventas)).toFixed(1));
  fila["v0.2 + recurrentes O(n²) ms"] = n <= 10000 || incluirLenta ? Number(tiempo(() => reporteV02SinOptimizar(ventas)).toFixed(1)) : "≈ 49.000 (MiniReto 6)";
  fila["v1.0 (9 secciones) ms"] = Number(tiempo(() => reporteV10(ventas)).toFixed(1));
  filas.push(fila);
}
console.log("Tiempo de generación del reporte por versión\n");
console.table(filas);
