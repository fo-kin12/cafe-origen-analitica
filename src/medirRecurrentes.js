const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

function tiempo(fn) {
  const inicio = process.hrtime.bigint();
  fn();
  return Number(process.hrtime.bigint() - inicio) / 1e6;
}

const TAMANOS = [1000, 2000, 4000, 8000, 16000];
const filas = [];
for (const n of TAMANOS) {
  const ventas = generarVentas(n);
  console.time(`clientesRecurrentes n=${n}`);
  const ms = tiempo(() => clientesRecurrentes(ventas));
  console.timeEnd(`clientesRecurrentes n=${n}`);
  filas.push({ n, ms: Number(ms.toFixed(1)), comparaciones: (n * (n - 1)) / 2 });
}
filas.forEach((f, i) => (f.factor = i === 0 ? "—" : `×${(f.ms / filas[i - 1].ms).toFixed(2)}`));
console.table(filas);

const ultima = filas[filas.length - 1];
const estimar = (n) => ultima.ms * (n / ultima.n) ** 2;
const s = (ms) => (ms / 1000).toFixed(1) + " s";
console.log(`Estimación a partir de n=${ultima.n} (${ultima.ms} ms), creciendo con n²:`);
console.log(`  n = 100.000   → ${s(estimar(100000))} (${(estimar(100000) / 60000).toFixed(1)} min)`);
console.log(`  n = 1.000.000 → ${s(estimar(1000000))} (${(estimar(1000000) / 3600000).toFixed(1)} h)`);

if (process.argv.includes("--ejecutar-100k")) {
  if (estimar(100000) < 120000) {
    const ventas = generarVentas(100000);
    console.time("clientesRecurrentes n=100000 (real)");
    clientesRecurrentes(ventas);
    console.timeEnd("clientesRecurrentes n=100000 (real)");
  } else {
    console.log("La estimación para 100.000 supera 2 minutos: no se ejecuta.");
  }
}
