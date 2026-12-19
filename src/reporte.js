const { ventas, ventasDiarias } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas } = require("./generador");
const a = require("./analitica");
const e = require("./estrategias");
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

function seccionRecurrentes(lista, top = 5) {
  const lineas = [titulo("Clientes recurrentes")];
  const recurrentes = a.clientesRecurrentesSet(lista);
  const compras = a.comprasPorCliente(lista);
  lineas.push(`  ${recurrentes.length} de ${compras.size} clientes compraron más de una vez.`);
  const frecuentes = recurrentes.map((c) => [c, compras.get(c)]).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, top);
  for (const [cliente, veces] of frecuentes) lineas.push(`  ${cliente.padEnd(10)} ${String(veces).padStart(4)} compras`);
  return lineas;
}

function seccionEstrellas(lista) {
  const lineas = [titulo("Producto estrella por ciudad")];
  for (const [ciudad, { producto, veces }] of Object.entries(a.productoEstrellaPorCiudad(lista))) {
    lineas.push(`  ${ciudad.padEnd(14)} ${producto.padEnd(24)} (${veces} ${veces === 1 ? "venta" : "ventas"})`);
  }
  if (lineas.length === 1) lineas.push("  Sin datos.");
  return lineas;
}

function seccionCombo(valor = 87000) {
  const lineas = [titulo(`Combo sugerido para la tarjeta regalo de ${pesos(valor)}`)];
  const combo = e.comboRegalo(catalogo, valor);
  lineas.push(combo ? `  ${combo[0].producto} (${pesos(combo[0].precio)}) + ${combo[1].producto} (${pesos(combo[1].precio)})` : "  No hay dos productos que sumen ese valor.");
  return lineas;
}

function seccionCupon(lista) {
  const lineas = [titulo("Cliente para cupón de regreso")];
  const cliente = a.primerClienteUnico(lista);
  lineas.push(cliente ? `  ${cliente}: primer cliente de la temporada que compró una sola vez.` : "  Todos los clientes compraron más de una vez.");
  return lineas;
}

function seccionMejorSemana(dias = ventasDiarias) {
  const lineas = [titulo("Mejor semana de septiembre (totales diarios)")];
  const mejor = e.mejorSemana(dias, 7);
  lineas.push(mejor ? `  Del día ${mejor.inicio + 1} al ${mejor.inicio + 7}: ${pesos(mejor.total * 1000)}` : "  No hay suficientes días.");
  return lineas;
}

function reporteV10(lista) {
  return [
    ...reporteV01(lista),
    ...seccionRecurrentes(lista),
    ...seccionEstrellas(lista),
    ...seccionCombo(),
    ...seccionCupon(lista),
    ...seccionMejorSemana(),
  ];
}

function reporteV02SinOptimizar(lista) {
  return [...reporteV01(lista), titulo("Clientes recurrentes"), `  ${a.clientesRecurrentes(lista).length} clientes recurrentes`];
}

if (require.main === module) {
  const n = Number(process.argv[2]);
  const usarGenerados = Number.isInteger(n) && n > 0;
  const inicio = process.hrtime.bigint();
  const lista = usarGenerados ? generarVentas(n) : ventas;
  const texto = reporteV10(lista);
  const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
  console.log("☕ CAFÉ ORIGEN · Reporte de ventas v1.0");
  console.log(usarGenerados ? `Datos: ${n.toLocaleString("es-CO")} ventas generadas` : "Datos: muestra real del Día 1 (12 ventas)");
  console.log(texto.join("\n"));
  if (!usarGenerados) {
    console.log(seccionResumen(a.ventasDelDia(ventas, "2026-09-03"), "Resumen del día 2026-09-03").join("\n"));
    console.log(seccionResumen(a.ventasDelDia(ventas, "2026-09-07"), "Resumen del día 2026-09-07").join("\n"));
  }
  console.log(`\nReporte generado en ${ms.toFixed(0)} ms.`);
}

module.exports = {
  reporteV01,
  reporteV02SinOptimizar,
  reporteV10,
  seccionResumen,
  seccionCiudades,
  seccionProductos,
  seccionTop,
  seccionRecurrentes,
  seccionEstrellas,
  seccionCombo,
  seccionCupon,
  seccionMejorSemana,
};
