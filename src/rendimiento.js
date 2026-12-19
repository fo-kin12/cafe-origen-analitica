const { generarVentas } = require("./generador");
const a = require("./analitica");

function tiempoPromedio(fn, repeticiones) {
  fn();
  const inicio = process.hrtime.bigint();
  for (let i = 0; i < repeticiones; i++) fn();
  return Number(process.hrtime.bigint() - inicio) / 1e6 / repeticiones;
}

function medirFunciones(n = 10000, extra = []) {
  const ventas = generarVentas(n);
  const fecha = "2026-09-15";
  const casos = [
    ["totalVendido", () => a.totalVendido(ventas), "n"],
    ["unidadesVendidas", () => a.unidadesVendidas(ventas), "n"],
    ["ventaMayor", () => a.ventaMayor(ventas), "n"],
    ["ticketPromedio", () => a.ticketPromedio(ventas), "n"],
    ["ventasPorCiudad", () => a.ventasPorCiudad(ventas, "Cali"), "n"],
    ["totalVendidoM", () => a.totalVendidoM(ventas), "n"],
    ["unidadesVendidasM", () => a.unidadesVendidasM(ventas), "n"],
    ["ventasPorCiudadM", () => a.ventasPorCiudadM(ventas, "Cali"), "n"],
    ["totalPorCiudad", () => a.totalPorCiudad(ventas), "n"],
    ["unidadesPorProducto", () => a.unidadesPorProducto(ventas), "n"],
    ["topProductosPorValor", () => a.topProductosPorValor(ventas, 3), "n"],
    ["ventasDelDia", () => a.ventasDelDia(ventas, fecha), "n"],
    ["totalCiudadCadena", () => a.totalCiudadCadena(ventas, "Cali"), "n"],
    ["totalCiudadUnaPasada", () => a.totalCiudadUnaPasada(ventas, "Cali"), "n"],
    ["clientesRecurrentes", () => a.clientesRecurrentes(ventas), "n2"],
    ...extra.map(([nombre, fn, tipo]) => [nombre, () => fn(ventas), tipo]),
  ];
  return casos.map(([nombre, fn, tipo]) => {
    const ms = tiempoPromedio(fn, tipo === "n2" ? 3 : 50);
    const factor = tipo === "n2" ? (1000000 / n) ** 2 : 1000000 / n;
    return { funcion: nombre, crecimiento: tipo === "n2" ? "O(n²)" : "O(n)", ms: Number(ms.toFixed(3)), proyeccion1M_ms: Math.round(ms * factor) };
  });
}

if (require.main === module) {
  const n = Number(process.argv[2]) || 10000;
  console.log(`Tiempo promedio por llamada con ${n.toLocaleString("es-CO")} ventas y proyección a 1.000.000\n`);
  console.table(medirFunciones(n));
}

module.exports = { medirFunciones, tiempoPromedio };
