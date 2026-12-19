const { ventas, ventasDiarias } = require("../src/datos");
const { catalogo } = require("../src/catalogo");
const { generarVentas } = require("../src/generador");
const a = require("../src/analitica");
const e = require("../src/estrategias");
const { reporteV10 } = require("../src/reporte");
const { verificar, iguales, resumen } = require("./verificar");

const ordenar = (x) => [...x].sort();

console.log("Datos");
verificar("12 ventas con los valores de la muestra", ventas.length === 12 && ventas[9].cantidad === 4 && ventas[7].cantidad === 0);

console.log("Indicadores (Día 1)");
verificar("totalVendido = 985.000 y unidades = 21", a.totalVendido(ventas) === 985000 && a.unidadesVendidas(ventas) === 21);
verificar("ventaMayor = id 10; vacío → null", a.ventaMayor(ventas).id === 10 && a.ventaMayor([]) === null);
verificar("ticketPromedio sin NaN con []", a.ticketPromedio([]) === 0);
verificar('ventasPorCiudad("Medellín") incluye "medellín "', a.ventasPorCiudad(ventas, "Medellín") === 356000);
verificar("ciclo = método", a.totalVendidoM(ventas) === a.totalVendido(ventas) && a.ventasPorCiudadM(ventas, "Cali") === a.ventasPorCiudad(ventas, "Cali"));
verificar("totalPorCiudad → 4 ciudades", Object.keys(a.totalPorCiudad(ventas)).length === 4);
verificar("top 3 por valor = 294.000, 225.000, 190.000", iguales(a.topProductosPorValor(ventas, 3).map((p) => p.valor), [294000, 225000, 190000]));

console.log("Medición y memoria (Día 2)");
verificar("generarVentas(500) devuelve 500 ventas", generarVentas(500).length === 500);
const diezMil = generarVentas(10000);
verificar("totalCiudadCadena = totalCiudadUnaPasada con 10.000", a.totalCiudadCadena(diezMil, "Cali") === a.totalCiudadUnaPasada(diezMil, "Cali"));

console.log("Optimizaciones (Día 3)");
verificar("recurrentes: original = Set = Map con el Día 1", iguales(ordenar(a.clientesRecurrentes(ventas)), ordenar(a.clientesRecurrentesSet(ventas))) && iguales(ordenar(a.clientesRecurrentesMap(ventas)), ["C01", "C02", "C03"]));
const cincoMil = generarVentas(5000);
verificar("recurrentes: original = Set con 5.000 generadas", iguales(ordenar(a.clientesRecurrentes(cincoMil)), ordenar(a.clientesRecurrentesSet(cincoMil))));
verificar("comboRegalo 87.000 = Huila 500 g + Sierra 500 g; sin solución → null",
  iguales(e.comboRegalo(catalogo, 87000).map((p) => p.producto), ["Origen Huila 500 g", "Origen Sierra 500 g"]) && e.comboRegalo(catalogo, 10000) === null);
verificar("productoEstrellaPorCiudad → 4 ciudades", Object.keys(a.productoEstrellaPorCiudad(ventas)).length === 4);
verificar("primerClienteUnico = C04", a.primerClienteUnico(ventas) === "C04");
verificar("mejorSemana = mejorSemanaBruta = días 24–30 (3.670)", iguales(e.mejorSemana(ventasDiarias), e.mejorSemanaBruta(ventasDiarias)) && e.mejorSemana(ventasDiarias).total === 3670);
verificar("parMasCercano 100.000 → 97.000; 40.000 → null", e.parMasCercano(catalogo, 100000).total === 97000 && e.parMasCercano(catalogo, 40000) === null);

console.log("Reporte v1.0");
const cienMil = generarVentas(100000);
const inicio = process.hrtime.bigint();
const texto = reporteV10(cienMil).join("\n");
const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
verificar(`reporte con 100.000 ventas en menos de 5 s (${ms.toFixed(0)} ms)`, ms < 5000);
verificar("sin NaN ni undefined", !texto.includes("NaN") && !texto.includes("undefined"));
verificar("contiene las 9 secciones", ["Resumen general", "Ventas por ciudad", "Unidades por producto", "Top 3", "Clientes recurrentes", "Producto estrella", "Combo sugerido", "cupón", "Mejor semana"].every((t) => texto.includes(t)));

resumen();
