const { generarVentas } = require("./generador");
const a = require("./analitica");

function tiempo(fn) {
  const inicio = process.hrtime.bigint();
  fn();
  return Number(process.hrtime.bigint() - inicio) / 1e6;
}

const LIMITE_ORIGINAL = 10000;
const filas = [];
for (const n of [1000, 10000, 100000]) {
  const ventas = generarVentas(n);
  const fila = { n };
  fila.original_ms = n <= LIMITE_ORIGINAL ? Number(tiempo(() => a.clientesRecurrentes(ventas)).toFixed(2)) : "no se ejecuta";
  fila.set_ms = Number(tiempo(() => a.clientesRecurrentesSet(ventas)).toFixed(2));
  fila.map_ms = Number(tiempo(() => a.clientesRecurrentesMap(ventas)).toFixed(2));
  filas.push(fila);
}
console.log("Clientes recurrentes: original O(n²) vs. Set y Map O(n)\n");
console.table(filas);
console.log("La original con 100.000 ventas se midió en el MiniReto 6: ≈ 49 s.");
