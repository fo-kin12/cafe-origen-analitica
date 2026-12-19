const { ventas } = require("./datos");
const a = require("./analitica");
const { pesos, titulo } = require("./formato");

function seccionResumen(lista, etiqueta = "Resumen general") {
  const r = a.resumenGeneral(lista);
  const lineas = [titulo(etiqueta)];
  if (r.ventas === 0) {
    lineas.push("  Sin ventas registradas. Total $0 · 0 unidades · ticket promedio $0.");
    return lineas;
  }
  lineas.push(`  Ventas registradas:   ${String(r.ventas).padStart(12)}   (válidas: ${r.validas})`);
  lineas.push(`  Total vendido:        ${pesos(r.total).padStart(12)}`);
  lineas.push(`  Unidades vendidas:    ${String(r.unidades).padStart(12)}`);
  lineas.push(`  Ticket promedio:      ${pesos(r.ticket).padStart(12)}`);
  lineas.push(`  Venta mayor:          ${pesos(a.valorVenta(r.mayor)).padStart(12)}   (id ${r.mayor.id}, ${r.mayor.cliente}, ${r.mayor.producto})`);
  return lineas;
}

function seccionCiudades(lista) {
  const lineas = [titulo("Ventas por ciudad")];
  const filas = Object.entries(a.totalPorCiudad(lista)).sort((x, y) => y[1] - x[1]);
  for (const [ciudad, total] of filas) lineas.push(`  ${ciudad.padEnd(20)} ${pesos(total).padStart(14)}`);
  if (filas.length === 0) lineas.push("  Sin datos.");
  return lineas;
}

function seccionProductos(lista) {
  const lineas = [titulo("Unidades por producto")];
  const filas = Object.entries(a.unidadesPorProducto(lista)).sort((x, y) => y[1] - x[1]);
  for (const [producto, unidades] of filas) lineas.push(`  ${producto.padEnd(26)} ${String(unidades).padStart(8)} und.`);
  if (filas.length === 0) lineas.push("  Sin datos.");
  return lineas;
}

function seccionTop(lista, k = 3) {
  const lineas = [titulo(`Top ${k} productos por valor`)];
  a.topProductosPorValor(lista, k).forEach((p, i) => lineas.push(`  ${i + 1}. ${p.producto.padEnd(24)} ${pesos(p.valor).padStart(14)}`));
  if (lineas.length === 1) lineas.push("  Sin datos.");
  return lineas;
}

function reporteV01(lista) {
  return [...seccionResumen(lista), ...seccionCiudades(lista), ...seccionProductos(lista), ...seccionTop(lista)];
}

if (require.main === module) {
  console.log("☕ CAFÉ ORIGEN · Reporte de ventas v0.1");
  console.log(reporteV01(ventas).join("\n"));
  console.log(seccionResumen(a.ventasDelDia(ventas, "2026-09-03"), "Resumen del día 2026-09-03").join("\n"));
  console.log(seccionResumen(a.ventasDelDia(ventas, "2026-09-07"), "Resumen del día 2026-09-07").join("\n"));
}

module.exports = { reporteV01, seccionResumen, seccionCiudades, seccionProductos, seccionTop };
